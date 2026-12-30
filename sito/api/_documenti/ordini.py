"""
Documenti online venduti dal sito: pagine /documenti-online (tutti) e /visure-catastali (Catasto e Conservatoria).

Il cliente sceglie il documento, scrive i dati, firma le dichiarazioni e paga sul checkout di GHL.
Dopo il pagamento la richiesta parte da sola verso Openapi (API Catasto), con la stessa logica della
pagina riservata (`_report/report.py`: controlli dei dati, invio, stato, archivio, allegato nel CRM).
Il documento si scarica dalla pagina dell'ordine e arriva per email; resta anche nel contatto GHL.

IN PROVA dal 19/12/2026: in produzione gli ordini si accettano solo con DOCUMENTI_ATTIVO=1, che va acceso
dopo l'autorizzazione scritta di Openapi alla rivendita (CGC v.3.0, art. 7.3) e l'ok di Antonio sui prezzi.

Stati di un ordine:
  attesa_pagamento   dati e firma salvati, si aspetta l'avviso di pagamento di GHL
  pagato             pagamento registrato, la richiesta a Openapi sta per partire
  in_lavorazione     richiesta partita, si aspetta il documento
  pronto             documento in archivio, scaricabile dal cliente
  da_verificare      pagato ma Openapi ha rifiutato o non ha risposto: lo segue l'ufficio (compito nel CRM)

Archivio (Vercel Blob privato, come la stima pensione):
  documenti/ordini/<codice>.json          l'ordine
  documenti/attesa/<codice>.json          segnaposto degli ordini in attesa di pagamento (impronte di email e telefono)
  documenti/aperti/<id>.json              pagamenti arrivati senza un ordine da abbinare
  documenti/blocchi/<codice>.json         blocco: la richiesta a Openapi parte una volta sola
  documenti/avvisi/<codice>-<tipo>.json   blocco: ogni email di attesa parte una volta sola
  I file del documento stanno con la richiesta Openapi: report/file/<richiesta>/<n>.bin

Variabili d'ambiente (progetto Vercel praticheflaiano-sito), oltre a quelle di report.py:
  DOCUMENTI_ATTIVO          "1" = accetta ordini in produzione (sulle anteprime è sempre acceso)
  DOCUMENTI_LINK_PAGAMENTO  JSON {"catasto-visura-immobile": "https://...", ..., "1000": "https://..."}: un link GHL per
                            documento (voce di PREZZI), così la ricevuta GHL porta il nome del documento (20/12/2026,
                            richiesta di Antonio); il prezzo in centesimi resta come riserva
  DOCUMENTI_TOKEN           segreto dell'avviso di pagamento (intestazione x-documenti-token); se manca vale STIMA_PENSIONE_TOKEN
"""
import hashlib, html, json, os, re, secrets, sys, time, urllib.parse
from datetime import date, datetime, timedelta, timezone

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, "..", "_report"))
sys.path.insert(0, os.path.join(QUI, "..", "_pensione"))
import archivio  # noqa: E402
import crm  # noqa: E402
import report  # noqa: E402

VERSIONE_CONDIZIONI = "2026-12-30"   # testo in sito/src/components/documenti/CondizioniDocumenti.astro
# Conferma su mezzo durevole del consenso all'esecuzione immediata (Codice del consumo, artt. 51 c.7 e 59 c.1 lett. a e o).
RECESSO = ("Come hai chiesto firmando l'ordine, la richiesta è partita subito dopo il pagamento: per questo il diritto di recesso non si applica "
           f"(Codice del consumo, art. 59, comma 1, lettere a e o). Condizioni del servizio, versione {VERSIONE_CONDIZIONI}: https://praticheflaiano.it/documenti-online.")
EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
CODICE = re.compile(r"^[A-Za-z0-9_-]{16,40}$")
ATTESA_ORE = 72                 # un ordine non pagato entro 3 giorni non si abbina più a un pagamento
FINESTRA_UNICO = 3 * 3600       # pagamento senza email/telefono riconosciuti: vale se c'è UN solo ordine in attesa da meno di 3 ore
BLOCCO_SECONDI = 400

# Prezzi di vendita IVA compresa, in centesimi: FONTE UNICA (approvati da Antonio il 20/12/2026, pubblicati il 21/12/2026).
# Il sito li legge da qui alla build (sito/src/data/prezzi-documenti.ts: pagine /documenti-online e sezione di /prezzi),
# il modulo li riceve dal server e GHL deve avere gli stessi importi con i nomi di NOMI (controllo_prezzi_ghl). Formato da
# tenere: una voce per riga, `"id": centesimi,` (il sito legge il blocco con un'espressione regolare e ferma la build se manca qualcosa).
# Un prezzo cambia: qui, poi il prezzo in GHL (prodotto "Documento online") con lo stesso importo. Regola di Antonio: minimo 10 €, ricarico più alto sui documenti economici e via via più basso.
# Costo Openapi con IVA (listino Catasto del 12/11/2026, in report.VOCI_CATASTO senza IVA): fino a 3 € -> 10 €; 3-10 € x3;
# 10-20 € x2,2; 20-40 € x1,7; oltre 40 € x1,5; arrotondato all'euro. Il 19/12/2026 il listino Catasto dava le due ricerche
# immobili a 0,60 € (+ IVA) invece di 0,30 €: il prezzo di vendita resta il minimo di 10 €. Ricontrollare il listino prima di accendere.
PREZZI = {
    "catasto-ricerca-nazionale": 1000,
    "catasto-ricerca-persona": 1000,
    "catasto-visura-soggetto": 1000,
    "catasto-visura-immobile": 1000,
    "catasto-elaborato-planimetrico": 2500,
    "catasto-estratto-mappa": 2500,
    "catasto-nota": 2500,
    "catasto-ipoteche-soggetto": 2900,
    "catasto-ipoteche-immobile": 2900,
    "catasto-ipoteche-nazionale": 4900,
    # Documenti DocuEngine (catalogo letto da Openapi). PROPOSTA del 20/12/2026 con la stessa regola, sul listino pubblico
    # DocuEngine letto il 20/12/2026 (console.openapi.com/apis/docuengine/pricing, IVA esclusa); costi uguali sul catalogo
    # dell'account il 23/12/2026; prezzi veri da Antonio.
    # Una voce che il catalogo dell'account non ha (o che chiede allegati) non compare: vedi catalogo().
    "IT-planimetria-catastale": 2500,              # 6,90 €
    "IT-visura-targa-pra": 3500,                   # 16,70 €
    "IT-visura-bolli": 4500,                       # 21,70 €
    "IT-visura-ordinaria-impresa-individuale": 1100,   # 2,90 €
    "IT-visura-ordinaria-societa-persone": 1200,       # 3,40 €
    "IT-visura-ordinaria-societa-capitale": 1800,      # 4,90 €
    "IT-visura-storica-impresa-individuale": 1400,     # 3,90 €
    "IT-visura-storica-societa-persone": 1600,         # 4,40 €
    "IT-visura-storica-societa-capitale": 2200,        # 5,90 €
    # 21/12/2026, decisione di Antonio: fuori i certificati del Comune (residenza, stato di famiglia: "noi non li rilasciamo,
    # gestiamo solo quello che si fa direttamente con Openapi"); dentro i documenti seguenti, stessa regola di prezzo.
    "IT-certificato-di-iscrizione": 3700,          # 13,70 € (certificato camerale)
    "IT-bilancio-ottico": 1600,                    # 4,40 € + ricerca 0,10 €
    "IT-visura-protesti-persona": 1000,            # 0,90 €
    # VisEngine (catalogo letto da Openapi): l'identificativo è "ve-" + hash della visura, preso dalle pagine prodotto di
    # openapi.it il 21/12/2026: DA VERIFICARE sul catalogo dell'account (una voce assente non compare nel modulo).
    "ve-89031e957e9cebc4f6e64948f2353727": 6200,   # 29,90 €: Visura Proprietari PRA (veicoli intestati a una persona)
    "ve-526b6c8415936433f5a217d2bf7d2a72": 3600,   # 17,50 €: Centrale Rischi Banca d'Italia (chiede allegati: via WhatsApp)
}
# Nome di ogni voce come compare al cliente: sulla pagina e su /prezzi, ed è il nome del prezzo nel prodotto GHL "Documento
# online" (quindi anche della ricevuta). Stesse chiavi di PREZZI; stesso formato, una riga per voce, senza virgolette nel nome.
NOMI = {
    "catasto-ricerca-nazionale": "Ricerca nazionale immobili",
    "catasto-ricerca-persona": "Elenco immobili di una persona in una provincia",
    "catasto-visura-soggetto": "Visura catastale per persona",
    "catasto-visura-immobile": "Visura catastale per immobile",
    "catasto-elaborato-planimetrico": "Elaborato planimetrico",
    "catasto-estratto-mappa": "Estratto di mappa catastale",
    "catasto-nota": "Dettaglio di una nota di conservatoria",
    "catasto-ipoteche-soggetto": "Ispezione ipotecaria per persona",
    "catasto-ipoteche-immobile": "Ispezione ipotecaria per immobile",
    "catasto-ipoteche-nazionale": "Ispezione ipotecaria nazionale",
    "IT-planimetria-catastale": "Planimetria catastale",
    "IT-visura-targa-pra": "Visura PRA per targa",
    "IT-visura-bolli": "Visura bolli auto",
    "IT-visura-ordinaria-impresa-individuale": "Visura camerale ordinaria (ditta individuale)",
    "IT-visura-ordinaria-societa-persone": "Visura camerale ordinaria (società di persone)",
    "IT-visura-ordinaria-societa-capitale": "Visura camerale ordinaria (società di capitali)",
    "IT-visura-storica-impresa-individuale": "Visura camerale storica (ditta individuale)",
    "IT-visura-storica-societa-persone": "Visura camerale storica (società di persone)",
    "IT-visura-storica-societa-capitale": "Visura camerale storica (società di capitali)",
    "IT-certificato-di-iscrizione": "Certificato camerale di iscrizione",
    "IT-bilancio-ottico": "Bilancio di un'impresa",
    "IT-visura-protesti-persona": "Visura protesti",
    "ve-89031e957e9cebc4f6e64948f2353727": "Veicoli intestati a una persona (PRA)",
    "ve-526b6c8415936433f5a217d2bf7d2a72": "Centrale Rischi Banca d'Italia",
}
# Prezzi IN UFFICIO (Antonio, 21/12/2026): i prezzi di PREZZI valgono solo per chi fa la richiesta online da solo e paga
# online; chi viene in ufficio a farla fare paga questi, (con la tessera, senza la tessera), in centesimi, IVA compresa.
# Voci senza riga qui: in ufficio "si aggiungono i costi di segreteria, ti diciamo il costo prima" (nessun prezzo pubblicato).
# Stesso formato da tenere (il sito lo legge alla build). In GHL sono due prezzi in più dello stesso prodotto PRODOTTO_GHL,
# con il nome di nome_ufficio(); controllo_prezzi_ghl li confronta in "ufficio" (non bloccano gli ordini online).
UFFICIO = {
    "catasto-ricerca-nazionale": (1500, 2000),
    "catasto-ricerca-persona": (1500, 2000),
    "catasto-visura-soggetto": (1500, 2000),
    "catasto-visura-immobile": (1500, 2000),
    "catasto-estratto-mappa": (3500, 4000),
    "catasto-nota": (3500, 4000),
    "catasto-ipoteche-soggetto": (3900, 4400),
    "catasto-ipoteche-immobile": (3900, 4400),
    "catasto-ipoteche-nazionale": (6500, 7000),
    "IT-planimetria-catastale": (3500, 4000),
    "IT-certificato-di-iscrizione": (4500, 4900),
    "IT-bilancio-ottico": (2500, 3000),
    "IT-visura-protesti-persona": (1500, 2000),
    "ve-89031e957e9cebc4f6e64948f2353727": (7900, 8500),
    "ve-526b6c8415936433f5a217d2bf7d2a72": (4500, 4900),
}


