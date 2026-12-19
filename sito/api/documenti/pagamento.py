"""
Documenti online - avviso di pagamento da GHL (azione "Webhook" del workflow che parte dall'ordine dei prodotti
"Documenti online"). Richiede l'intestazione x-documenti-token = DOCUMENTI_TOKEN (se manca: STIMA_PENSIONE_TOKEN).
Corpo JSON: email del contatto (`email` o `contact.email`) e/o telefono (`phone`); facoltativi `riferimento`
(numero d'ordine) e `importo`. Segna pagato l'ordine in attesa con quella email o quel telefono e fa partire
la richiesta a Openapi. Ripetibile senza effetti.
"""
import os, sys
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_documenti"))
import ordini  # noqa: E402
from ordini import report  # noqa: E402


def campo(dati, *nomi):
    for contenitore in (dati, *(dati.get(k) for k in ("customData", "contact", "order"))):
        if isinstance(contenitore, dict):
            for nome in nomi:
                if contenitore.get(nome) not in (None, ""):
                    return str(contenitore[nome])
    return ""


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        if not ordini.token_ok(self.headers):
            return report.rispondi(self, 403, {"errore": "non-autorizzato"})
        dati = report.corpo_json(self, 200_000)
        email, telefono = campo(dati, "email"), campo(dati, "phone", "telefono")
        if not ordini.impronta_email(email) and not ordini.impronta_telefono(telefono):
            return report.rispondi(self, 400, {"errore": "contatto"})
        try:
            codice = ordini.paga_da_contatto(email, telefono, campo(dati, "riferimento", "order_id", "orderId", "id"), campo(dati, "importo", "amount", "total"))
        except Exception as e:
            print("documenti: pagamento non registrato", type(e).__name__)
            return report.rispondi(self, 500, {"errore": "archivio"})
        finally:
            report.salva_registro()
        report.rispondi(self, 200, {"ok": True, "ordine": bool(codice)})

    def log_message(self, *args):
        pass
