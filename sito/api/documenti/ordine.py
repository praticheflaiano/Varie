"""
Documenti online - funzione pubblica della pagina /visure-catastali (vedi _documenti/ordini.py).

  {"azione": "catalogo"}                                        documenti in vendita, prezzi, configurazione
  {"azione": "territorio", "provincia": "RM"|null, "tipo_catasto": "F"}   elenchi del Catasto per i menu
  {"azione": "crea", "documento", "valori", "cliente", "consensi", "firma"}   registra l'ordine (prima del pagamento)
Con codice dell'ordine ed email di chi l'ha fatto:
  {"azione": "stato", "o": "<codice>", "email": "..."}          stato dell'ordine (fa anche avanzare la richiesta)
  {"azione": "file", "o", "email", "n": 0}                      il PDF, in base64
  {"azione": "reclama", "o", "email", "pagante": "..."}         email o telefono usati per pagare, se diversi
  {"azione": "simula", "o", "email"}                            solo fuori produzione: pagamento simulato
"""
import base64, os, sys
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_documenti"))
import ordini  # noqa: E402
from ordini import report  # noqa: E402


class handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("content-length", "0")
        self.end_headers()

    def do_GET(self):
        """Stato del servizio per il controllo giornaliero: GHL raggiungibile, Openapi, conteggi. Nessun dato dei clienti."""
        if self.path.endswith("?elenco=docuengine"):   # diagnosi: solo il listino salvato, nessuna chiamata a Openapi
            s = report._leggi_json("report/catalogo.json") or {}
            return report.rispondi(self, 200, {"letto": s.get("letto"), "base": s.get("base"), "voci": [
                {k: v.get(k) for k in ("id", "nome", "categoria", "prezzo", "prezzo_ricerca", "ricerca", "immediato", "allegati", "campi", "opzioni")} for v in s.get("voci") or []]})
        try:
            corpo = ordini.salute() if report.archivio.configurato() else {"errore": "archivio"}
        except Exception as e:
            corpo = {"errore": type(e).__name__}
        report.rispondi(self, 200, corpo)

    def do_POST(self):
        sito = report.origine(self.headers)
        if not sito:
            return report.rispondi(self, 403, {"errore": "origine"})
        if not report.archivio.configurato():
            return report.rispondi(self, 503, {"errore": "non-configurato"})
        ip = (self.headers.get("x-forwarded-for") or "").split(",")[0].strip()
        if not ordini.entro_limite("ip:" + ip, 120):
            return report.rispondi(self, 429, {"errore": "troppe-richieste"})
        dati = report.corpo_json(self, 200_000)
        azione = str(dati.get("azione") or "")
        try:
            if azione == "catalogo":
                return report.rispondi(self, 200, {"voci": ordini.catalogo(), "attivo": ordini.attivo(), "prova": ordini.report.in_prova() or not ordini.in_produzione()})
            if azione == "territorio":
                provincia = dati.get("provincia")
                voci = report.territorio(str(provincia) if provincia else None, str(dati.get("tipo_catasto") or "F"))
                return report.rispondi(self, 200, {"voci": voci or [], "disponibile": voci is not None})
            if azione == "crea":
                if not ordini.attivo():
                    return report.rispondi(self, 503, {"errore": "non-attivo"})
                if not ordini.entro_limite("crea:" + ip, 15):
                    return report.rispondi(self, 429, {"errore": "troppe-richieste"})
                sito_pubblico = "https://praticheflaiano.it" if ordini.in_produzione() else sito
                o, motivo = ordini.crea(dati, sito_pubblico, ip)
                if not o:
                    return report.rispondi(self, 400, {"errore": "dati", "dettaglio": motivo})
                return report.rispondi(self, 200, {"ordine": ordini.vista(o), "email": o["cliente"]["email"]})
            if azione in ("stato", "file", "reclama", "simula"):
                o = ordini.carica(str(dati.get("o") or ""))
                if not o or not ordini.stesso_cliente(o, dati.get("email")):
                    return report.rispondi(self, 404, {"errore": "non-trovato"})
                if azione == "file":
                    voce, contenuto = ordini.file(o, dati.get("n", 0))
                    if not contenuto:
                        return report.rispondi(self, 404, {"errore": "non-trovato"})
                    if len(contenuto) > report.MAX_PDF_RISPOSTA:
                        return report.rispondi(self, 413, {"errore": "troppo-grande"})
                    return report.rispondi(self, 200, {"base64": base64.b64encode(contenuto).decode(), "nome": voce["nome"], "tipo": voce["tipo"]})
                if azione == "simula":
                    if ordini.in_produzione():
                        return report.rispondi(self, 403, {"errore": "solo-prova"})
                    o = ordini.paga(o["codice"], "simulato") or o
                elif azione == "reclama":
                    o = ordini.reclama(o, dati.get("pagante")) or o
                else:
                    o = ordini.aggiorna(o) or o
                return report.rispondi(self, 200, {"ordine": ordini.vista(o)})
            return report.rispondi(self, 400, {"errore": "azione"})
        except Exception as e:
            print("documenti: errore", type(e).__name__)
            report.rispondi(self, 500, {"errore": "interno"})
        finally:
            report.salva_registro()

    def log_message(self, *args):
        pass