def nome_ufficio(ident, tessera):
    """Nome del prezzo in ufficio nel prodotto GHL (e sulla ricevuta)."""
    return f"{NOMI[ident]} - in ufficio, {'con' if tessera else 'senza'} tessera"


# Pacchetti (Antonio, 30/12/2026): più documenti con un solo ordine e un solo pagamento. Stesso formato di PREZZI (il sito
# legge i tre blocchi alla build). In GHL ogni pacchetto è un prezzo dello stesso prodotto, con il nome di NOMI_PACCHETTI.
# Interruttore: in produzione un pacchetto si vende solo se ha il SUO link in DOCUMENTI_LINK_PAGAMENTO (pacchetto_aperto);
# le pagine compaiono con PUBLIC_PACCHETTI_ATTIVI=1 sul progetto info-praticheflaiano.
PREZZI_PACCHETTI = {
    "pacchetto-eredita": 1800,
    "pacchetto-casa-sicura": 3500,
    "pacchetto-impresa": 3900,
}
NOMI_PACCHETTI = {
    "pacchetto-eredita": "Pacchetto Eredità",
    "pacchetto-casa-sicura": "Pacchetto Casa sicura",
    "pacchetto-impresa": "Pacchetto Impresa",
}
PARTI_PACCHETTI = {
    "pacchetto-eredita": ("catasto-ricerca-nazionale", "catasto-visura-soggetto"),
    "pacchetto-casa-sicura": ("catasto-visura-immobile", "catasto-ipoteche-immobile"),
    "pacchetto-impresa": ("IT-visura-storica-societa-capitale", "IT-bilancio-ottico", "IT-visura-protesti-persona"),
}
LISTINO = {**PREZZI, **PREZZI_PACCHETTI}      # tutto quello che si ordina online
NOMI_LISTINO = {**NOMI, **NOMI_PACCHETTI}
# Etichette dei campi dentro un pacchetto, dove il nome del documento singolo non basta: (voce, campo) -> (etichetta, aiuto).
CAMPI_PACCHETTO = {
    ("pacchetto-eredita", "cf_piva"): ("Codice fiscale del defunto", "Vale per tutti e due i documenti."),
    ("pacchetto-eredita", "provincia"): ("Provincia", "Dove sai che aveva almeno una casa o un terreno. La ricerca in tutta Italia parte comunque."),
    ("pacchetto-casa-sicura", "conservatoria"): ("Conservatoria", "L'ufficio dei registri immobiliari, per esempio ROMA 1. È scritto nella nota di trascrizione allegata al rogito. Se non lo sai, scrivici su WhatsApp prima di ordinare."),
    ("IT-bilancio-ottico", "codice fiscale"): ("Codice fiscale o partita IVA dell'impresa", ""),
    ("IT-visura-protesti-persona", "nome"): ("Nome della persona da controllare", "Per esempio l'amministratore: controlliamo se ha protesti."),
    ("IT-visura-protesti-persona", "cognome"): ("Cognome della persona da controllare", ""),
    ("IT-visura-protesti-persona", "codice fiscale"): ("Codice fiscale della persona da controllare", ""),
}
SCONTO_SUCCESSIONE = "pacchetto-eredita"   # il prezzo del pacchetto si scala se poi la successione la fa l'ufficio (Antonio, 30/12/2026)


PRODOTTO_GHL = "Documento online"   # prodotto GHL (nascosto dallo store) con un prezzo per voce, nome = NOMI[voce]
ORDINE_VOCI = list(LISTINO)
# Tempi di consegna mostrati nel modulo per le voci DocuEngine (il catalogo Openapi dice solo "subito" o "in differita").
# Dalle pagine prodotto di openapi.it lette il 20/12/2026 (le voci aggiunte il 21/12/2026); gli stessi testi sono in sito/src/data/documenti-online.ts (tempi).
TEMPI = {
    "IT-planimetria-catastale": "entro 24 ore lavorative",
    "IT-visura-targa-pra": "entro 24 ore lavorative",
    "IT-visura-bolli": "entro 3 giorni lavorativi",
    **{k: "in pochi secondi" for k in PREZZI if k.startswith(("IT-visura-ordinaria-", "IT-visura-storica-"))},
    "IT-certificato-di-iscrizione": "entro 4 ore lavorative",
    "IT-bilancio-ottico": "in circa 15 minuti",
    "IT-visura-protesti-persona": "in pochi secondi",
    "ve-89031e957e9cebc4f6e64948f2353727": "entro 5 giorni lavorativi",
    "ve-526b6c8415936433f5a217d2bf7d2a72": "da 15 a 30 giorni lavorativi",
    "pacchetto-eredita": "in pochi minuti",
    "pacchetto-casa-sicura": "in pochi minuti",
    "pacchetto-impresa": "in circa 15 minuti",   # il documento più lento, il bilancio
}
MARGINE_MINIMO = 1.3   # sotto questo ricarico sul costo Openapi con IVA (listino cambiato) la voce non si vende: prezzo da aggiornare


def prezzo_da_regola(costo_iva_esclusa):
    """La regola di Antonio applicata al costo Openapi (centesimi, IVA esclusa). Serve ai test e quando cambia il listino."""
    c = costo_iva_esclusa * 1.22
    if c <= 300:
        return 1000
    fattore = 3 if c <= 1000 else 2.2 if c <= 2000 else 1.7 if c <= 4000 else 1.5
    return max(1000, int(round(c * fattore / 100)) * 100)


# ---------- ambiente ----------

def in_produzione():
    return os.environ.get("VERCEL_ENV") == "production"


def attivo():
    return not in_produzione() or os.environ.get("DOCUMENTI_ATTIVO") == "1"


def token_ok(headers):
    atteso = os.environ.get("DOCUMENTI_TOKEN") or os.environ.get("STIMA_PENSIONE_TOKEN") or ""
    dato = headers.get("x-documenti-token") or headers.get("x-stima-token") or ""
    return bool(atteso) and secrets.compare_digest(dato, atteso)


def adesso():
    return datetime.now(timezone.utc)


def iso(quando=None):
    return (quando or adesso()).strftime("%Y-%m-%dT%H:%M:%SZ")


def _secondi_da(testo):
    try:
        return (adesso() - datetime.strptime(testo, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)).total_seconds()
    except (TypeError, ValueError):
        return 10 ** 9


def impronta_email(email):
    return hashlib.sha256(str(email or "").strip().lower().encode()).hexdigest()[:40] if EMAIL.match(str(email or "").strip()) else ""


