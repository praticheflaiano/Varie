"""
Prove dei documenti online (/visure-catastali) con Openapi e GHL finti e archivio su cartella.
Esecuzione: python3 -m pytest sito/api/_documenti/test_ordini.py
"""
import json, os, sys, tempfile, threading
from http.server import HTTPServer

import pytest

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, "..", "_report"))
import test_report as tr  # noqa: E402  (stesso Openapi finto della pagina riservata)

CF = tr.CF_ROSSI
VALORI = {"cf_piva": CF, "provincia": "RM", "tipo_catasto": "TF", "tipo_visura": "ordinaria"}
CLIENTE = {"nome": "Mario", "cognome": "Rossi", "email": "Mario.Rossi@example.com", "telefono": "+39 333 1234567"}
CONSENSI = {"condizioni": True, "privacy": True, "titolo": True, "esecuzione": True}


class Finto(tr.Finto):
    def do_GET(self):
        p = self.path
        if p.startswith("/products/?"):
            return self._json(200, {"products": [{"_id": "prod1", "name": "Documento online"}]})
        if p.startswith("/products/prod1/price"):
            return self._json(200, {"prices": tr.stato.get("prezzi_ghl", [])})
        return super().do_GET()

    def do_POST(self):
        p = self.path
        if p == "/contacts/upsert":
            d = json.loads(self._corpo())
            tr.stato["upsert"].append(d)
            return self._json(200, {"contact": {"id": "cli1"}})
        if p.endswith("/tasks"):
            tr.stato["compiti"].append(json.loads(self._corpo()))
            return self._json(200, {})
        if p == "/conversations/messages":
            tr.stato["email"].append(json.loads(self._corpo()))
            return self._json(200, {})
        return super().do_POST()


@pytest.fixture()
def ordini(monkeypatch):
    server = HTTPServer(("127.0.0.1", 0), Finto)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}"
    tr.stato.clear()
    tr.stato.update(catasto_stato="evasa", richieste=[], allegati=[], note=[], contatti=[], campi=[], upsert=[], compiti=[], email=[])
    for k, v in {"STIMA_ARCHIVIO_DIR": tempfile.mkdtemp(), "OPENAPI_TOKEN": "t", "OPENAPI_PROVA": "1", "OPENAPI_CATASTO_BASE": base, "OPENAPI_DOCUENGINE_BASE": base,
                 "GHL_API_TOKEN": "g", "GHL_API_BASE": base, "DOCUMENTI_TOKEN": "segreto"}.items():
        monkeypatch.setenv(k, v)
    monkeypatch.delenv("VERCEL_ENV", raising=False)
    sys.path.insert(0, QUI)
    import ordini as modulo
    tr.stato["prezzi_ghl"] = [{"name": modulo.NOMI[i], "amount": c / 100, "deleted": False} for i, c in modulo.PREZZI.items()] + [
        {"name": modulo.nome_ufficio(i, t), "amount": c / 100, "deleted": False}
        for i, coppia in modulo.UFFICIO.items() for t, c in zip((True, False), coppia)]
    modulo._prezzi_ghl.clear()
    yield modulo
    server.shutdown()


def nuovo(ordini, **altro):
    dati = {"documento": "catasto-visura-soggetto", "valori": VALORI, "cliente": CLIENTE, "consensi": CONSENSI, "firma": "mario rossi", **altro}
    return ordini.crea(dati, "https://praticheflaiano.it", "1.2.3.4")


def test_prezzi_seguono_la_regola(ordini):
    import report
    for ident, prezzo in ordini.PREZZI.items():
        v = report.voce(ident)
        if ident.startswith("catasto-"):
            assert ordini.prezzo_da_regola(v["prezzo"]) == prezzo, ident
    assert ordini.prezzo_da_regola(60) == 1000   # ricerche a 0,60 € + IVA: sempre il minimo


def test_catalogo_21_dicembre(ordini):
    """21/12/2026, decisione di Antonio: fuori i certificati del Comune, dentro i nuovi documenti con la stessa regola
    (costi IVA esclusa dalle pagine prodotto di openapi.it e dal listino DocuEngine, letti il 21/12/2026)."""
    assert not [k for k in ordini.PREZZI if "residenza" in k or "stato-famiglia" in k]
    costi = {"IT-certificato-di-iscrizione": 1370, "IT-bilancio-ottico": 450, "IT-visura-protesti-persona": 90,
             "ve-89031e957e9cebc4f6e64948f2353727": 2990, "ve-526b6c8415936433f5a217d2bf7d2a72": 1750}
    for ident, costo in costi.items():
        assert ordini.PREZZI[ident] == ordini.prezzo_da_regola(costo), ident


