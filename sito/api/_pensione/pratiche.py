"""
Pratiche della "Stima e Calcolo della pensione": registrazione prima del pagamento, prezzo,
stati, avvio dell'elaborazione dopo il pagamento. Il pagamento avviene sul checkout GHL: i coupon
(100% per le prove, 50% associati) sono creati e applicati lì, il sito non li gestisce.

Stati di una pratica:
  ricevuta         dati e documenti salvati, in attesa del pagamento
  attesa_estratto  pagata, ma l'estratto contributivo lo deve richiedere l'ufficio
  pagata           pagata (anche a zero euro con coupon GHL), pronta per il calcolo
  in_elaborazione  calcolo in corso (una sola esecuzione alla volta: file di blocco)
  consegnata       prospetto pronto e scaricabile dal cliente
  da_rivedere      prospetto PROVVISORIO già scaricabile: i controlli chiedono che l'operatore completi la stima
  fallita          calcolo non riuscito (si può riprovare fino a MAX_TENTATIVI)

Variabili d'ambiente:
  STIMA_PENSIONE_ATTIVA   "1" per accettare pratiche in produzione (sulle anteprime è sempre attivo)
  STIMA_LINK_PAGAMENTO    JSON {"6000": "https://...", "6500": "https://..."}
                          (prezzo pieno in centesimi -> link di pagamento del prodotto GHL)
  STIMA_PENSIONE_TOKEN    segreto che GHL presenta nell'avviso di pagamento (intestazione x-stima-token)
"""
import base64, hashlib, json, os, re, secrets, time
from datetime import date, datetime, timezone

import archivio
from alternative import SPIEGAZIONE_AVVISO, alternativa
import crm

PREZZO_BASE, PREZZO_ESTRATTO = 6000, 500  # centesimi
MAX_TENTATIVI = 2
BLOCCO_SCADUTO = 400  # secondi: oltre il limite della funzione (300 s) il calcolo è sicuramente morto
MAX_B64 = 4_200_000
ISO = re.compile(r"^\d{4}-\d{2}-\d{2}$")
EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
B64 = re.compile(r"[A-Za-z0-9+/=]+")
HOST_OK = re.compile(r"^(praticheflaiano\.it|www\.praticheflaiano\.it|localhost|127\.0\.0\.1|praticheflaiano-sito[a-z0-9-]*\.vercel\.app)$")
_tentativi = {}


# ---------- ambiente e richieste ----------

def in_produzione():
    return os.environ.get("VERCEL_ENV") == "production"


def attivo():
    return not in_produzione() or os.environ.get("STIMA_PENSIONE_ATTIVA") == "1"


def adesso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def origine(headers):
    """Indirizzo del sito da cui arriva la richiesta se è uno dei nostri, altrimenti None."""
    m = re.match(r"^(https?://([^/:]+)(:\d+)?)", headers.get("origin") or headers.get("referer") or "")
    return m.group(1) if m and HOST_OK.match(m.group(2)) else None


def token_ok(headers):
    atteso = os.environ.get("STIMA_PENSIONE_TOKEN")
    return bool(atteso) and secrets.compare_digest(headers.get("x-stima-token") or "", atteso)


def entro_limite(chiave, massimo, finestra=3600):
    """Limite di richieste in memoria (best-effort: vale per la singola istanza della funzione)."""
    ora = time.time()
    n, da = _tentativi.get(chiave, (0, ora))
    if ora - da > finestra:
        n, da = 0, ora
    _tentativi[chiave] = (n + 1, da)
    return n < massimo


def ip(headers):
    return (headers.get("x-forwarded-for") or "sconosciuto").split(",")[0].strip()


def rispondi(h, codice, corpo):
    dati = json.dumps(corpo, ensure_ascii=False).encode()
    h.send_response(codice)
    h.send_header("content-type", "application/json; charset=utf-8")
    h.send_header("cache-control", "no-store")
    h.send_header("content-length", str(len(dati)))
    h.end_headers()
    h.wfile.write(dati)


def corpo_json(h, massimo):
    try:
        n = int(h.headers.get("content-length") or 0)
        dati = json.loads(h.rfile.read(n)) if 0 < n <= massimo else None
    except ValueError:
        dati = None
    return dati if isinstance(dati, dict) else None


# ---------- prezzo ----------

def prezzo(richiedi_estratto):
    """Prezzo pieno in centesimi (eventuali sconti si applicano sul checkout GHL)."""
    return {"totale": PREZZO_BASE + (PREZZO_ESTRATTO if richiedi_estratto else 0), "estratto": bool(richiedi_estratto)}