def impronta_telefono(telefono):
    cifre = re.sub(r"\D", "", str(telefono or ""))
    return hashlib.sha256(("tel:" + cifre[-9:]).encode()).hexdigest()[:40] if len(cifre) >= 9 else ""


def link_pagamento(centesimi, ident=None):
    """Link di pagamento GHL del documento `ident` (prezzo con il nome del documento); se manca, quello del prezzo."""
    try:
        tabella = json.loads(os.environ.get("DOCUMENTI_LINK_PAGAMENTO") or "{}") or {}
    except ValueError:
        tabella = {}
    for chiave in ([ident] if ident else []) + [str(centesimi)]:
        link = tabella.get(chiave, "") if isinstance(tabella, dict) else ""
        if isinstance(link, str) and link.startswith("https://"):
            return link
    return ""


# ---------- archivio ----------

def _leggi(percorso):
    dati = archivio._leggi(percorso)
    try:
        return json.loads(dati) if dati else None
    except ValueError:
        return None


def _scrivi(percorso, dati, sovrascrivi=True):
    return archivio._scrivi(percorso, json.dumps(dati, ensure_ascii=False).encode(), "application/json", sovrascrivi)


def _elenco(cartella):
    """Nomi (senza .json) dei file di una cartella dell'archivio."""
    base = os.environ.get("STIMA_ARCHIVIO_DIR")
    if base:
        try:
            nomi = os.listdir(os.path.join(base, cartella))
        except FileNotFoundError:
            nomi = []
    else:
        from vercel.blob.sync import query_blobs
        nomi = [b.pathname.rsplit("/", 1)[-1] for b in query_blobs(prefix=cartella.rstrip("/") + "/")]
    return [n[:-5] for n in nomi if n.endswith(".json") and CODICE.match(n[:-5])]


def carica(codice):
    return _leggi(f"documenti/ordini/{codice}.json") if CODICE.match(str(codice or "")) else None


def salva(o):
    o["aggiornato"] = iso()
    _scrivi(f"documenti/ordini/{o['codice']}.json", o)


def _togli_attesa(codice):
    report._elimina(f"documenti/attesa/{codice}.json")


# ---------- catalogo pubblico ----------

# Identificativi veri del catalogo DocuEngine dell'account (GET /documents letto il 23/12/2026, 53 documenti): Openapi usa
# codici esadecimali, non i nomi "IT-..." del listino pubblico, che restano i nostri (link di pagamento, pagine, prezzi GHL).
DOCUENGINE_ID = {
    "IT-planimetria-catastale": "68adcb047a0be68c265a74ba",
    "IT-visura-targa-pra": "67d066772cbb7e30d3d93e33",
    "IT-visura-bolli": "69cfb7cfaf0124ddabce128f",
    "IT-visura-ordinaria-impresa-individuale": "6671a5719e6f0e447bc2659e",
    "IT-visura-ordinaria-societa-persone": "6671a5549e6f0e447bc2659d",
    "IT-visura-ordinaria-societa-capitale": "663df75d19a52195e23e315c",
    "IT-visura-storica-impresa-individuale": "6671a5d69e6f0e447bc265a1",
    "IT-visura-storica-societa-persone": "6671a5bf9e6f0e447bc265a0",
    "IT-visura-storica-societa-capitale": "6671a5a29e6f0e447bc2659f",
    "IT-certificato-di-iscrizione": "689c99942d09c0a9bcb946e8",
    "IT-bilancio-ottico": "667443c29e6f0e447bc265aa",
    "IT-visura-protesti-persona": "69b96b74327b41417c838fb0",
}
# Campi DocuEngine come li vede il cliente: nome del campo in Openapi (minuscolo) -> (etichetta, aiuto). None = campo facoltativo
# che non si mostra (spedizione del certificato cartaceo: non la vendiamo).
CAMPI_CLIENTE = {
    "numero rea": ("Numero REA dell'impresa", "Solo le cifre, per esempio 1234567. Lo trovi su una vecchia visura. Se non ce l'hai, scrivici su WhatsApp prima di ordinare."),
    "cciaa": ("Provincia della Camera di Commercio", "Le due lettere, per esempio RM."),
    "tipo veicolo": ("Tipo di veicolo", ""),
    "targa": ("Targa", "Senza spazi, per esempio AB123CD."),
    "regione": ("Regione di residenza del proprietario", "Per esempio Lazio."),
    "nome": ("Nome", ""),
    "cognome": ("Cognome", ""),
    "codice fiscale": ("Codice fiscale", ""),
    "indirizzo spedizione": None, "telefono": None, "destinatario spedizione": None, "note": None,
}
CODICE_IMPRESA = ("Codice fiscale o partita IVA dell'impresa", "")


def voce(ident):
    """Voce del catalogo Openapi per un nostro identificativo, con nome e campi scritti per il cliente."""
    if ident in PARTI_PACCHETTI:
        return _voce_pacchetto(ident)
    v = report.voce(DOCUENGINE_ID.get(ident, ident))
    if not v:
        return v
    if ident not in DOCUENGINE_ID:
        return {**v, "nome": NOMI[ident]} if ident in NOMI else v   # "per persona" al cliente, non "per soggetto"
    campi = []
    for c in v["campi"]:
        chiave = c["nome"].strip().lower()
        testo = CAMPI_CLIENTE.get(chiave, (c["nome"], c["aiuto"]))
        if chiave == "codice fiscale" and ident in ("IT-certificato-di-iscrizione", "IT-bilancio-ottico"):
            testo = CODICE_IMPRESA
        if testo is None:
            if not c["obbligatorio"]:
                continue
            testo = (c["nome"], c["aiuto"])
        campi.append({**c, "nome": testo[0], "aiuto": testo[1], "origine": chiave})
    return {**v, "nome": NOMI[ident], "campi": campi}


def _voce_pacchetto(ident):
    """Un pacchetto come una voce sola: i campi uguali si chiedono una volta. In "parti" le voci vere, ognuna con "mappa"
    (suo campo -> campo del modulo). None se una parte non è nel catalogo."""
    parti, campi, visti = [], [], set()
    for n, parte in enumerate(PARTI_PACCHETTI[ident]):
        v = voce(parte)
        if not v:
            return None
        suoi, mappa = [], {}
        for c in v["campi"]:
            testo = CAMPI_PACCHETTO.get((ident, c["chiave"])) or CAMPI_PACCHETTO.get((parte, c.get("origine"))) or (c["nome"], c["aiuto"])
            c = {**c, "nome": testo[0], "aiuto": testo[1]}
            # I campi del Catasto hanno nomi comuni (comune, foglio...); quelli DocuEngine sono numerati e cambiano senso da un documento all'altro.
            chiave = c["chiave"] if parte.startswith("catasto-") else f"d{n}_{c['chiave']}"
            mappa[c["chiave"]] = chiave
            suoi.append(c)
            if chiave not in visti:
                visti.add(chiave)
                campi.append({**c, "chiave": chiave})
        parti.append({**v, "voce": parte, "campi": suoi, "mappa": mappa})
    return {"id": ident, "nome": NOMI_PACCHETTI[ident], "descrizione": " + ".join(NOMI[p] for p in PARTI_PACCHETTI[ident]), "tempi": TEMPI[ident],
            "prezzo": sum(int(p.get("prezzo") or 0) for p in parti), "campi": campi, "parti": parti, "allegati": any(p.get("allegati") for p in parti)}


def pacchetto_aperto(ident):
    """In produzione un pacchetto si vende solo quando ha il suo link di pagamento (mai quello di riserva in centesimi)."""
    return not in_produzione() or bool(link_pagamento(None, ident))


def controlla_formati(v, valori):
    """REA, provincia e targa nella forma attesa da Openapi: un errore qui costa al cliente un documento sbagliato.
    Restituisce (valori sistemati, None) oppure (None, motivo)."""
    valori = dict(valori)
    for c in v["campi"]:
        testo, origine = str(valori.get(c["chiave"]) or "").strip().upper(), c.get("origine")
        if not testo or origine not in ("numero rea", "cciaa", "targa"):
            continue
        testo = re.sub(r"[\s.\-]", "", testo)
        if origine == "numero rea":
            testo = re.sub(r"^[A-Z]{2}(?=\d)", "", testo)
            if not re.fullmatch(r"\d{1,9}", testo):
                return None, "Numero REA: scrivi solo le cifre, per esempio 1234567."
        elif origine == "cciaa" and not re.fullmatch(r"[A-Z]{2}", testo):
            return None, "Provincia della Camera di Commercio: scrivi le due lettere, per esempio RM."
        elif origine == "targa" and not re.fullmatch(r"[A-Z0-9]{4,8}", testo):
            return None, "Targa: ricontrollala, per esempio AB123CD."
        valori[c["chiave"]] = testo
    return valori, None


def vendibile(ident, v):
    """Una voce si vende se c'è nel catalogo, non chiede allegati e il prezzo copre ancora il costo Openapi."""
    if ident not in LISTINO or not v or v.get("allegati") or any(c.get("tipo") == "file" for c in v.get("campi", [])):
        return False
    costo = int(v.get("prezzo") or 0) * 1.22
    if ident in PARTI_PACCHETTI and not pacchetto_aperto(ident):
        return False
    return not costo or LISTINO[ident] >= costo * MARGINE_MINIMO


