"""
SMS veri con Openapi (sms.openapi.com) per le campagne delle scadenze, chiamati dai workflow di GHL.
Richiesta di Antonio del 24/12/2026: preparare tutto e accendere solo quando lo dice lui.

Un messaggio parte solo se: SMS_STATO lo permette, la campagna è approvata, il contatto ha l'etichetta del
consenso, non ha chiesto di non ricevere messaggi, ha un cellulare italiano, è un orario ammesso, non ha già
ricevuto la stessa campagna e non è stato superato il massimo del giorno. Numero e consenso si leggono dal CRM: chi chiama passa
solo l'id del contatto, quindi non si può scrivere a un numero qualsiasi.

Variabili d'ambiente:
  SMS_STATO             vuota = spento; "prova" = solo i numeri di SMS_NUMERI_PROVA; "attivo" = campagne vere
  SMS_CHIAVE            segreto condiviso con il workflow GHL (intestazione x-sms-chiave)
  OPENAPI_SMS_TOKEN     token Openapi con i soli permessi SMS
  SMS_MITTENTE          nome registrato in Openapi (3-11 caratteri)
  SMS_NUMERI_PROVA      cellulari per le prove, separati da virgola
  SMS_MASSIMO_GIORNO    massimo di SMS al giorno (predefinito 200)
  OPENAPI_SMS_BASE      solo per i test
"""
import datetime, json, os, re, sys, urllib.error, urllib.request
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_pensione"))
import archivio, crm  # noqa: E402

ETICHETTA_CONSENSO = "consenso sms"
ETICHETTA_STOP = "stop sms"
ORARIO = (9, 19)   # dalle 9:00 alle 18:59, lunedì-venerdì
STOP = " Per non ricevere SMS: 06 97845429"
# BOZZE: `approvata` diventa True solo dopo l'ok di Antonio sul testo.
CAMPAGNE = {
    "isee-2027": {"approvata": False, "testo": "CAF Flaiano, Roma: e' il momento di rinnovare l'ISEE 2027. Prenota: praticheflaiano.it/prenota-isee" + STOP},
    "730-2027": {"approvata": False, "testo": "CAF Flaiano, Roma: puoi prenotare il tuo 730/2027. Info e posti: praticheflaiano.it/730" + STOP},
    "red-2027": {"approvata": False, "testo": "CAF Flaiano, Roma: controlla se devi inviare il modello RED. Info: praticheflaiano.it/red-invciv" + STOP},
    # Da non approvare prima che l'INPS apra le domande.
    "caregiver": {"approvata": False, "testo": "CAF Flaiano, Roma: contributo caregiver, controlla i requisiti: praticheflaiano.it/caregiver" + STOP},
}
_GSM = set("@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà")
CONTATTO = re.compile(r"^[A-Za-z0-9]{16,40}$")


def adesso():
    return datetime.datetime.now(ZoneInfo("Europe/Rome"))


def stato():
    s = os.environ.get("SMS_STATO", "").strip().lower()
    return s if s in ("prova", "attivo") else "spento"


def configurato():
    return bool(os.environ.get("OPENAPI_SMS_TOKEN") and os.environ.get("SMS_MITTENTE")
                and crm.configurato() and archivio.configurato())


def un_solo_sms(testo):
    """True se il testo sta in un SMS solo (alfabeto GSM, 160 caratteri): due parti costano il doppio."""
    return len(testo) <= 160 and set(testo) <= _GSM


def cellulare(numero):
    """Cellulare italiano in formato +39..., oppure stringa vuota."""
    c = re.sub(r"\D", "", str(numero or ""))
    if c.startswith("0039"):
        c = c[4:]
    elif c.startswith("39") and len(c) >= 11:
        c = c[2:]
    return "+39" + c if re.fullmatch(r"3\d{8,9}", c) else ""


def _numeri_prova():
    return {cellulare(n) for n in os.environ.get("SMS_NUMERI_PROVA", "").split(",")} - {""}