def link_pagamento(centesimi):
    try:
        link = (json.loads(os.environ.get("STIMA_LINK_PAGAMENTO") or "{}") or {}).get(str(centesimi), "")
    except ValueError:
        link = ""
    return link if isinstance(link, str) and link.startswith("https://") else ""


# ---------- archivio delle pratiche ----------

def _crm(codice, pratica, evento=None):
    """Porta la pratica nel CRM (contatto, opportunità, note, compiti, email). Non blocca mai la pratica.
    Le scritture non riuscite restano nella pratica e la pratica finisce nell'elenco `crm/attesa`."""
    try:
        prima = crm.in_attesa(pratica)
        if crm.sincronizza(codice, pratica, evento):
            salva(codice, pratica)
        dopo = crm.in_attesa(pratica)
        if dopo and not prima:
            archivio.segna("crm/attesa", codice)
        elif prima and not dopo:
            archivio.togli("crm/attesa", codice)
    except Exception as e:
        print("pratiche: CRM non aggiornato", type(e).__name__)


_riprese = {}  # codice -> ultimo tentativo: se GHL è giù ogni tentativo costa fino a 10 secondi di attesa


def riprova_crm(codice, pratica, sempre=False):
    """Ripete le scritture nel CRM rimaste in attesa (se ce ne sono), al massimo ogni 10 minuti per pratica
    quando la chiede il cliente o l'ufficio aprendo la pratica. Restituisce la pratica."""
    if pratica and crm.in_attesa(pratica) and crm.configurato() and (sempre or time.time() - _riprese.get(codice, 0) > 600):
        _riprese[codice] = time.time()
        _crm(codice, pratica)
    return pratica


def riprova_crm_tutte(massimo=50):
    """Per il cron giornaliero: tutte le pratiche con scritture nel CRM in attesa."""
    for codice in archivio.elenco("crm/attesa")[:massimo]:
        pratica = carica(codice)
        if pratica and crm.in_attesa(pratica):
            riprova_crm(codice, pratica, sempre=True)
        else:
            archivio.togli("crm/attesa", codice)


def salute():
    """Stato del collegamento con GHL, senza dati personali (per il controllo di ogni mattina)."""
    return {"quando": adesso(), "attivo": attivo(), "ghl": crm.stato(), "crm_in_attesa": len(archivio.elenco("crm/attesa"))}


def impronta_email(email):
    return hashlib.sha256(str(email or "").strip().lower().encode()).hexdigest()[:40]


def impronta_telefono(telefono):
    """Impronta delle ultime 9 cifre (senza prefisso internazionale), o "" se il numero è troppo corto."""
    cifre = re.sub(r"\D", "", str(telefono or ""))
    return hashlib.sha256(("tel:" + cifre[-9:]).encode()).hexdigest()[:40] if len(cifre) >= 9 else ""


def carica(codice):
    if not archivio.CODICE.match(str(codice or "")):
        return None
    grezzo = archivio.leggi(codice, "pratica.json")
    return json.loads(grezzo) if grezzo else None


def salva(codice, pratica):
    pratica["aggiornata"] = adesso()
    archivio.salva(codice, "pratica.json", json.dumps(pratica, ensure_ascii=False).encode(), "application/json")


def _pdf(b64):
    return bool(b64) and bool(B64.fullmatch(b64)) and base64.b64decode(b64[:16] + "=" * (-len(b64[:16]) % 4)).startswith(b"%PDF")


def _data_vera(s):
    """Data ISO che esiste davvero (il 31 febbraio farebbe fallire il calcolo dopo il pagamento)."""
    try:
        return bool(ISO.match(str(s))) and bool(datetime.strptime(str(s), "%Y-%m-%d"))
    except ValueError:
        return False