def catalogo():
    """Documenti in vendita, con campi e prezzo di vendita (IVA compresa)."""
    voci = []
    for ident in ORDINE_VOCI:
        v = voce(ident)
        if not vendibile(ident, v):
            continue
        voci.append({"id": ident, "nome": v["nome"], "descrizione": v["descrizione"], "tempi": TEMPI.get(ident, v["tempi"]), "prezzo": LISTINO[ident],
                     "campi": [{k: c[k] for k in ("chiave", "nome", "tipo", "obbligatorio", "aiuto", "scelte")} for c in v["campi"]]})
    return voci


# ---------- CRM ----------

def _contatto(o):
    """Contatto GHL del cliente (creato o aggiornato con email e telefono). Restituisce l'id o None."""
    if not crm.configurato():
        return None
    if (o.get("crm") or {}).get("contatto"):
        return o["crm"]["contatto"]
    c = o["cliente"]
    corpo = {"locationId": crm.LOCATION, "email": c["email"], "firstName": c["nome"], "lastName": c["cognome"],
             "source": "Documenti online (sito)", "tags": ["documenti-online"]}
    if c.get("telefono"):
        corpo["phone"] = c["telefono"]
    esito = crm._prova("contatto", lambda: crm._api("POST", "/contacts/upsert", corpo))
    ident = ((esito or {}).get("contact") or {}).get("id")
    if ident:
        principale = impronta_email((esito["contact"] or {}).get("email"))
        o["crm"] = {**(o.get("crm") or {}), "contatto": ident, **({"email": principale} if principale else {})}
    return ident


# Ogni scrittura nel CRM che non riesce (token GHL rifiutato, GHL che non risponde) resta nell'ordine in
# o["crm"]["pendenti"] e viene ripetuta da sola: a ogni apertura della pagina dell'ordine e con il cron giornaliero
# (riprova_crm). Così un token scaduto non fa perdere note, compiti ed email: arrivano appena GHL torna raggiungibile.
MAX_PENDENTI = 30


def _esegui(ident, azione):
    """Una scrittura nel CRM. True se GHL l'ha accettata."""
    tipo = azione["tipo"]
    if tipo == "nota":
        esito = crm._prova("nota", lambda: crm._api("POST", f"/contacts/{ident}/notes", {"body": azione["testo"]}))
    elif tipo == "compito":
        esito = crm._prova("compito", lambda: crm._api("POST", f"/contacts/{ident}/tasks", crm.compito(azione["titolo"], azione["testo"], iso())))
    else:
        html = "".join(f"<p>{r}</p>" for r in azione["righe"])
        corpo = {"type": "Email", "contactId": ident, "subject": azione["oggetto"], "html": html}
        # All'indirizzo principale del contatto e, se è diverso, anche a quello scritto nell'ordine ("a"): uno dei due può
        # avere un errore di battitura (prova di Antonio del 23/12/2026).
        esito = crm._prova("email al cliente", lambda: crm._api("POST", "/conversations/messages", corpo))
        if azione.get("a"):
            altra = crm._prova("email all'indirizzo dell'ordine", lambda: crm._api("POST", "/conversations/messages", {**corpo, "emailTo": azione["a"]}))
            esito = altra if esito is None else esito
    return esito is not None


def _crm(o, azione):
    """Esegue subito la scrittura nel CRM o, se non riesce, la mette in attesa nell'ordine."""
    azione = {**azione, "quando": azione.get("quando") or iso()}
    ident = _contatto(o)
    if ident and _esegui(ident, azione):
        if azione.get("consegna"):
            o["email_inviata"] = iso()
        return True
    if crm.configurato():
        pendenti = (o.setdefault("crm", {}).setdefault("pendenti", []))
        pendenti.append(azione)
        del pendenti[:-MAX_PENDENTI]
    return False


def riprova_crm(o):
    """Ripete le scritture nel CRM rimaste in attesa. Restituisce quante sono ancora in attesa."""
    pendenti = (o.get("crm") or {}).get("pendenti") or []
    if not pendenti or not crm.configurato():
        return len(pendenti)
    ident = _contatto(o)
    if not ident:
        return len(pendenti)
    restano = []
    for azione in pendenti:
        if _esegui(ident, azione):
            if azione.get("consegna"):
                o["email_inviata"] = iso()
        else:
            restano.append(azione)
    o["crm"]["pendenti"] = restano
    salva(o)
    return len(restano)


def _nota(o, testo):
    _crm(o, {"tipo": "nota", "testo": testo})


def _compito(o, titolo, testo):
    _crm(o, {"tipo": "compito", "titolo": titolo, "testo": testo})


def _email(o, oggetto, righe, consegna=False):
    _contatto(o)
    principale, altra = (o.get("crm") or {}).get("email"), o["cliente"]["email"]
    return _crm(o, {"tipo": "email", "a": altra if principale and principale != impronta_email(altra) else "", "oggetto": oggetto, "righe": righe, "consegna": consegna})


def link_ordine(o):
    return f"{o.get('sito') or 'https://praticheflaiano.it'}/visure-catastali/ordine#o={o['codice']}"


def _riepilogo(o):
    return "\n".join(f"{c['nome']}: {c['valore']}" for c in o.get("campi") or [])


# ---------- ordine ----------

def _pulito(testo, n=80):
    return " ".join(str(testo or "").split())[:n]


def crea(dati, sito, ip=""):
    """Registra l'ordine prima del pagamento. Restituisce (ordine, None) oppure (None, motivo)."""
    ident = str(dati.get("documento") or "")
    v = voce(ident) if ident in LISTINO else None
    if not vendibile(ident, v):
        return None, "Documento non disponibile."
    if not prezzo_coerente(ident):
        return None, "Stiamo aggiornando il prezzo di questo documento: riprova tra poco o scrivici su WhatsApp."
    if any(accesso_openapi(servizio_di(p)) in ("rifiutato", "manca") for p in PARTI_PACCHETTI.get(ident, (ident,))):
        return None, "Questo documento per ora non si può ordinare online: scrivici su WhatsApp."   # mai far pagare un documento che non può partire
    c = dati.get("cliente") if isinstance(dati.get("cliente"), dict) else {}
    cliente = {"nome": _pulito(c.get("nome"), 60), "cognome": _pulito(c.get("cognome"), 60), "email": _pulito(c.get("email"), 120).lower(),
               "telefono": re.sub(r"[^\d+]", "", str(c.get("telefono") or ""))[:16]}
    if not cliente["nome"] or not cliente["cognome"]:
        return None, "Scrivi nome e cognome."
    if not EMAIL.match(cliente["email"]):
        return None, "L'email non sembra valida: controllala, ti mandiamo lì il documento."
    # Obbligatorio dal 23/12/2026 (Antonio): se l'email è sbagliata resta un modo per avvisare il cliente.
    if not impronta_telefono(cliente["telefono"]):
        return None, "Scrivi un numero di cellulare valido: ci serve se l'email non arriva."
    consensi = dati.get("consensi") if isinstance(dati.get("consensi"), dict) else {}
    for chiave in ("condizioni", "privacy", "titolo", "esecuzione"):
        if consensi.get(chiave) is not True:
            return None, "Per procedere servono tutte le dichiarazioni e i consensi."
    firma = _pulito(dati.get("firma"), 130)
    if report.normale(firma) != report.normale(f"{cliente['nome']} {cliente['cognome']}") and report.normale(firma) != report.normale(f"{cliente['cognome']} {cliente['nome']}"):
        return None, "Per firmare scrivi il tuo nome e cognome, uguali a quelli dei tuoi dati."
    valori = dati.get("valori") if isinstance(dati.get("valori"), dict) else {}
    parti, leggibili, costo = [], [], 0
    for p in v.get("parti") or [v]:
        suoi = {c: valori.get(m) for c, m in p["mappa"].items()} if "mappa" in p else valori
        suoi, motivo = controlla_formati(p, suoi)
        if suoi is None:
            return None, motivo
        ricerca, campi, _, prezzo_parte = report.prepara(p, suoi, [])
        if ricerca is None:
            return None, campi
        costo += prezzo_parte
        leggibili += [c for c in campi if c not in leggibili]
        parti.append({"documento": p.get("voce") or ident, "titolo": p["nome"], "campi": campi, "ricerca": ricerca, "costo": prezzo_parte})
    codice = secrets.token_urlsafe(15)
    o = {"codice": codice, "creato": iso(), "stato": "attesa_pagamento", "documento": ident, "titolo": v["nome"], "campi": leggibili, **({"parti": parti} if "parti" in v else {"ricerca": parti[0]["ricerca"]}),
         "prezzo": LISTINO[ident], "costo_openapi": costo, "cliente": cliente, "sito": sito or "https://praticheflaiano.it", "prova": not in_produzione(),
         "consensi": {"versione": VERSIONE_CONDIZIONI, **{k: True for k in ("condizioni", "privacy", "titolo", "esecuzione")}},
         "firma": {"testo": firma, "quando": iso(), "ip": hashlib.sha256(("ip:" + ip).encode()).hexdigest()[:24] if ip else ""},
         "storia": [{"quando": iso(), "evento": "ordine registrato"}], "crm": {}}
    salva(o)
    _scrivi(f"documenti/attesa/{codice}.json", {"creato": o["creato"], "email": impronta_email(cliente["email"]), "tel": impronta_telefono(cliente["telefono"]), "prova": o["prova"]})
    _nota(o, f"DOCUMENTI ONLINE - ordine registrato, in attesa di pagamento\n{o['titolo']} - {o['prezzo'] / 100:.2f} € IVA compresa\n{_riepilogo(o)}"
             + (f"\nComprende: {v['descrizione']}" if "parti" in v else "")
             + (f"\nSe la successione la facciamo noi, {o['prezzo'] / 100:.0f} € si scalano dal prezzo della pratica." if ident == SCONTO_SUCCESSIONE else "")
             + f"\nFirma: {firma} ({o['firma']['quando']}), condizioni versione {VERSIONE_CONDIZIONI}\nPagina dell'ordine: {link_ordine(o)}")
    salva(o)
    return o, None


