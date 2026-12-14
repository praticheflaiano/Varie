"""
Ginevra (assistente AI di GHL, chat e voce): "è già nostro cliente?".

POST {"telefono": "...", "cognome": "..."}  con intestazione  x-ginevra-chiave: <GINEVRA_CHIAVE>
Risposta: {"esito": "trovato"}  se in anagrafica c'è un contatto con quel numero E quel cognome;
          {"esito": "non_trovato"} in ogni altro caso (anche numero giusto e cognome sbagliato:
          non si dice mai quale dei due non torna);
          {"esito": "non_disponibile"} se il CRM non risponde.
Non restituisce mai dati del contatto: chiunque può scrivere a Ginevra il numero di un altro
(richiesta di Antonio del 14/12/2026: conferma con numero e cognome, senza leggere i dati).

Variabili d'ambiente:
  GINEVRA_CHIAVE   segreto condiviso con le azioni "Chiamata API" degli agenti GHL. Senza, risponde 503.
  GHL_API_TOKEN    lo stesso della stima pensione (vedi _pensione/crm.py): serve la lettura dei contatti.
Nei log solo l'esito, mai numero o cognome.
"""
import hmac, json, os, re, sys, time, unicodedata, urllib.error
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_pensione"))
import crm  # noqa: E402

LIMITE_MINUTO = 30          # richieste al minuto per istanza: frena chi prova numeri a caso
_chiamate = []


def normale(testo):
    """Cognome confrontabile: senza accenti, apostrofi e spazi, in minuscolo."""
    t = unicodedata.normalize("NFKD", str(testo or "")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z]", "", t)


def cifre_telefono(testo):
    """Ultime 10 cifre del numero italiano (toglie +39, 0039 e spazi)."""
    c = re.sub(r"\D", "", str(testo or ""))
    if c.startswith("0039"):
        c = c[4:]
    elif c.startswith("39") and len(c) == 12:
        c = c[2:]
    return c[-10:] if len(c) >= 9 else ""


def cerca(telefono):
    """Contatti GHL con quel numero (filtro sul telefono, poi ricerca libera)."""
    trovati = {}
    for valore in (f"+39{telefono}", telefono):
        try:
            corpo = {"locationId": crm.LOCATION, "pageLimit": 20,
                     "filters": [{"field": "phone", "operator": "eq", "value": valore}]}
            for c in crm._api("POST", "/contacts/search", corpo).get("contacts") or []:
                trovati[c.get("id")] = c
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                raise
    if not trovati:
        corpo = {"locationId": crm.LOCATION, "pageLimit": 20, "query": telefono}
        for c in crm._api("POST", "/contacts/search", corpo).get("contacts") or []:
            trovati[c.get("id")] = c
    return [c for c in trovati.values() if cifre_telefono(c.get("phone")) == telefono]


def combacia(contatto, cognome):
    if not cognome:
        return False
    nomi = [contatto.get("lastName"), contatto.get("lastNameLowerCase"), contatto.get("firstName")]
    if any(normale(n) == cognome for n in nomi if n):
        return True
    intero = normale(contatto.get("contactName") or contatto.get("name"))
    return len(cognome) >= 3 and cognome in intero


def esito(telefono, cognome):
    telefono, cognome = cifre_telefono(telefono), normale(cognome)
    if not telefono or len(cognome) < 2:
        return "non_trovato"
    return "trovato" if any(combacia(c, cognome) for c in cerca(telefono)) else "non_trovato"


class handler(BaseHTTPRequestHandler):
    def _rispondi(self, codice, corpo):
        dati = json.dumps(corpo).encode()
        self.send_response(codice)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("cache-control", "no-store")
        self.send_header("content-length", str(len(dati)))
        self.end_headers()
        self.wfile.write(dati)

    def do_POST(self):
        chiave = os.environ.get("GINEVRA_CHIAVE", "")
        if not chiave or not crm.configurato():
            return self._rispondi(503, {"esito": "non_disponibile"})
        if not hmac.compare_digest(self.headers.get("x-ginevra-chiave") or "", chiave):
            return self._rispondi(401, {"errore": "non autorizzato"})
        adesso = time.time()
        _chiamate[:] = [t for t in _chiamate if adesso - t < 60]
        if len(_chiamate) >= LIMITE_MINUTO:
            return self._rispondi(429, {"esito": "non_disponibile"})
        _chiamate.append(adesso)
        try:
            n = int(self.headers.get("content-length") or 0)
            dati = json.loads(self.rfile.read(min(n, 4000)) or b"{}") if n else {}
        except Exception:
            dati = {}
        try:
            r = esito(dati.get("telefono"), dati.get("cognome"))
        except urllib.error.HTTPError as e:
            print("ginevra-cliente: CRM non disponibile, HTTP", e.code)
            r = "non_disponibile"
        except Exception as e:
            print("ginevra-cliente: errore", type(e).__name__)
            r = "non_disponibile"
        print("ginevra-cliente:", r)
        self._rispondi(200, {"esito": r})

    def do_GET(self):
        self._rispondi(405, {"errore": "usa POST"})