def test_visengine_eccezioni_alle_categorie_escluse():
    import re
    import report
    assert re.search(report.ESCLUSE_VISENGINE, "patronato")                     # pratiche di Patronato: fuori
    assert "89031e957e9cebc4f6e64948f2353727" in report.AMMESSE_VISENGINE       # visura proprietari PRA: dentro


def test_catalogo_pubblico(ordini):
    c = ordini.catalogo()
    ids = [v["id"] for v in c]
    assert ids == [i for i in ordini.ORDINE_VOCI if i in ids] and all(v["prezzo"] >= 1000 for v in c)
    assert [i for i in ordini.ORDINE_VOCI if i.startswith("catasto-")] == [i for i in ids if i.startswith("catasto-")]
    assert all("catasto" not in v and "percorso" not in json.dumps(v) for v in c)   # niente dettagli interni


def test_controlli_prima_del_pagamento(ordini):
    assert nuovo(ordini, firma="Giuseppe Verdi")[0] is None
    assert nuovo(ordini, consensi={**CONSENSI, "esecuzione": False})[0] is None
    assert nuovo(ordini, cliente={**CLIENTE, "email": "non-valida"})[0] is None
    assert nuovo(ordini, documento="report-persona")[0] is None   # non in vendita
    assert "codice fiscale" in nuovo(ordini, valori={**VALORI, "cf_piva": "RSSMRA80A01H501X"})[1]
    assert nuovo(ordini, firma="Rossi Mario")[0] is not None     # cognome e nome vanno bene
    assert tr.stato["richieste"] == []                            # nessuna chiamata a pagamento prima del pagamento


def test_giro_completo_pagamento_ghl(ordini):
    o, motivo = nuovo(ordini)
    assert motivo is None and o["stato"] == "attesa_pagamento" and o["prezzo"] == 1000
    assert tr.stato["upsert"][0]["email"] == "mario.rossi@example.com" and "documenti-online" in tr.stato["upsert"][0]["tags"]
    assert ordini.vista(o)["simula"]   # niente link di pagamento sulle prove: si può simulare
    # avviso di GHL con l'email scritta in modo diverso
    assert ordini.paga_da_contatto("MARIO.ROSSI@example.com", "", "ord-1", "10.00") == o["codice"]
    o = ordini.carica(o["codice"])
    assert o["stato"] == "pronto" and o["file"] and o["file"][0]["nome"].endswith(".pdf")
    assert tr.stato["richieste"][0]["entita"] == "soggetto"
    assert len(tr.stato["allegati"]) == 1 and "contactId=cli1" in tr.stato["allegati"][0][0]
    assert tr.stato["email"] and "pronto" in tr.stato["email"][-1]["subject"] and o["email_inviata"]
    voce, dati = ordini.file(o, 0)
    assert dati.startswith(b"%PDF")
    # avviso ripetuto: nessuna seconda richiesta
    assert ordini.paga_da_contatto("mario.rossi@example.com", "", "ord-1", "10.00") == o["codice"]
    assert len(tr.stato["richieste"]) == 1


def test_documento_in_attesa_poi_pronto(ordini):
    tr.stato["catasto_stato"] = "in_erogazione"
    o, _ = nuovo(ordini)
    o = ordini.paga(o["codice"], "simulato")
    assert o["stato"] == "in_lavorazione" and not tr.stato["email"][1:]
    tr.stato["catasto_stato"] = "evasa"
    o = ordini.aggiorna(ordini.carica(o["codice"]))
    assert o["stato"] == "pronto" and o["email_inviata"]


def test_abbinamento_per_telefono_e_pagamento_aperto(ordini):
    o1, _ = nuovo(ordini)
    o2, _ = nuovo(ordini, cliente={**CLIENTE, "email": "altra@example.com", "telefono": "3399999999"})
    assert ordini.paga_da_contatto("diversa@example.com", "+39 339 9999999", "x", "") == o2["codice"]
    # due ordini? ora ne resta uno solo in attesa: un pagamento sconosciuto si abbina a lui
    assert ordini.paga_da_contatto("sconosciuto@example.com", "", "y", "") == o1["codice"]
    o3, _ = nuovo(ordini, cliente={**CLIENTE, "email": "terzo@example.com", "telefono": "3391111111"})
    nuovo(ordini, cliente={**CLIENTE, "email": "quarto@example.com", "telefono": "3392222222"})
    assert ordini.paga_da_contatto("pagante@example.com", "", "z", "") is None   # due in attesa: resta aperto
    assert ordini.reclama(ordini.carica(o3["codice"]), "pagante@example.com")["stato"] == "pronto"