def crea(dati, sito):
    """Registra una pratica prima del pagamento. Restituisce (stato HTTP, corpo)."""
    r = dati.get("risposte") if isinstance(dati.get("risposte"), dict) else {}
    if (not _data_vera(r.get("nascita")) or r.get("sesso") not in ("M", "F") or not EMAIL.match(str(r.get("email", "")))
            or not str(r.get("nome", "")).strip() or not str(r.get("cognome", "")).strip()):
        return 400, {"errore": "risposte"}
    if not (r.get("privacy") is True and r.get("condizioni") is True and r.get("salute") is True):
        return 400, {"errore": "consensi"}
    richiedi = r.get("richiediEstratto") is True
    documenti = {k: dati.get(k) or "" for k in ("pdf", "simulazione", "busta")}
    if any(not isinstance(v, str) or (v and not B64.fullmatch(v)) for v in documenti.values()) or sum(len(v) for v in documenti.values()) > MAX_B64:
        return 400, {"errore": "documenti"}
    if (not richiedi and not _pdf(documenti["pdf"])) or (richiedi and documenti["pdf"]):
        return 400, {"errore": "estratto"}
    p = prezzo(richiedi)
    link = link_pagamento(p["totale"])
    if not link and in_produzione():
        return 503, {"errore": "pagamento-non-configurato"}

    codice = secrets.token_urlsafe(15)
    nomi = {"pdf": "estratto.pdf", "simulazione": "simulazione.bin", "busta": "busta.bin"}
    for chiave, b64 in documenti.items():
        if b64:
            archivio.salva(codice, nomi[chiave], base64.b64decode(b64), "application/pdf" if chiave == "pdf" else "application/octet-stream")
    pre = dati.get("prelettura_settimane")
    pratica = {
        "nascita": r["nascita"], "creata": adesso(), "stato": "ricevuta", "tentativi": 0,
        "risposte": {k: v for k, v in r.items() if k not in ("privacy", "salute", "condizioni")},
        "consensi": {"privacy": True, "condizioni": True, "salute": True, "quando": adesso()},
        "documenti": [k for k, v in documenti.items() if v],
        "prelettura_settimane": pre if isinstance(pre, (int, float)) and not isinstance(pre, bool) and 0 < pre < 4000 else None,
        "prezzo": p, "pagamento": None, "sito": sito,
    }
    salva(codice, pratica)
    archivio.segna("email/" + impronta_email(r["email"]), codice)
    archivio.segna("attesa/pratiche", codice)
    _crm(codice, pratica, "ricevuta")
    if impronta_telefono(r.get("telefono")):
        archivio.segna("tel/" + impronta_telefono(r.get("telefono")), codice)
    pagina = f"{sito}/stima-pensione/pratica#c={codice}"
    return 200, {"codice": codice, "stato": pratica["stato"], "totale": p["totale"], "pratica_url": pagina, "next": link or pagina}


def paga(codice, come, riferimento="", importo="", pagante=()):
    """Segna pagata una pratica in attesa. Ripetibile: una pratica già pagata resta com'è
    (l'avviso di pagamento di GHL può arrivare due volte)."""
    pratica = carica(codice)
    if not pratica:
        return None
    if pratica["stato"] == "ricevuta":
        pratica["pagamento"] = {"quando": adesso(), "come": come, "riferimento": str(riferimento or "")[:120], "importo": str(importo or "")[:20]}
        pratica["stato"] = "attesa_estratto" if pratica["prezzo"]["estratto"] and "pdf" not in pratica["documenti"] else "pagata"
        salva(codice, pratica)
        archivio.togli("attesa/pratiche", codice)
        for gruppo in pagante:  # serve a riconoscere un avviso ripetuto anche se il pagante non è il richiedente
            archivio.segna(gruppo, codice)
        _crm(codice, pratica, "pagata")
    return pratica


FINESTRA_ABBINAMENTO = 3 * 3600  # una pratica aspetta il suo pagamento al massimo per questo tempo
PAGAMENTO_APERTO_MAX = 7 * 86400


def _attese_da(gruppo):
    """Pratiche ancora in attesa di pagamento tra quelle di un gruppo: [(creata, codice)]."""
    attese = []
    for codice in archivio.elenco(gruppo):
        pratica = carica(codice)
        if pratica and pratica.get("stato") == "ricevuta":
            attese.append((pratica["creata"], codice))
    return attese