def _in_attesa():
    """[(creato, codice, impronte)] degli ordini in attesa di pagamento ancora validi."""
    attese = []
    for codice in _elenco("documenti/attesa"):
        a = _leggi(f"documenti/attesa/{codice}.json") or {}
        if not di_questo_ambiente(a):  # un pagamento vero non si abbina mai a un ordine di prova
            continue
        if _secondi_da(a.get("creato")) <= ATTESA_ORE * 3600:
            attese.append((a.get("creato", ""), codice, a))
    return sorted(attese, reverse=True)


def paga(codice, come, riferimento="", importo=""):
    """Segna pagato un ordine in attesa e fa partire la richiesta. Ripetibile senza effetti."""
    o = carica(codice)
    if not o:
        return None
    if o["stato"] == "attesa_pagamento":
        o["pagamento"] = {"quando": iso(), "come": come, "riferimento": _pulito(riferimento, 120), "importo": _pulito(importo, 20)}
        o["stato"] = "pagato"
        o["storia"].append({"quando": iso(), "evento": f"pagamento registrato ({come})"})
        salva(o)
        _togli_attesa(codice)
        _nota(o, f"DOCUMENTI ONLINE - pagamento registrato ({come}), riferimento {o['pagamento']['riferimento'] or 'n.d.'}, importo {o['pagamento']['importo'] or 'n.d.'}"
                 f"\n{o['titolo']}: la richiesta a Openapi parte ora.\nPagina dell'ordine: {link_ordine(o)}")
        salva(o)
        return avvia(o)
    return o


def paga_da_contatto(email="", telefono="", riferimento="", importo=""):
    """Avviso di pagamento di GHL: ordine in attesa con la stessa email, poi con lo stesso telefono (il più recente);
    altrimenti, se c'è UN solo ordine in attesa da meno di 3 ore, è il suo; altrimenti il pagamento resta aperto e
    il cliente lo abbina dalla pagina dell'ordine (vedi `reclama`). Restituisce il codice dell'ordine o None."""
    i_email, i_tel = impronta_email(email), impronta_telefono(telefono)
    attese = _in_attesa()
    for chiave, impronta in (("email", i_email), ("tel", i_tel)):
        if impronta:
            for _, codice, a in attese:
                if a.get(chiave) == impronta:
                    paga(codice, "ghl", riferimento, importo)
                    return codice
    # avviso ripetuto: stesso riferimento appena registrato
    if riferimento:
        for codice in _elenco("documenti/ordini")[-200:]:
            o = carica(codice) or {}
            if (o.get("pagamento") or {}).get("riferimento") == _pulito(riferimento, 120) and _secondi_da(o["pagamento"].get("quando")) <= 900:
                return codice
    recenti = [x for x in attese if _secondi_da(x[0]) <= FINESTRA_UNICO]
    if len(recenti) == 1:
        paga(recenti[0][1], "ghl-unico-in-attesa", riferimento, importo)
        return recenti[0][1]
    _scrivi(f"documenti/aperti/{secrets.token_urlsafe(15)}.json", {"quando": iso(), "email": i_email, "tel": i_tel, "riferimento": _pulito(riferimento, 120), "importo": _pulito(importo, 20)})
    print("documenti: pagamento senza ordine da abbinare, registrato come aperto")
    return None


def reclama(o, contatto):
    """Il cliente scrive l'email o il telefono usati per pagare: se c'è un pagamento aperto arrivato dopo l'ordine, l'ordine è pagato."""
    if not o or o["stato"] != "attesa_pagamento":
        return o
    testo = str(contatto or "").strip()
    i_email = impronta_email(testo)
    i_tel = "" if i_email else impronta_telefono(testo)
    for ident in _elenco("documenti/aperti"):
        a = _leggi(f"documenti/aperti/{ident}.json") or {}
        if a.get("quando", "") >= o["creato"] and ((i_email and a.get("email") == i_email) or (i_tel and a.get("tel") == i_tel)):
            report._elimina(f"documenti/aperti/{ident}.json")
            return paga(o["codice"], "ghl-indicato-dal-cliente", a.get("riferimento"), a.get("importo"))
    return o


def avvia(o):
    """Manda la richiesta a Openapi (una volta sola: file di blocco) e collega il cliente nel CRM."""
    if o["stato"] != "pagato" or not di_questo_ambiente(o):
        return o
    blocco = f"documenti/blocchi/{o['codice']}.json"
    if not archivio._scrivi(blocco, json.dumps({"quando": iso()}).encode(), "application/json", False):
        b = _leggi(blocco) or {}
        if _secondi_da(b.get("quando")) < BLOCCO_SECONDI:
            return o
        _scrivi(blocco, {"quando": iso()})
    if o.get("parti"):
        return _avvia_parti(o)
    v = voce(o["documento"])
    if not v or not report._token():
        return _da_verificare(o, "Openapi non è configurato (manca il token) oppure il documento non è più disponibile.")
    r = _richiedi(o, v, o["ricerca"], o["campi"], o["costo_openapi"])
    o["richiesta"] = r["codice"]
    o["storia"].append({"quando": iso(), "evento": "richiesta inviata a Openapi"})
    salva(o)
    return _cortesia(_da_richiesta(o, report.allega(r)))


def _richiedi(o, v, ricerca, campi, costo):
    """Una richiesta a Openapi per l'ordine, collegata al contatto del cliente."""
    c = o["cliente"]
    r = report.richiedi(v, ricerca, campi, [], costo, {"nome": c["nome"], "cognome": c["cognome"], "cf": ""}, "cliente-sito",
                        f"Ordine dal sito {o['codice'][:8]} - {c['email']}")
    r["ordine"] = o["codice"]
    contatto = _contatto(o)
    r["ghl"] = {"stato": "trovato", "contatto": contatto, "nome": f"{c['nome']} {c['cognome']}", "come": "cliente del sito"} if contatto else {"stato": "senza_persona"}
    report.salva(r)
    return r


def _cortesia(o):
    try:
        messaggi_attesa(o)
    except Exception as e:   # un'email di cortesia non deve mai fermare l'ordine: ci riprova il giro
        print("documenti: email di attesa non riuscita", type(e).__name__)
    return o


# ---------- pacchetti: più richieste per un ordine ----------
# Lo stato di ogni parte si legge sempre dalla sua richiesta (mai copiato nell'ordine): due avvisi di Openapi arrivati
# insieme non si possono sovrascrivere.

def _avvia_parti(o):
    """Manda le richieste del pacchetto, una per documento. Ogni parte si segna "avviata" PRIMA della chiamata: se la
    funzione si interrompe, quelle già partite non si ripagano e le altre partono al giro dopo."""
    v = voce(o["documento"])
    if not v or not report._token():
        return _da_verificare(o, "Openapi non è configurato (manca il token) oppure uno dei documenti non è più disponibile.")
    for parte, vp in zip(o["parti"], v["parti"]):
        if parte.get("avviata"):
            continue
        parte["avviata"] = iso()
        salva(o)
        r = _richiedi(o, vp, parte["ricerca"], parte["campi"], parte["costo"])
        parte["richiesta"] = r["codice"]
        o["storia"].append({"quando": iso(), "evento": f"richiesta inviata a Openapi: {parte['titolo']}"})
        salva(o)
        report.allega(r)
    return _cortesia(_da_parti(o))


def _stato_parti(o, controlla=False):
    """[(parte, richiesta o None, stato)] con stato pronto / in_lavorazione / problema."""
    esito = []
    for parte in o["parti"]:
        r = report.carica(parte["richiesta"]) if parte.get("richiesta") else None
        if r and controlla and r["stato"] in ("in_lavorazione", "pronto_da_scaricare"):
            r = report.controlla(r)
        stato = "problema" if (r and r["stato"] in ("errore", "annullata", "da_scegliere")) or (parte.get("avviata") and not r) else "pronto" if r and r["stato"] == "pronto" else "in_lavorazione"
        esito.append((parte, r, stato))
    return esito