def test_openapi_rifiuta_dopo_il_pagamento(ordini, monkeypatch):
    o, _ = nuovo(ordini, documento="catasto-ricerca-nazionale", valori={"cf_piva": CF, "tipo_catasto": "TF"})
    monkeypatch.setenv("OPENAPI_TOKEN", "")
    o = ordini.paga(o["codice"], "simulato")
    assert o["stato"] == "da_verificare" and tr.stato["compiti"] and "rimborso" in tr.stato["compiti"][0]["body"]
    assert "rimborsiamo" in tr.stato["email"][-1]["html"]


def test_produzione_spenta_e_token(ordini, monkeypatch):
    monkeypatch.setenv("VERCEL_ENV", "production")
    assert not ordini.attivo()
    monkeypatch.setenv("DOCUMENTI_ATTIVO", "1")
    assert ordini.attivo()
    o, _ = nuovo(ordini)
    assert not ordini.vista(o)["simula"]   # in produzione niente pagamento simulato
    assert ordini.token_ok({"x-documenti-token": "segreto"}) and not ordini.token_ok({"x-documenti-token": "no"})


def test_vista_solo_con_email_giusta(ordini):
    o, _ = nuovo(ordini)
    assert ordini.stesso_cliente(o, " mario.rossi@EXAMPLE.com ") and not ordini.stesso_cliente(o, "altro@example.com")
    v = ordini.vista(o)
    assert "cliente" not in v and "ricerca" not in v and "firma" not in v


def test_ghl_giu_poi_su_nulla_si_perde(ordini, monkeypatch):
    buono = os.environ["GHL_API_BASE"]
    monkeypatch.setenv("GHL_API_BASE", "http://127.0.0.1:9")   # GHL non raggiungibile (o token rifiutato)
    o, _ = nuovo(ordini)
    o = ordini.paga(o["codice"], "simulato")
    assert o["stato"] == "pronto" and not o.get("email_inviata")
    assert len(o["crm"]["pendenti"]) >= 3 and not tr.stato["email"]   # nota ordine, nota pagamento, email di consegna
    ordini._salute.clear()
    assert ordini.salute()["ghl"] == "irraggiungibile" and ordini.salute()["crm_in_attesa"] >= 3
    monkeypatch.setenv("GHL_API_BASE", buono)                       # GHL torna
    ordini.aggiorna_tutti()
    o = ordini.carica(o["codice"])
    assert not o["crm"]["pendenti"] and o["email_inviata"] and len(tr.stato["email"]) == 1
    assert len(tr.stato["note"]) >= 2
    ordini.aggiorna_tutti()                                         # nessun doppione
    assert len(tr.stato["email"]) == 1


def test_salute_senza_dati_personali(ordini):
    nuovo(ordini)
    s = ordini.salute()
    assert s["in_attesa_pagamento"] == 1 and "mario" not in json.dumps(s).lower()


def test_token_openapi_rifiutato(ordini, monkeypatch):
    """23/12/2026: token rifiutato ovunque (401). Lo stato lo dice, nessun ordine parte e il catalogo non si richiede per ogni voce."""
    assert ordini.salute()["accesso_openapi"]["catasto"] == "ok"
    chiamate = []

    def rifiuta(servizio, metodo, percorso, *a, **k):
        chiamate.append((servizio, percorso))
        raise ordini.crm.urllib.error.HTTPError("http://x", 401, "no", {}, None)
    ordini._accesso_openapi.clear()
    monkeypatch.setenv("OPENAPI_TOKEN", "scaduto")
    monkeypatch.setattr(ordini.report, "_openapi", rifiuta)
    monkeypatch.setattr(ordini.report, "CATALOGO_ORE", -1)
    s = ordini.salute()
    assert set(s["accesso_openapi"].values()) == {"rifiutato"}
    assert chiamate.count(("docuengine", "/documents")) <= 2 and chiamate.count(("visengine", "/visure")) <= 2
    o, errore = nuovo(ordini)
    assert o is None and "WhatsApp" in errore


