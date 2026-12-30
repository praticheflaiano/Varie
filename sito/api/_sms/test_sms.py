"""Prove degli SMS con Openapi e GHL finti. Esecuzione: python3 -m pytest sito/api/_sms/test_sms.py"""
import datetime, importlib.util, json, os, sys, threading, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, QUI)
import sms  # noqa: E402

ID = "abcDEF1234567890abcd"
finto = {}


class Finto(BaseHTTPRequestHandler):
    def _json(self, codice, corpo):
        d = json.dumps(corpo).encode()
        self.send_response(codice); self.send_header("content-length", str(len(d))); self.end_headers(); self.wfile.write(d)

    def do_GET(self):
        self._json(200, {"contact": finto["contatto"]})

    def do_POST(self):
        corpo = json.loads(self.rfile.read(int(self.headers["content-length"])))
        if self.path == "/IT-messages":
            finto["sms"].append(corpo)
            return self._json(finto["codice"], {"data": {"id": "m1", "state": "NEW"}})
        finto["note"].append(corpo); self._json(200, {})

    def log_message(self, *a): pass


def servi(classe):
    s = HTTPServer(("127.0.0.1", 0), classe)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, f"http://127.0.0.1:{s.server_port}"


@pytest.fixture(autouse=True)
def ambiente(tmp_path, monkeypatch):
    s, base = servi(Finto)
    finto.update(contatto={"id": ID, "phone": "+39 333 1234567", "tags": ["Consenso SMS"]}, sms=[], note=[], codice=201)
    for k, v in {"SMS_STATO": "attivo", "SMS_CHIAVE": "k", "OPENAPI_SMS_TOKEN": "t", "SMS_MITTENTE": "CAF Flaiano",
                 "GHL_API_TOKEN": "g", "GHL_API_BASE": base, "OPENAPI_SMS_BASE": base, "STIMA_ARCHIVIO_DIR": str(tmp_path),
                 "SMS_NUMERI_PROVA": "3331234567"}.items():
        monkeypatch.setenv(k, v)
    monkeypatch.setitem(sms.CAMPAGNE, "isee-2027", {**sms.CAMPAGNE["isee-2027"], "approvata": True})
    ora = {"v": datetime.datetime(2027, 1, 12, 10, 0)}
    monkeypatch.setattr(sms, "adesso", lambda: ora["v"])
    yield ora
    s.shutdown(); s.server_close()


def test_invio_e_niente_doppioni():
    assert sms.invia(ID, "isee-2027") == "inviato"
    assert sms.invia(ID, "isee-2027") == "gia_inviato"
    assert len(finto["sms"]) == 1 and finto["sms"][0]["recipient"] == "+393331234567" and len(finto["note"]) == 1


def test_spento_e_campagna_non_approvata(monkeypatch):
    assert sms.invia(ID, "730-2027") == "campagna_non_approvata"
    for v in ("", "si", "spento"):
        monkeypatch.setenv("SMS_STATO", v)
        assert sms.invia(ID, "isee-2027") == "spento"
    assert not finto["sms"]


@pytest.mark.parametrize("cambio,atteso", [
    ({"tags": []}, "senza_consenso"), ({"tags": ["consenso sms", "stop sms"]}, "non_vuole_messaggi"),
    ({"dnd": True}, "non_vuole_messaggi"), ({"dndSettings": {"SMS": {"status": "active"}}}, "non_vuole_messaggi"),
    ({"phone": "0697845429"}, "senza_cellulare"), ({"phone": None}, "senza_cellulare"), ({"locationId": "altra"}, "richiesta_non_valida")])
def test_contatti_esclusi(cambio, atteso):
    finto["contatto"].update(cambio)
    assert sms.invia(ID, "isee-2027") == atteso and not finto["sms"]


def test_orario_e_massimo(ambiente, monkeypatch):
    for g, h in ((12, 8), (12, 19), (16, 10)):   # presto, tardi, sabato
        ambiente["v"] = datetime.datetime(2027, 1, g, h, 0)
        assert sms.invia(ID, "isee-2027") == "fuori_orario"
    ambiente["v"] = datetime.datetime(2027, 1, 12, 10, 0)
    monkeypatch.setenv("SMS_MASSIMO_GIORNO", "1")
    assert sms.invia(ID, "isee-2027") == "inviato"
    assert sms.invia(ID[::-1], "isee-2027") == "massimo_del_giorno"


def test_rifiuto_si_riprova_errore_del_server_no():
    finto["codice"] = 422
    assert sms.invia(ID, "isee-2027") == "rifiutato_da_openapi"
    finto["codice"] = 500
    assert sms.invia(ID, "isee-2027") == "esito_incerto"
    finto["codice"] = 201
    assert sms.invia(ID, "isee-2027") == "gia_inviato"


def test_prova_solo_sui_numeri_indicati(monkeypatch):
    monkeypatch.setenv("SMS_STATO", "prova")
    finto["contatto"]["tags"] = []
    assert sms.invia(ID, "730-2027") == "inviato"
    assert sms.invia(ID, "730-2027") == "inviato"
    finto["contatto"]["phone"] = "3400000000"
    assert sms.invia(ID, "730-2027") == "non_e_un_numero_di_prova"


def test_testi_in_un_solo_sms():
    for nome, c in sms.CAMPAGNE.items():
        assert sms.un_solo_sms(c["testo"]), (nome, len(c["testo"]))
        assert sms.STOP in c["testo"]


def test_indirizzo_web(monkeypatch):
    spec = importlib.util.spec_from_file_location("invia_web", os.path.join(QUI, "..", "sms", "invia.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    s, base = servi(m.handler)

    def chiama(chiave, corpo):
        r = urllib.request.Request(base, json.dumps(corpo).encode(), {"x-sms-chiave": chiave})
        try:
            with urllib.request.urlopen(r) as x: return x.status, json.loads(x.read())
        except urllib.error.HTTPError as e: return e.code, None
    assert chiama("sbagliata", {})[0] == 401
    assert chiama("k", {"contact_id": ID, "customData": {"campagna": "isee-2027"}}) == (200, {"esito": "inviato"})
    assert chiama("k", {"contact_id": "../x", "campagna": "isee-2027"}) == (200, {"esito": "richiesta_non_valida"})
    monkeypatch.delenv("SMS_CHIAVE")
    assert chiama("", {})[0] == 503
    s.shutdown()
