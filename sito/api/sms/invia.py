"""
POST /api/sms/invia  con intestazione x-sms-chiave: lo chiama il workflow GHL di una campagna, un contatto per volta
(i gruppi di 20 li fa l'azione Drip di GHL). Corpo: {"contatto": "<id>", "campagna": "isee-2027"}, anche dentro
"customData", oppure "contact_id" come lo manda GHL. Regole e variabili: ../_sms/sms.py.
Risponde {"esito": "..."}; nei log solo campagna ed esito, mai numeri o nomi.
"""
import hmac, json, os, sys, urllib.error
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_sms"))
import sms  # noqa: E402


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
        chiave = os.environ.get("SMS_CHIAVE", "")
        if not chiave:
            return self._rispondi(503, {"esito": "spento"})
        if not hmac.compare_digest((self.headers.get("x-sms-chiave") or "").encode(), chiave.encode()):
            return self._rispondi(401, {"errore": "non autorizzato"})
        try:
            n = int(self.headers.get("content-length") or 0)
            dati = json.loads(self.rfile.read(min(n, 200000)) or b"{}")
            extra = dati.get("customData") if isinstance(dati.get("customData"), dict) else {}
        except Exception:
            return self._rispondi(400, {"esito": "richiesta_non_valida"})
        campagna = str(extra.get("campagna") or dati.get("campagna") or "")
        try:
            esito = sms.invia(extra.get("contatto") or dati.get("contatto") or dati.get("contact_id"), campagna)
        except urllib.error.HTTPError as e:
            print("sms: CRM non disponibile, HTTP", e.code)
            esito = "crm_non_disponibile"
        except Exception as e:
            print("sms: errore", type(e).__name__)
            esito = "errore"
        print("sms:", campagna if campagna in sms.CAMPAGNE else "?", esito)
        self._rispondi(200, {"esito": esito})

    def do_GET(self):
        """Stato per il controllo, senza segreti."""
        self._rispondi(200, {"stato": sms.stato(), "configurato": sms.configurato(),
                             "approvate": [k for k, c in sms.CAMPAGNE.items() if c["approvata"]]})