def test_email_diversa_da_quella_del_contatto(ordini, monkeypatch):
    """23/12/2026: ordine con un indirizzo, contatto GHL (trovato dal telefono) con un altro. L'email parte verso
    tutti e due (anche se GHL ne rifiuta uno) e la pagina si apre con tutti e due."""
    vera, inviate = ordini.crm._api, []

    def finta(metodo, percorso, corpo=None, *a, **k):
        if percorso == "/contacts/upsert":
            return {"contact": {"id": "cli1", "email": "altro@example.com"}}
        if percorso == "/conversations/messages":
            inviate.append(corpo.get("emailTo"))
            if corpo.get("emailTo"):
                raise ordini.crm.urllib.error.HTTPError("http://x", 400, "no", {}, None)
        return vera(metodo, percorso, corpo, *a, **k)
    monkeypatch.setattr(ordini.crm, "_api", finta)
    o, _ = nuovo(ordini)
    ordini.paga(o["codice"], "prova")
    o = ordini.carica(o["codice"])
    ordini.aggiorna(o)
    o = ordini.carica(o["codice"])
    assert inviate == [None, "mario.rossi@example.com"] and o["email_inviata"]
    assert ordini.stesso_cliente(o, "Mario.Rossi@example.com") and ordini.stesso_cliente(o, "altro@example.com")
    assert not ordini.stesso_cliente(o, "terzo@example.com") and not ordini.stesso_cliente(o, "")
    assert ordini.email_velata(o) == "m•••@example.com"


def test_telefono_obbligatorio(ordini):
    dati = {"documento": "catasto-visura-soggetto", "valori": VALORI, "cliente": {**CLIENTE, "telefono": ""}, "consensi": CONSENSI, "firma": "Mario Rossi"}
    o, errore = ordini.crea(dati, "https://x")
    assert o is None and "cellulare" in errore


def test_codici_e_campi_docuengine(ordini, monkeypatch):
    """23/12/2026: nel catalogo vero gli id sono esadecimali; visura camerale = REA + provincia."""
    ident = "IT-visura-ordinaria-societa-capitale"
    def campo(n, nome, obbligatorio=True):
        return {"chiave": f"field{n}", "nome": nome, "tipo": "rea" if "rea" in nome else "string", "obbligatorio": obbligatorio, "aiuto": "", "scelte": []}
    base = {"servizio": "docuengine", "nome": "Visura Camerale Ordinaria - Societa' Di Capitale", "descrizione": "", "tempi": "", "immediato": False, "ricerca": False,
            "prezzo": 490, "opzioni": [], "allegati": False, "campi": [campo(0, "numero rea"), campo(1, "cciaa"), campo(2, "note", False)]}
    vera = ordini.report.voce
    monkeypatch.setattr(ordini.report, "voce", lambda i: {**base, "id": i} if i == ordini.DOCUENGINE_ID[ident] else vera(i))
    v = ordini.voce(ident)
    assert v["id"] == "663df75d19a52195e23e315c" and v["nome"] == ordini.NOMI[ident] and [c["chiave"] for c in v["campi"]] == ["field0", "field1"]
    assert ident in [x["id"] for x in ordini.catalogo()]
    dati = {"documento": ident, "valori": {"field0": "RM - 1234567", "field1": "rm"}, "cliente": CLIENTE, "consensi": CONSENSI, "firma": "Mario Rossi"}
    o, errore = ordini.crea(dati, "https://x")
    assert errore is None and o["ricerca"] == {"field0": "1234567", "field1": "RM"} and o["documento"] == ident
    o, errore = ordini.crea({**dati, "valori": {"field0": "ROSSI SRL", "field1": "RM"}}, "https://x")
    assert o is None and "REA" in errore
    assert set(ordini.DOCUENGINE_ID) == {i for i in ordini.PREZZI if i.startswith("IT-")}