def _rifiuta_messaggi(contatto):
    canale = (contatto.get("dndSettings") or {}).get("SMS") or {}
    return bool(contatto.get("dnd")) or str(canale.get("status", "")).lower() in ("active", "permanent")


def _openapi(numero, testo):
    base = os.environ.get("OPENAPI_SMS_BASE", "https://sms.openapi.com").rstrip("/")
    corpo = {"sender": os.environ["SMS_MITTENTE"], "recipient": numero, "message": testo,
             "options": {"failOnMultipleMessages": True}}
    richiesta = urllib.request.Request(
        base + "/IT-messages", data=json.dumps(corpo).encode(), method="POST",
        headers={"authorization": "Bearer " + os.environ["OPENAPI_SMS_TOKEN"], "content-type": "application/json",
                 "accept": "application/json", "user-agent": "praticheflaiano-sms/1.0 (+https://praticheflaiano.it)"})
    with urllib.request.urlopen(richiesta, timeout=20) as r:
        return json.loads(r.read() or b"{}")


def _massimo():
    try:
        return int(os.environ.get("SMS_MASSIMO_GIORNO") or 200)
    except ValueError:
        return 200


def invia(ident, campagna):
    """Esito: inviato, oppure il motivo per cui il messaggio non è partito."""
    modo = stato()
    if modo == "spento":
        return "spento"
    if not configurato():
        return "non_configurato"
    c = CAMPAGNE.get(campagna)
    if not c or not CONTATTO.match(str(ident or "")):
        return "richiesta_non_valida"
    if modo == "attivo" and not c["approvata"]:
        return "campagna_non_approvata"
    if not un_solo_sms(c["testo"]):
        return "testo_troppo_lungo"
    contatto = crm._api("GET", f"/contacts/{ident}").get("contact") or {}
    if contatto.get("locationId") not in (None, crm.LOCATION):
        return "richiesta_non_valida"
    numero = cellulare(contatto.get("phone"))
    if not numero:
        return "senza_cellulare"
    etichette = {str(t).strip().lower() for t in contatto.get("tags") or []}
    if _rifiuta_messaggi(contatto) or ETICHETTA_STOP in etichette:
        return "non_vuole_messaggi"
    if modo == "prova":
        if numero not in _numeri_prova():
            return "non_e_un_numero_di_prova"
    else:
        if ETICHETTA_CONSENSO not in etichette:
            return "senza_consenso"
        ora = adesso()
        if ora.weekday() > 4 or not ORARIO[0] <= ora.hour < ORARIO[1]:
            return "fuori_orario"
    giorno = "sms/giorno-" + adesso().date().isoformat()
    if len(archivio.elenco(giorno)) >= _massimo():
        return "massimo_del_giorno"
    gruppo = "sms/" + ("prova-" if modo == "prova" else "") + campagna
    if modo == "attivo" and not archivio.segna_nuovo(gruppo, ident):
        return "gia_inviato"
    try:
        risposta = _openapi(numero, c["testo"])
    except urllib.error.HTTPError as e:
        # Rifiuto certo (4xx): nulla è partito, si può riprovare. Con 5xx o rete non si sa: il blocco resta.
        if 400 <= e.code < 500 and modo == "attivo":
            archivio.togli(gruppo, ident)
        print("sms: Openapi ha risposto HTTP", e.code)
        return "rifiutato_da_openapi" if e.code < 500 else "esito_incerto"
    except Exception as e:
        print("sms: errore", type(e).__name__)
        return "esito_incerto"
    archivio.segna(giorno, ident)
    dati = risposta.get("data") or {}
    dati = dati[0] if isinstance(dati, list) and dati else dati
    riferimento = dati.get("id", "") if isinstance(dati, dict) else ""
    crm._prova("nota sms", lambda: crm._api("POST", f"/contacts/{ident}/notes", {
        "body": f"SMS {'di prova ' if modo == 'prova' else ''}accettato da Openapi, campagna {campagna}. Testo: {c['testo']} (rif. {riferimento})"}))
    return "inviato"