def paga_da_contatto(email="", telefono="", riferimento="", importo=""):
    """Avviso di pagamento arrivato da GHL. Chi paga può non essere chi ha compilato il questionario
    (e GHL può unire l'ordine a un contatto già esistente), quindi l'abbinamento va per gradi:
      1. pratica in attesa con la stessa email, poi con lo stesso telefono (la più recente);
      2. altrimenti, se nelle ultime ore c'è UNA SOLA pratica in attesa, è la sua;
      3. altrimenti il pagamento resta "aperto": lo abbina il cliente dalla pagina della pratica
         indicando l'email o il telefono usati per pagare (vedi `reclama`).
    L'importo incassato (ridotto o azzerato da un coupon) viene solo annotato.
    Restituisce il codice della pratica pagata, oppure None se il pagamento è rimasto aperto."""
    i_email = impronta_email(email) if EMAIL.match(str(email or "")) else ""
    i_tel = impronta_telefono(telefono)
    gruppi = (["email/" + i_email] if i_email else []) + (["tel/" + i_tel] if i_tel else [])
    for gruppo in gruppi:
        attese = _attese_da(gruppo)
        if attese:
            codice = max(attese)[1]
            return codice if paga(codice, "ghl", riferimento, importo, gruppi) else None
    # Avviso ripetuto: questo stesso pagante ha appena pagato una pratica con lo stesso riferimento.
    for gruppo in gruppi:
        for codice in archivio.elenco(gruppo):
            fatto = (carica(codice) or {}).get("pagamento") or {}
            if fatto.get("riferimento", "") == str(riferimento or "")[:120] and _secondi_da(fatto.get("quando")) <= 900:
                return codice
    recenti = [(creata, codice) for creata, codice in _attese_da("attesa/pratiche") if _secondi_da(creata) <= FINESTRA_ABBINAMENTO]
    if len(recenti) == 1:
        codice = recenti[0][1]
        return codice if paga(codice, "ghl-unica-in-attesa", riferimento, importo, gruppi) else None
    for ident, dati in ((i, json.loads(archivio.voce("pagamenti/aperti", i) or b"{}")) for i in archivio.elenco("pagamenti/aperti")):
        if dati.get("email") == i_email and dati.get("tel") == i_tel and dati.get("riferimento", "") == str(riferimento or "")[:120] and _secondi_da(dati.get("quando")) <= 900:
            return None  # avviso ripetuto di un pagamento già registrato come aperto
    aperto = {"quando": adesso(), "email": i_email, "tel": i_tel, "riferimento": str(riferimento or "")[:120], "importo": str(importo or "")[:20]}
    archivio.segna("pagamenti/aperti", secrets.token_urlsafe(15), json.dumps(aperto).encode())
    return None


def _pagamenti_aperti(pratica):
    """Pagamenti non abbinati arrivati dopo la creazione della pratica: [(id, dati)]."""
    aperti = []
    for ident in archivio.elenco("pagamenti/aperti"):
        grezzo = archivio.voce("pagamenti/aperti", ident)
        dati = json.loads(grezzo) if grezzo else None
        if dati and pratica["creata"] <= dati.get("quando", "") and _secondi_da(dati.get("quando")) <= PAGAMENTO_APERTO_MAX:
            aperti.append((ident, dati))
    return aperti


def reclama(codice, contatto):
    """Il cliente indica l'email o il telefono usati per pagare: se corrisponde a un pagamento
    aperto arrivato dopo la sua pratica, la pratica risulta pagata. Restituisce la pratica."""
    pratica = carica(codice)
    if not pratica or pratica["stato"] != "ricevuta":
        return pratica
    testo = str(contatto or "").strip()
    i_email = impronta_email(testo) if EMAIL.match(testo) else ""
    i_tel = "" if i_email else impronta_telefono(testo)
    for ident, dati in sorted(_pagamenti_aperti(pratica), key=lambda x: x[1]["quando"]):
        if (i_email and dati.get("email") == i_email) or (i_tel and dati.get("tel") == i_tel):
            pratica = paga(codice, "ghl-reclamato", dati.get("riferimento"), dati.get("importo"))
            archivio.togli("pagamenti/aperti", ident)
            break
    return pratica


def carica_estratto(codice, b64):
    """L'ufficio aggiunge l'estratto richiesto per conto del cliente: la pratica diventa pronta."""
    pratica = carica(codice)
    if not pratica or pratica["stato"] != "attesa_estratto" or not _pdf(b64) or len(b64) > MAX_B64:
        return None
    archivio.salva(codice, "estratto.pdf", base64.b64decode(b64), "application/pdf")
    pratica["documenti"].append("pdf")
    pratica["stato"] = "pagata"
    salva(codice, pratica)
    _crm(codice, pratica, "estratto")
    return pratica


def rilascia(codice):
    """L'ufficio ha verificato una stima provvisoria: la pratica passa a consegnata e il cliente viene avvisato."""
    pratica = carica(codice)
    if not pratica or pratica["stato"] != "da_rivedere":
        return None
    pratica["stato"] = "consegnata"
    pratica["rilasciata"] = adesso()
    salva(codice, pratica)
    _crm(codice, pratica, "rilasciata")
    return pratica