def test_ordini_di_prova_separati_dalla_produzione(ordini, monkeypatch):
    """Anteprime e produzione usano lo stesso archivio: un ordine di prova non va mai lavorato, contato o
    abbinato a un pagamento vero dalla produzione (19/12/2026: un ordine di prova finiva tra i "da verificare")."""
    prova, _ = nuovo(ordini)                                   # fatto su un'anteprima
    assert prova["prova"]
    monkeypatch.setenv("VERCEL_ENV", "production")
    monkeypatch.setenv("DOCUMENTI_ATTIVO", "1")
    s = ordini.salute()
    assert s["in_attesa_pagamento"] == 0 and s["da_verificare"] == 0
    # un pagamento vero con la stessa email non si abbina all'ordine di prova
    assert ordini.paga_da_contatto("mario.rossi@example.com", "", "ord-vero", "10.00") is None
    assert ordini.carica(prova["codice"])["stato"] == "attesa_pagamento"
    # anche se pagato, la produzione non manda l'ordine di prova a Openapi
    o = ordini.carica(prova["codice"])
    o["stato"] = "pagato"
    ordini.salva(o)
    ordini.aggiorna_tutti()
    assert ordini.carica(prova["codice"])["stato"] == "pagato" and not tr.stato["richieste"]


def test_docuengine_solo_se_vendibile(ordini):
    # voce DocuEngine finta: si vende solo se è in PREZZI, senza allegati e con un prezzo che copre il costo
    v = {"id": "IT-visura-targa-pra", "prezzo": 1670, "campi": [{"chiave": "targa", "tipo": "string"}], "allegati": False}
    assert ordini.vendibile("IT-visura-targa-pra", v)
    assert not ordini.vendibile("IT-visura-targa-pra", {**v, "prezzo": 3000})          # listino salito: non si vende in perdita
    assert not ordini.vendibile("IT-visura-targa-pra", {**v, "allegati": True})        # allegati non gestiti dal modulo pubblico
    assert not ordini.vendibile("doc-protesti", {**v, "id": "doc-protesti"})           # non in vendita


def test_tempi_di_consegna(ordini):
    """Ogni voce in vendita ha i tempi di consegna; quelli DocuEngine vengono da TEMPI (il catalogo dice solo subito/differita)."""
    for ident in ordini.PREZZI:
        assert ordini.tempi_di(ident), ident
    assert ordini.tempi_di("IT-visura-bolli") == "entro 3 giorni lavorativi"
    assert ordini.tempi_di("catasto-visura-immobile") == "in pochi minuti"
    assert all(v["tempi"] for v in ordini.catalogo())


def test_link_di_pagamento_per_documento(ordini, monkeypatch):
    """Un link per documento (ricevuta GHL con il nome del documento); il prezzo in centesimi resta come riserva."""
    monkeypatch.setenv("DOCUMENTI_LINK_PAGAMENTO", json.dumps({"catasto-ricerca-persona": "https://link.test/ricerca", "1000": "https://link.test/dieci"}))
    assert ordini.link_pagamento(1000, "catasto-ricerca-persona") == "https://link.test/ricerca"
    assert ordini.link_pagamento(1000, "catasto-visura-immobile") == "https://link.test/dieci"
    assert ordini.link_pagamento(2500, "catasto-estratto-mappa") == ""
    monkeypatch.setenv("DOCUMENTI_LINK_PAGAMENTO", "non è json")
    assert ordini.link_pagamento(1000, "catasto-visura-immobile") == ""


def test_nomi_e_prezzi_stesse_voci(ordini):
    # Il sito legge PREZZI e NOMI da ordini.py (sito/src/data/prezzi-documenti.ts): una riga per voce, nomi senza virgolette doppie.
    assert list(ordini.NOMI) == list(ordini.PREZZI)
    assert all('"' not in n and n.strip() == n for n in ordini.NOMI.values())
    assert len(set(ordini.NOMI.values())) == len(ordini.NOMI)  # in GHL il prezzo si riconosce dal nome


def test_prezzi_ghl_coerenti_col_sito(ordini):
    esito = ordini.controllo_prezzi_ghl(forza=True)
    assert esito == {"stato": "ok", "diversi": [], "ufficio": {"stato": "ok", "diversi": []}}
    assert ordini.salute()["prezzi_ghl"]["stato"] == "ok"
    # In GHL il prezzo della visura per persona diventa 12 € e il bilancio sparisce: l'ordine di quella voce non parte.
    tr.stato["prezzi_ghl"] = [p if p["name"] != "Visura catastale per persona" else {**p, "amount": 12} for p in tr.stato["prezzi_ghl"] if p["name"] != "Bilancio di un'impresa"]
    esito = ordini.controllo_prezzi_ghl(forza=True)
    assert esito["stato"] == "diversi"
    assert {(d["id"], d["sito"], d["ghl"]) for d in esito["diversi"]} == {("catasto-visura-soggetto", 1000, 1200), ("IT-bilancio-ottico", 1600, None)}
    o, errore = nuovo(ordini)
    assert o is None and "aggiornando il prezzo" in errore
    assert ordini.prezzo_coerente("catasto-visura-immobile")