def _da_parti(o, controlla=False):
    """Porta nell'ordine lo stato di tutte le richieste: pronto solo quando ci sono tutte; basta un problema per avvisare l'ufficio."""
    esito = _stato_parti(o, controlla)
    stati = {s for _, _, s in esito}
    if stati == {"pronto"}:
        if o["stato"] != "pronto":
            o["stato"], o["pronto"] = "pronto", iso()
            avvisi = [r["avviso"] for _, r, _ in esito if r.get("avviso")]
            if avvisi:
                o["avviso"] = " ".join(avvisi)
            o["storia"].append({"quando": iso(), "evento": "tutti i documenti pronti"})
            salva(o)
        return consegna(o)
    if "problema" in stati:
        motivi = [f"{p['titolo']}: " + ("trovati più risultati, va scelto quello giusto dalla pagina riservata" if r and r["stato"] == "da_scegliere"
                                       else (r or {}).get("errore") or "esito incerto, controllare su console.openapi.com prima di ripetere") for p, r, s in esito if s == "problema"]
        return _da_verificare(o, "; ".join(motivi))
    if o["stato"] == "pagato":   # un ordine da verificare resta tale finché non è arrivato tutto
        o["stato"] = "in_lavorazione"
        salva(o)
    return o


def _file_parti(o):
    """I PDF pronti di un pacchetto, anche se gli altri mancano ancora. n = numero della parte x 100 + numero del file."""
    return [{"n": i * 100 + f["n"], "n_file": f["n"], "nome": f["nome"], "titolo": p["titolo"], "tipo": f["tipo"], "dimensione": f["dimensione"], "richiesta": p["richiesta"]}
            for i, (p, r, s) in enumerate(_stato_parti(o)) if s == "pronto" for f in r.get("file") or [] if f["tipo"] == "application/pdf"]


def _da_richiesta(o, r):
    """Porta nell'ordine lo stato della richiesta Openapi."""
    if not r:
        return o
    if r["stato"] == "pronto":
        o["stato"] = "pronto"
        o["file"] = [{"n": f["n"], "nome": f["nome"], "tipo": f["tipo"], "dimensione": f["dimensione"]} for f in r.get("file") or [] if f["tipo"] == "application/pdf"]
        o["pronto"] = r.get("pronta") or iso()
        o["storia"].append({"quando": iso(), "evento": "documento pronto"})
        if r.get("avviso"):
            o["avviso"] = r["avviso"]
        salva(o)
        return consegna(o)
    if r["stato"] in ("errore", "annullata"):
        return _da_verificare(o, r.get("errore") or "Openapi ha rifiutato la richiesta.")
    if r["stato"] == "da_scegliere":
        return _da_verificare(o, "Openapi ha trovato più risultati e va scelto quello giusto dalla pagina riservata.")
    if o["stato"] != "in_lavorazione":
        o["stato"] = "in_lavorazione"
        salva(o)
    return o


def _richieste(o):
    """Codici delle richieste nella pagina riservata (più di una per un pacchetto)."""
    return ", ".join(p["richiesta"] for p in o["parti"] if p.get("richiesta")) if o.get("parti") else o.get("richiesta")


def _da_verificare(o, motivo):
    if o["stato"] == "da_verificare":
        return o
    o["stato"], o["motivo"] = "da_verificare", str(motivo)[:300]
    o["storia"].append({"quando": iso(), "evento": "da verificare in ufficio"})
    salva(o)
    _compito(o, f"Documenti online: ordine pagato da verificare ({o['titolo']})",
             f"Motivo: {o['motivo']}\nCliente: {o['cliente']['nome']} {o['cliente']['cognome']} - {o['cliente']['email']} {o['cliente']['telefono']}"
             f"\n{_riepilogo(o)}\nRichiesta nella pagina riservata: {_richieste(o) or 'non partita'}\nSe non si può fare: rimborso dal pagamento GHL."
             + ("\nÈ un pacchetto: si rimborsa il prezzo da solo del documento che manca, tutto se non arriva niente." if o.get("parti") else "") +
             f"\nPagina dell'ordine: {link_ordine(o)}")
    _email(o, f"Il tuo ordine: {o['titolo']}", [
        f"Ciao {o['cliente']['nome']},", f"abbiamo ricevuto il pagamento per: {o['titolo']}.",
        ("Uno dei documenti del pacchetto non è ancora arrivato: lo segue un nostro operatore, che ti scrive entro il primo giorno lavorativo. Gli altri li scarichi "
         "dalla pagina del tuo ordine, appena sono pronti. Se l'ente non rilascia un documento per un motivo che non dipende dai dati che hai scritto, ti rimborsiamo il prezzo di quel documento."
         if o.get("parti") else
         "L'ente non ci ha ancora consegnato il documento: lo segue un nostro operatore, che ti scrive entro il primo giorno lavorativo. "
         "Se l'ente non rilascia il documento per un motivo che non dipende dai dati che hai scritto, ti rimborsiamo per intero."), RECESSO, f"Il tuo ordine: <a href=\"{link_ordine(o)}\">{link_ordine(o)}</a>", "Centro Pratiche Flaiano"])
    return o


def consegna(o):
    """Email al cliente con il link dell'ordine. Una volta sola: se GHL non risponde resta in attesa (riprova_crm)."""
    if o.get("email_inviata") or o.get("email_preparata"):
        return o
    if o.get("parti"):   # più avvisi di Openapi possono arrivare insieme: scrive solo il primo
        blocco = f"documenti/avvisi/{o['codice']}-consegna.json"
        if not _scrivi(blocco, {"quando": iso()}, False):
            if _secondi_da((_leggi(blocco) or {}).get("quando")) < BLOCCO_SECONDI:
                return o
            _scrivi(blocco, {"quando": iso()})
    o["email_preparata"] = iso()
    pronti = "i tuoi documenti sono pronti" if o.get("parti") else "il tuo documento è pronto"
    _email(o, f"{pronti[0].upper()}{pronti[1:]}: {o['titolo']}", [
        f"Ciao {o['cliente']['nome']},", f"{pronti}: {o['titolo']}" + (f" ({', '.join(p['titolo'] for p in o['parti'])})." if o.get("parti") else "."),
        f"{'Scaricali' if o.get('parti') else 'Scaricalo'} da qui: <a href=\"{link_ordine(o)}\">{link_ordine(o)}</a> (ti chiediamo l'email con cui hai fatto l'ordine: {email_velata(o)}).",
        *([f"Devi fare la successione? Se la facciamo noi, i {o['prezzo'] / 100:.0f} € che hai pagato li togliamo dal prezzo: <a href=\"https://praticheflaiano.it/successioni\">https://praticheflaiano.it/successioni</a>"] if o.get("documento") == SCONTO_SUCCESSIONE else []),
        "Il PDF resta scaricabile per 12 mesi. Se hai bisogno di aiuto per leggerlo, rispondi a questa email.", RECESSO, "Centro Pratiche Flaiano"], consegna=True)
    salva(o)
    return o


def aggiorna(o):
    """Fa avanzare un ordine: avvia la richiesta se è pagato, controlla Openapi se è in lavorazione,
    ripete le scritture nel CRM rimaste in attesa."""
    if not o:
        return o
    if o["stato"] == "pagato":
        o = avvia(o)
        if o["stato"] == "pagato" and o.get("parti"):   # le richieste stanno partendo in un'altra chiamata: non si tocca l'ordine
            return o
    elif o.get("parti") and o["stato"] in ("in_lavorazione", "da_verificare"):
        o = _da_parti(o, True)
    elif o["stato"] == "in_lavorazione" and o.get("richiesta"):
        r = report.carica(o["richiesta"])
        if r:
            if r["stato"] in ("in_lavorazione", "pronto_da_scaricare"):
                r = report.controlla(r)
            o = _da_richiesta(o, r)
    elif o["stato"] == "pronto":
        o = consegna(o)
    if (o.get("crm") or {}).get("pendenti"):
        riprova_crm(o)
    return o


def di_questo_ambiente(o):
    """Anteprime e produzione usano lo stesso archivio: un ordine di prova (fatto su un'anteprima, con il pagamento
    simulato) non deve mai essere lavorato né contato dalla produzione, e viceversa."""
    return bool(o) and bool(o.get("prova")) == (not in_produzione())


def _da_seguire(o):
    # Un pacchetto da verificare si segue ancora: gli altri documenti arrivano, o l'ufficio risolve dalla pagina riservata.
    return di_questo_ambiente(o) and (o["stato"] in ("pagato", "in_lavorazione") or (o["stato"] == "da_verificare" and o.get("parti")) or (o["stato"] == "pronto" and not o.get("email_preparata"))
                  or (o.get("crm") or {}).get("pendenti"))


def aggiorna_tutti():
    """Per il giro di ogni ora e il cron giornaliero: ordini pagati o in lavorazione, consegne, scritture nel CRM in
    attesa, email di attesa ai clienti e promemoria degli ordini non pagati."""
    tutti = []
    for codice in _elenco("documenti/ordini"):
        o = carica(codice)
        try:
            if _da_seguire(o):
                o = aggiorna(o)
            if di_questo_ambiente(o):
                tutti.append(o)
                messaggi_attesa(o)
        except Exception as e:
            print("documenti: aggiornamento non riuscito", type(e).__name__)
    try:
        promemoria_non_pagati(tutti)
    except Exception as e:
        print("documenti: promemoria non riusciti", type(e).__name__)


# ---------- email di attesa (testi approvati da Antonio il 23/12/2026) ----------
# Quattro messaggi, uno per tipo e per ordine: richiesta partita, metà attesa, ritardo, ordine non pagato.
# Queste funzioni NON salvano mai l'ordine: tra la lettura e l'invio può arrivare un pagamento o il documento, e un
# salvataggio con i dati vecchi lo cancellerebbe. La memoria dell'invio è il file di blocco in documenti/avvisi/.