def riprova(codice):
    """L'ufficio rimette in coda un calcolo fallito (azzera i tentativi)."""
    pratica = carica(codice)
    if not pratica or pratica["stato"] != "fallita":
        return None
    pratica.update(stato="pagata", tentativi=0, errore="")
    salva(codice, pratica)
    return pratica


def rimetti_in_calcolo(codice):
    """L'ufficio fa rifare da capo una stima già consegnata o da rivedere (es. dopo una correzione delle regole).
    La stima precedente resta in "stime_precedenti"; al termine il cliente riceve di nuovo l'email del prospetto."""
    pratica = carica(codice)
    if not pratica or pratica["stato"] not in ("consegnata", "da_rivedere"):
        return None
    vecchia = pratica.get("stima")
    if vecchia:
        pratica.setdefault("stime_precedenti", []).append({"consegnata": pratica.get("consegnata"), "stato": pratica["stato"],
                                                            "versione_parametri": vecchia.get("versione_parametri")})
    pratica.update(stato="pagata", tentativi=0, errore="")
    salva(codice, pratica)
    return pratica


def vista_ufficio(codice, pratica):
    """Tutto quello che serve all'operatore per controllare una pratica (richiede il segreto dell'ufficio)."""
    stima = pratica.get("stima") or {}
    base = ((stima.get("scenari") or [{}])[0].get("esito") or {})
    return {
        "codice": codice, "stato": pratica["stato"], "creata": pratica["creata"], "aggiornata": pratica.get("aggiornata"),
        "risposte": pratica["risposte"], "documenti": pratica["documenti"], "prezzo": pratica["prezzo"],
        "pagamento": pratica.get("pagamento"), "tentativi": pratica.get("tentativi", 0), "errore": pratica.get("errore", ""),
        "prelettura_settimane": pratica.get("prelettura_settimane"), "prospetto": bool(stima),
        "crm": bool((pratica.get("crm") or {}).get("opportunita")),
        "stima": {
            "revisione": stima.get("revisione_consigliata") or [], "controlli": stima.get("controlli") or [], "dubbi": stima.get("dubbi") or [],
            "limiti": stima.get("limiti") or [], "confronto_inps": stima.get("confronto_inps") or [],
            "sintesi": (stima.get("testo") or {}).get("sintesi", ""), "estratto": stima.get("estratto") or {},
            "prima_uscita": base.get("prima_uscita_pensione"), "contributi_ad_oggi": base.get("contributi_ad_oggi", ""),
        } if stima else None,
    }


def _secondi_da(quando):
    try:
        return time.time() - datetime.strptime(quando, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc).timestamp()
    except (TypeError, ValueError):
        return 1e9


def avvia(codice, chiave, sito, elabora):
    """Esegue il calcolo di una pratica pagata. `elabora` è la funzione di api/stima/elabora.py.
    Una sola esecuzione alla volta (file di blocco creato in modo atomico); restituisce la pratica."""
    pratica = carica(codice)
    if not pratica:
        return None
    if pratica["stato"] == "in_elaborazione" and _secondi_da(pratica.get("avviata")) > BLOCCO_SCADUTO:
        pratica.update(stato="fallita", errore="tempo-scaduto")
        salva(codice, pratica)
        archivio.elimina(codice, "blocco.json")
    if pratica["stato"] not in ("pagata", "fallita") or (pratica["stato"] == "fallita" and pratica.get("tentativi", 0) >= MAX_TENTATIVI):
        return pratica
    if not archivio.salva_nuovo(codice, "blocco.json", adesso().encode(), "application/json"):
        pratica["stato"] = "in_elaborazione"
        return pratica
    try:
        pratica.update(stato="in_elaborazione", avviata=adesso(), tentativi=pratica.get("tentativi", 0) + 1, errore="")
        salva(codice, pratica)
        esito, corpo = 500, {}
        try:
            dati = {"risposte": {**pratica["risposte"], "privacy": True, "salute": True, "condizioni": True},
                    "prelettura_settimane": pratica.get("prelettura_settimane")}
            for chiave_doc, nome in (("pdf", "estratto.pdf"), ("simulazione", "simulazione.bin"), ("busta", "busta.bin")):
                if chiave_doc in pratica["documenti"]:
                    dati[chiave_doc] = base64.b64encode(archivio.leggi(codice, nome) or b"").decode()
            esito, corpo = elabora(dati, chiave, sito, codice)
        except Exception as e:  # non si scrive nei log il contenuto dei documenti
            print("pratiche: calcolo non riuscito", type(e).__name__)
            corpo = {"errore": "elaborazione"}
        if esito == 200 and corpo.get("archiviato"):
            stima = {k: v for k, v in corpo.items() if k not in ("pdf_base64", "codice", "recupero_url", "archiviato")}
            pratica.update(stima=stima, stato="da_rivedere" if stima.get("revisione_consigliata") else "consegnata", consegnata=adesso())
        else:
            pratica.update(stato="fallita", errore=str(corpo.get("errore") or f"http-{esito}")[:60])
        salva(codice, pratica)
        _crm(codice, pratica, "esito")
    finally:
        archivio.elimina(codice, "blocco.json")
    return pratica