def test_prezzi_in_ufficio(ordini):
    # Ogni prezzo in ufficio è di una voce in vendita, con la tessera costa meno e comunque più che online.
    assert set(ordini.UFFICIO) <= set(ordini.PREZZI)
    assert all(ordini.PREZZI[i] < con < senza for i, (con, senza) in ordini.UFFICIO.items())
    assert ordini.nome_ufficio("catasto-visura-immobile", True) == "Visura catastale per immobile - in ufficio, con tessera"
    # Un prezzo in ufficio diverso in GHL si vede in "ufficio" ma non blocca gli ordini online.
    tr.stato["prezzi_ghl"] = [p if p["name"] != ordini.nome_ufficio("IT-bilancio-ottico", False) else {**p, "amount": 31} for p in tr.stato["prezzi_ghl"]]
    esito = ordini.controllo_prezzi_ghl(forza=True)
    assert esito["stato"] == "ok" and esito["ufficio"]["stato"] == "diversi"
    assert [(d["id"], d["sito"], d["ghl"]) for d in esito["ufficio"]["diversi"]] == [("IT-bilancio-ottico", 3000, 3100)]
    o, errore = nuovo(ordini)
    assert errore is None and o


def test_ghl_irraggiungibile_non_blocca_gli_ordini(ordini, monkeypatch):
    monkeypatch.setenv("GHL_API_BASE", "http://127.0.0.1:9")
    assert ordini.controllo_prezzi_ghl(forza=True)["stato"] == "irraggiungibile"
    o, errore = nuovo(ordini)
    assert errore is None and o


# ---------- email di attesa (23/12/2026) ----------