PROMEMORIA_DOPO = 2 * 3600       # ordine non pagato: un solo promemoria, tra 2 ore...
PROMEMORIA_ENTRO = 48 * 3600     # ...e 2 giorni dopo l'ordine
GIORNI_SETTIMANA = ("lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica")
MESI = ("gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre")


def _ora_roma(quando=None):
    """Ora italiana senza dipendere dai fusi orari del server: ora legale dall'ultima domenica di marzo all'ultima di ottobre (01:00 UTC)."""
    q = quando or adesso()

    def ultima_domenica(mese):
        g = datetime(q.year, mese, 31, 1, tzinfo=timezone.utc)
        return g - timedelta(days=(g.weekday() + 1) % 7)
    return q + timedelta(hours=2 if ultima_domenica(3) <= q < ultima_domenica(10) else 1)


def _pasquetta(y):
    a, b, c = y % 19, y // 100, y % 100
    h = (19 * a + b - b // 4 - (b - (b + 8) // 25 + 1) // 3 + 15) % 30
    l = (32 + 2 * (b % 4) + 2 * (c // 4) - h - c % 4) % 7
    m = (a + 11 * h + 22 * l) // 451
    n = h + l - 7 * m + 114
    return date(y, n // 31, n % 31 + 1) + timedelta(days=1)


def _lavorativo(g):
    feste = {(1, 1), (6, 1), (25, 4), (1, 5), (2, 6), (15, 8), (4, 10), (1, 11), (8, 12), (25, 12), (26, 12)}
    return g.weekday() < 5 and (g.day, g.month) not in feste and g != _pasquetta(g.year)


def _piu_lavorativi(g, n):
    while n > 0:
        g += timedelta(days=1)
        n -= _lavorativo(g)
    return g


def giorni_attesa(ident):
    """Giorni lavorativi di attesa promessi dalla pagina del documento; 0 = arriva subito o in pochi minuti."""
    t = tempi_di(ident)
    m = re.search(r"(\d+) giorni lavorativi", t)
    return int(m.group(1)) if m else 1 if "ore lavorative" in t else 0


def previsto(o):
    """(giorno di metà attesa, giorno previsto) dal pagamento. I documenti immediati valgono un giorno lavorativo."""
    pagato = (o.get("pagamento") or {}).get("quando")
    if not pagato:
        return None, None
    inizio = _ora_roma(datetime.strptime(pagato, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)).date()
    while not _lavorativo(inizio):       # pagato di sabato o festivo: si conta dal primo giorno lavorativo
        inizio += timedelta(days=1)
    n = giorni_attesa(o.get("documento")) or 1
    return _piu_lavorativi(inizio, (n + 1) // 2), _piu_lavorativi(inizio, n)


def _giorno(g):
    return f"{GIORNI_SETTIMANA[g.weekday()]} {g.day}{'°' if g.day == 1 else ''} {MESI[g.month - 1]}"


def _una_volta(o, tipo, azione):
    """Scrive nel CRM una volta sola per ordine e tipo. Se GHL non risponde toglie il blocco: ci riprova il giro dopo."""
    if not crm.configurato():
        return False
    blocco = f"documenti/avvisi/{o['codice']}-{tipo}.json"
    if _leggi(blocco) or not _scrivi(blocco, {"quando": iso()}, False):
        return False
    fatto = False
    try:
        ident = _contatto(o)
        if ident and azione["tipo"] == "email":
            principale, altra = (o.get("crm") or {}).get("email"), o["cliente"]["email"]
            azione = {**azione, "a": altra if principale and principale != impronta_email(altra) else ""}
        fatto = bool(ident) and _esegui(ident, azione)
    finally:
        if not fatto:
            report._elimina(blocco)
    return fatto


def _email_attesa(o, tipo, oggetto, *righe):
    link = f"<a href=\"{link_ordine(o)}\">{link_ordine(o)}</a>"
    return _una_volta(o, tipo, {"tipo": "email", "oggetto": oggetto,
                                "righe": [f"Ciao {html.escape(o['cliente']['nome'])},", *(r.replace("[ordine]", link) for r in righe), "Centro Pratiche Flaiano"]})


def _di_giorno():
    return 8 <= _ora_roma().hour < 20


def messaggi_attesa(o):
    """Ordine pagato e in lavorazione: richiesta partita (subito), metà attesa (da 3 giorni lavorativi), ritardo."""
    if not o or o["stato"] != "in_lavorazione" or not di_questo_ambiente(o):
        return
    meta, fine = previsto(o)
    if not fine:
        return
    giorni, oggi, titolo = giorni_attesa(o.get("documento")), _ora_roma().date(), o["titolo"]
    if giorni and oggi <= fine:
        _email_attesa(o, "partita", f"Richiesta partita: {titolo}",
                      f"abbiamo ricevuto il pagamento e la richiesta è partita: <strong>{titolo}</strong>.",
                      f"Questo documento non è immediato: lo aspettiamo entro <strong>{_giorno(fine)}</strong>. Appena arriva ti mandiamo un'email con il link per scaricarlo. Non devi fare altro.",
                      "Qui vedi a che punto è: [ordine]", RECESSO)
    if not _di_giorno():
        return
    if giorni >= 3 and meta <= oggi < fine:
        _email_attesa(o, "meta", f"A che punto è il tuo documento: {titolo}",
                      f"ti aggiorniamo sul tuo documento, <strong>{titolo}</strong>: la richiesta è in corso e la data prevista resta <strong>{_giorno(fine)}</strong>. Ti scriviamo noi appena è pronto.",
                      "Qui vedi a che punto è: [ordine]")
    if oggi > fine:
        _una_volta(o, "ritardo-ufficio", {"tipo": "compito", "titolo": f"Documenti online: documento in ritardo ({titolo})",
                   "testo": f"Previsto entro {_giorno(fine)} e non ancora arrivato da Openapi.\nCliente: {o['cliente']['nome']} {o['cliente']['cognome']} - {o['cliente']['email']} {o['cliente']['telefono']}"
                            f"\nRichiesta nella pagina riservata: {_richieste(o) or 'n.d.'}\nPagina dell'ordine: {link_ordine(o)}\nIl cliente è stato avvisato per email del ritardo: va aggiornato appena ci sono notizie."})
        _email_attesa(o, "ritardo", f"Il tuo documento è in ritardo: {titolo}",
                      f"il tuo documento, <strong>{titolo}</strong>, doveva arrivare entro {_giorno(fine)} e non è ancora arrivato. Ci dispiace.",
                      "Lo stiamo seguendo noi e ti aggiorniamo appena abbiamo notizie. Se l'ente non lo rilascia per un motivo che non dipende dai dati che hai scritto, ti rimborsiamo per intero.",
                      "Il tuo ordine: [ordine]")


def promemoria_non_pagati(tutti):
    """Un solo promemoria per cliente, sull'ordine più recente. Mai se nel frattempo ha pagato un altro ordine o se c'è un
    pagamento arrivato dopo e non ancora abbinato (potrebbe essere il suo)."""
    if not _di_giorno() or (in_produzione() and not attivo()):
        return
    aperti = [(_leggi(f"documenti/aperti/{i}.json") or {}).get("quando", "") for i in _elenco("documenti/aperti")]
    for o in tutti:
        if o["stato"] != "attesa_pagamento" or not PROMEMORIA_DOPO <= _secondi_da(o["creato"]) <= PROMEMORIA_ENTRO:
            continue
        chi = {o["cliente"]["email"], impronta_telefono(o["cliente"]["telefono"])}
        altri = [x for x in tutti if x["codice"] != o["codice"] and chi & {x["cliente"]["email"], impronta_telefono(x["cliente"]["telefono"])}
                 and _secondi_da(x["creato"]) <= ATTESA_ORE * 3600]
        if any(x["stato"] != "attesa_pagamento" or (x["creato"], x["codice"]) > (o["creato"], o["codice"]) or _leggi(f"documenti/avvisi/{x['codice']}-promemoria.json") for x in altri):
            continue
        if any(q >= o["creato"] for q in aperti) or (carica(o["codice"]) or {}).get("stato") != "attesa_pagamento":   # riletto ora: può aver appena pagato
            continue
        _email_attesa(o, "promemoria", f"Il tuo ordine è salvato: {o['titolo']}",
                      f"il tuo ordine per <strong>{o['titolo']}</strong> è salvato ma non risulta pagato.",
                      "Se ti serve ancora, riprendi da qui: [ordine]",
                      "Se hai avuto un problema con il pagamento, rispondi a questa email. Se hai cambiato idea, non devi fare nulla.")


_salute = {}


def _ghl_stato():
    """ok / rifiutato (token scaduto o cambiato) / irraggiungibile / manca. Una lettura gratuita, ricordata 10 minuti."""
    if not crm.configurato():
        return "manca"
    if _salute.get("quando", 0) > time.time() - 600:
        return _salute["ghl"]
    try:
        crm._api("GET", f"/locations/{crm.LOCATION}")
        stato = "ok"
    except crm.urllib.error.HTTPError as e:
        stato = "rifiutato" if e.code in (401, 403) else "irraggiungibile"
    except Exception:
        stato = "irraggiungibile"
    _salute.update(ghl=stato, quando=time.time())
    return stato


_prezzi_ghl = {}


def controllo_prezzi_ghl(forza=False):
    """Coerenza sito-CRM (richiesta di Antonio del 21/12/2026: "se vedono un prezzo e sul CRM ce n'è un altro è un problema").
    Per ogni voce di PREZZI cerca nel prodotto GHL PRODOTTO_GHL il prezzo che si chiama NOMI[voce] e ne confronta l'importo.
    {"stato": ok / diversi / manca / rifiutato / irraggiungibile, "diversi": [{"id", "nome", "sito", "ghl"}]} (centesimi;
    ghl None = prezzo assente in GHL). Ricordato 10 minuti: lo leggono salute() e crea()."""
    if not crm.configurato():
        return {"stato": "manca", "diversi": []}
    if not forza and _prezzi_ghl.get("quando", 0) > time.time() - 600:
        return _prezzi_ghl["esito"]
    try:
        loc = crm.LOCATION
        prodotti = (crm._api("GET", f"/products/?locationId={loc}&search={urllib.parse.quote(PRODOTTO_GHL)}&limit=20") or {}).get("products") or []
        prodotto = next((p for p in prodotti if str(p.get("name") or "").strip() == PRODOTTO_GHL), None)
        prezzi = (crm._api("GET", f"/products/{prodotto['_id']}/price?locationId={loc}&limit=100") or {}).get("prices") or [] if prodotto else []
        importi = {str(p.get("name") or "").strip(): int(round(float(p.get("amount") or 0) * 100)) for p in prezzi if not p.get("deleted")}
        diversi = [{"id": i, "nome": NOMI_LISTINO[i], "sito": c, "ghl": importi.get(NOMI_LISTINO[i])} for i, c in LISTINO.items() if importi.get(NOMI_LISTINO[i]) != c]
        uff = [{"id": i, "nome": nome_ufficio(i, t), "sito": c, "ghl": importi.get(nome_ufficio(i, t))}
               for i, coppia in UFFICIO.items() for t, c in zip((True, False), coppia) if importi.get(nome_ufficio(i, t)) != c]
        esito = {"stato": "diversi" if diversi else "ok", "diversi": diversi,
                 "ufficio": {"stato": "diversi" if uff else "ok", "diversi": uff}}
    except crm.urllib.error.HTTPError as e:
        esito = {"stato": "rifiutato" if e.code in (401, 403) else "irraggiungibile", "diversi": []}
    except Exception:
        esito = {"stato": "irraggiungibile", "diversi": []}
    _prezzi_ghl.update(esito=esito, quando=time.time())
    return esito


def prezzo_coerente(ident):
    """False solo se GHL risponde e il suo prezzo per questa voce è diverso (o manca): l'ordine allora non parte."""
    esito = controllo_prezzi_ghl()
    return not (esito["stato"] == "diversi" and any(d["id"] == ident for d in esito["diversi"]))


_accesso_openapi = {}
LETTURE_OPENAPI = {"catasto": "/territorio?tipo_catasto=F", "docuengine": "/documents", "visengine": "/visure"}   # letture senza documenti


def servizio_di(ident):
    """Il servizio Openapi da cui passa una voce di PREZZI."""
    return "catasto" if ident.startswith("catasto-") else "visengine" if ident.startswith("ve-") else "docuengine"


def accesso_openapi(servizio):
    """ok / rifiutato (token scaduto o senza il permesso) / irraggiungibile / manca. Ricordato 10 minuti.
    Il 23/12/2026 lo stato diceva "vero" con un token che Openapi rifiutava ovunque (401): il nome dell'ambiente non basta."""
    if not report._token():
        return "manca"
    chiave = (servizio, report._base(servizio), report._impronta())
    ricordato = _accesso_openapi.get(chiave)
    if ricordato and ricordato[0] > time.time() - 600:
        return ricordato[1]
    try:
        report._openapi(servizio, "GET", LETTURE_OPENAPI[servizio], attesa=30)
        stato = "ok"
    except crm.urllib.error.HTTPError as e:
        stato = "rifiutato" if e.code in (401, 403) else "irraggiungibile"
    except Exception:
        stato = "irraggiungibile"
    _accesso_openapi[chiave] = (time.time(), stato)
    return stato


def salute():
    """Stato del servizio per il controllo giornaliero: nessun dato dei clienti, solo conteggi."""
    conti = {"in_attesa_pagamento": 0, "da_verificare": 0, "fermi": 0, "crm_in_attesa": 0}
    for codice in _elenco("documenti/ordini"):
        o = carica(codice) or {}
        if not di_questo_ambiente(o):
            continue
        if o.get("stato") == "da_verificare":
            conti["da_verificare"] += 1
        if o.get("stato") in ("pagato", "in_lavorazione") and _secondi_da((o.get("pagamento") or {}).get("quando")) > 6 * 3600:
            conti["fermi"] += 1
        conti["crm_in_attesa"] += len((o.get("crm") or {}).get("pendenti") or [])
    conti["in_attesa_pagamento"] = len(_in_attesa())
    return {"quando": iso(), "attivo": attivo(), "ghl": _ghl_stato(),
            "openapi": "manca" if not report._token() else ("prova" if report.in_prova() else "vero"),
            "accesso_openapi": {s: accesso_openapi(s) for s in LETTURE_OPENAPI},
            "non_in_vendita": [NOMI_LISTINO[i] for i in ORDINE_VOCI if not vendibile(i, voce(i))],
            "link_pagamento": all(link_pagamento(p, i) for i, p in PREZZI.items()), "prezzi_ghl": controllo_prezzi_ghl(), **conti}


# ---------- cliente ----------

def stesso_cliente(o, email):
    """L'email dell'ordine, o quella principale del suo contatto GHL: è lì che può arrivare il link (23/12/2026: ordine fatto
    con un indirizzo, email arrivata sull'altro, pagina che non si apriva)."""
    i = impronta_email(email)
    return bool(o) and bool(i) and i in (impronta_email(o["cliente"]["email"]), (o.get("crm") or {}).get("email"))


def email_velata(o):
    """a•••@me.com: aiuta a ricordare quale email è stata usata, senza mostrarla."""
    nome, _, dominio = o["cliente"]["email"].partition("@")
    return f"{nome[:1]}•••@{dominio}"


def file(o, n):
    if o.get("parti"):
        voce_file = next((f for f in _file_parti(o) if str(f["n"]) == str(n)), None)
        return (voce_file, report.file(voce_file["richiesta"], voce_file["n_file"])) if voce_file else (None, None)
    voce = next((f for f in o.get("file") or [] if str(f["n"]) == str(n)), None)
    return (voce, report.file(o["richiesta"], voce["n"])) if voce and o.get("richiesta") else (None, None)


def tempi_di(ident):
    """Tempi di consegna di una voce, senza leggere il catalogo Openapi (le voci del Catasto sono fisse in report.py)."""
    return TEMPI.get(ident) or next((v["tempi"] for v in report.VOCI_CATASTO if v["id"] == ident), "")


def vista(o):
    stato = o["stato"]
    pagato = o.get("parti") and stato != "attesa_pagamento"
    pronti = _file_parti(o) if pagato else o.get("file") or [] if stato == "pronto" else []
    return {"codice": o["codice"], "stato": stato, "titolo": o["titolo"], "tempi": tempi_di(o.get("documento")), "campi": o["campi"], "prezzo": o["prezzo"], "creato": o["creato"],
            "pagamento": link_pagamento(o["prezzo"], o.get("documento")) if stato == "attesa_pagamento" else "",
            "simula": stato == "attesa_pagamento" and not in_produzione() and not link_pagamento(o["prezzo"], o.get("documento")),
            "prova": bool(o.get("prova")) or report.in_prova(), "avviso": o.get("avviso"),
            "file": [{"n": f["n"], "nome": f["nome"], "scaricabile": f["dimensione"] <= report.MAX_PDF_RISPOSTA, **({"titolo": f["titolo"]} if "titolo" in f else {})} for f in pronti],
            **({"parti": [{"titolo": p["titolo"], "stato": s if pagato else "in_attesa"} for p, _, s in _stato_parti(o)]} if o.get("parti") else {}),
            "scade": iso(datetime.strptime(o["creato"], "%Y-%m-%dT%H:%M:%SZ") + timedelta(days=report.CONSERVAZIONE_GIORNI))[:10]}


def configurazione():
    return {"attivo": attivo(), "openapi": bool(report._token()), "prova_openapi": report.in_prova(), "ghl": crm.configurato(),
            "archivio": archivio.configurato(), "link_pagamento": {i: bool(link_pagamento(p, i)) for i, p in PREZZI.items()}, "pacchetti": {i: pacchetto_aperto(i) for i in PREZZI_PACCHETTI},
            "avviso_pagamento": bool(os.environ.get("DOCUMENTI_TOKEN") or os.environ.get("STIMA_PENSIONE_TOKEN"))}


_limiti = {}


def entro_limite(chiave, massimo, finestra=3600):
    ora = time.time()
    n, da = _limiti.get(chiave, (0, ora))
    if ora - da > finestra:
        n, da = 0, ora
    _limiti[chiave] = (n + 1, da)
    return n < massimo