def vista_cliente(pratica):
    """Quello che il cliente può vedere della propria pratica."""
    v = {"stato": pratica["stato"], "totale": pratica["prezzo"]["totale"], "creata": pratica["creata"],
         "prelettura_settimane": pratica.get("prelettura_settimane"), "nome": pratica["risposte"].get("nome", "")}
    if pratica["stato"] == "ricevuta":
        v["pagamento_url"] = link_pagamento(pratica["prezzo"]["totale"])
        v["prova"] = not in_produzione()
        v["da_abbinare"] = bool(_pagamenti_aperti(pratica))
    if pratica["stato"] == "fallita":
        v["riprovabile"] = pratica.get("tentativi", 0) < MAX_TENTATIVI
    if pratica["stato"] in ("consegnata", "da_rivedere") and pratica.get("stima"):
        v["riepilogo"] = riepilogo_stima(pratica["stima"])
    return v


def riepilogo_stima(stima):
    """La stima in breve, per mostrarla sulla pagina della pratica (stessi dati del prospetto, nessun calcolo)."""
    scenari = stima.get("scenari") or [{}]
    base = scenari[0].get("esito") or {}
    testo = stima.get("testo") or {}
    nome_base = scenari[0].get("nome")
    spiegazioni = {x.get("canale"): x.get("testo") for x in testo.get("spiegazione_canali") or [] if x.get("scenario") == nome_base}
    canali = []
    for c in base.get("canali") or []:
        if not c.get("decorrenza") or "irrilevante" in str(c.get("stato")):
            continue   # si mostrano solo le strade percorribili e utili (le altre sono nel prospetto)
        imp = c.get("importo") or {}
        canali.append({"canale": c.get("canale"), "stato": c.get("stato"), "maturazione": c.get("data_maturazione"), "decorrenza": c.get("decorrenza"),
                       "eta": c.get("eta_alla_decorrenza"), "lordo": imp.get("lordo_mensile_13"), "netto": imp.get("netto_mensile_13_stima"),
                       "indennita": imp.get("indennita_mensile_lorda_12"), "affidabilita": imp.get("affidabilita"), "spiegazione": spiegazioni.get(c.get("canale"), "")})
    alternative = []
    for sc in scenari[1:]:
        a = alternativa(sc, base, stima.get("data_calcolo"))
        note = " ".join(x for x in (a["confronto"], " ".join(sc.get("note") or []) or sc.get("motivo") or "") if x)
        alternative.append({"nome": sc.get("nome"), "canale": a["canale"], "decorrenza": a["decorrenza"], "netto": a["netto"], "note": note,
                            "avviso": a["avviso"]})
    prima = base.get("prima_uscita_pensione") or {}
    ape = next((c for c in canali if str(c["canale"]).startswith("APE")), None)
    ponte = {"decorrenza": ape["decorrenza"], "indennita": ape["indennita"]} if ape and (not prima or ape["decorrenza"] < prima.get("decorrenza", "9999")) else None
    return {"ponte": ponte, "stimati": (stima.get("estratto") or {}).get("contributi_stimati"), "prima_uscita": base.get("prima_uscita_pensione"), "contributi": base.get("contributi_ad_oggi"), "sistema": base.get("sistema_calcolo"),
            "sintesi": testo.get("sintesi", ""), "consigliata": testo.get("uscita_consigliata") or {}, "canali": canali, "alternative": alternative,
            "avviso_alternative": SPIEGAZIONE_AVVISO if any(a["avviso"] for a in alternative) else "",
            "decisioni": testo.get("decisioni") or [], "revisione": stima.get("revisione_consigliata") or [], "data_calcolo": stima.get("data_calcolo")}