def _quando(monkeypatch, ordini, testo):
    from datetime import datetime, timezone
    t = datetime.strptime(testo, "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc)
    monkeypatch.setattr(ordini, "adesso", lambda: t)


def _lento(ordini, monkeypatch, tempi="entro 3 giorni lavorativi"):
    """Ordine pagato per un documento non immediato, con Openapi che non risponde ancora."""
    tr.stato["catasto_stato"] = "in_erogazione"
    monkeypatch.setitem(ordini.TEMPI, "catasto-visura-soggetto", tempi)
    o, _ = nuovo(ordini)
    return ordini.paga(o["codice"], "simulato")


def test_ora_e_giorni_lavorativi(ordini, monkeypatch):
    from datetime import date, datetime, timezone
    u = lambda *a: datetime(*a, tzinfo=timezone.utc)
    assert ordini._ora_roma(u(2026, 12, 23, 12)).hour == 13 and ordini._ora_roma(u(2027, 7, 1, 12)).hour == 14
    assert ordini._ora_roma(u(2027, 3, 28, 0, 59)).hour == 1 and ordini._ora_roma(u(2027, 3, 28, 1)).hour == 3
    assert ordini._pasquetta(2027) == date(2027, 3, 29) and ordini._pasquetta(2026) == date(2026, 4, 6)
    assert ordini._piu_lavorativi(date(2026, 12, 24), 3) == date(2026, 12, 30)      # salta Natale, sabato e domenica
    assert [ordini.giorni_attesa(i) for i in ("IT-visura-bolli", "IT-visura-targa-pra", "IT-certificato-di-iscrizione", "IT-bilancio-ottico", "catasto-visura-immobile",
            "ve-89031e957e9cebc4f6e64948f2353727", "ve-526b6c8415936433f5a217d2bf7d2a72")] == [3, 1, 1, 0, 0, 5, 30]
    assert ordini.previsto({"documento": "IT-visura-bolli", "pagamento": {"quando": "2026-12-26T10:00:00Z"}})[1] == date(2026, 12, 31)


def test_email_di_attesa_una_volta_sola(ordini, monkeypatch):
    _quando(monkeypatch, ordini, "2026-12-24 21:30")                               # anche di notte: è la conferma dell'ordine
    o = _lento(ordini, monkeypatch)
    ogg = lambda: [e["subject"].split(":")[0] for e in tr.stato["email"]]
    assert ogg() == ["Richiesta partita"] and "mercoledì 30 dicembre" in tr.stato["email"][0]["html"] and "art. 59" in tr.stato["email"][0]["html"]
    ordini.aggiorna_tutti()
    assert len(ogg()) == 1
    _quando(monkeypatch, ordini, "2026-12-29 04:00")                               # metà attesa, ma è notte
    ordini.aggiorna_tutti()
    assert len(ogg()) == 1
    _quando(monkeypatch, ordini, "2026-12-29 09:00")
    ordini.aggiorna_tutti(); ordini.aggiorna_tutti()
    assert ogg()[1:] == ["A che punto è il tuo documento"] and not tr.stato["compiti"]
    _quando(monkeypatch, ordini, "2026-12-30 15:00")                               # ultimo giorno utile: niente
    ordini.aggiorna_tutti()
    assert len(ogg()) == 2
    _quando(monkeypatch, ordini, "2026-12-31 09:00")
    ordini.aggiorna_tutti(); ordini.aggiorna_tutti()
    assert ogg()[2:] == ["Il tuo documento è in ritardo"] and len(tr.stato["compiti"]) == 1 and "rimborsiamo" in tr.stato["email"][-1]["html"]
    tr.stato["catasto_stato"] = "evasa"
    ordini.aggiorna_tutti()
    assert ordini.carica(o["codice"])["stato"] == "pronto" and ogg()[3:] == ["Il tuo documento è pronto"]


def test_documento_immediato_o_breve_senza_meta_attesa(ordini, monkeypatch):
    _quando(monkeypatch, ordini, "2027-01-12 09:00")
    _lento(ordini, monkeypatch, "in pochi minuti")
    assert not tr.stato["email"]                                                   # immediato: nessuna conferma in più
    _quando(monkeypatch, ordini, "2027-01-14 09:00")
    ordini.aggiorna_tutti()
    assert ["ritardo" in e["subject"] for e in tr.stato["email"]] == [True]


def test_promemoria_non_pagato(ordini, monkeypatch):
    _quando(monkeypatch, ordini, "2027-01-12 09:00")
    vecchio, _ = nuovo(ordini)
    _quando(monkeypatch, ordini, "2027-01-12 09:10")
    o, _ = nuovo(ordini)                                                           # stesso cliente: vale solo il più recente
    _quando(monkeypatch, ordini, "2027-01-12 10:00")
    ordini.aggiorna_tutti()
    assert not tr.stato["email"]
    _quando(monkeypatch, ordini, "2027-01-12 11:30")
    ordini.aggiorna_tutti(); ordini.aggiorna_tutti()
    assert len(tr.stato["email"]) == 1 and o["codice"] in tr.stato["email"][0]["html"] and "non risulta pagato" in tr.stato["email"][0]["html"]
    assert ordini.carica(o["codice"])["stato"] == "attesa_pagamento" and ordini.paga(o["codice"], "ghl")["stato"] == "pronto"
    n = len(tr.stato["email"])
    ordini.aggiorna_tutti()
    assert len(tr.stato["email"]) == n                                             # ha pagato: niente promemoria sul vecchio


def test_promemoria_fermo_se_ce_un_pagamento_da_abbinare_o_e_tardi(ordini, monkeypatch):
    _quando(monkeypatch, ordini, "2027-01-12 09:00")
    nuovo(ordini)
    nuovo(ordini, cliente={**CLIENTE, "email": "altra@example.com", "telefono": "3399999999"})
    assert ordini.paga_da_contatto("sconosciuto@example.com", "", "z", "") is None
    _quando(monkeypatch, ordini, "2027-01-12 12:00")
    ordini.aggiorna_tutti()
    assert not tr.stato["email"]
    for i in ordini._elenco("documenti/aperti"):
        ordini.report._elimina(f"documenti/aperti/{i}.json")
    _quando(monkeypatch, ordini, "2027-01-14 12:00")
    ordini.aggiorna_tutti()
    assert not tr.stato["email"]


def test_email_di_attesa_ripetuta_se_ghl_non_risponde(ordini, monkeypatch):
    _quando(monkeypatch, ordini, "2027-01-12 09:00")
    vero = ordini._esegui
    monkeypatch.setattr(ordini, "_esegui", lambda *a: False)
    _lento(ordini, monkeypatch)
    assert not tr.stato["email"]
    monkeypatch.setattr(ordini, "_esegui", vero)
    ordini.aggiorna_tutti()
    assert [e["subject"].split(":")[0] for e in tr.stato["email"]] == ["Richiesta partita"]
