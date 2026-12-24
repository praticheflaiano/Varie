# SMS delle scadenze con Openapi e GHL

Richiesta di Antonio (24/12/2026): SMS per le campagne delle scadenze (ISEE, 730, RED, contributo caregiver quando si potrà
chiedere), a gruppi (per esempio 20 alla volta). **Preparato e spento: si accende solo quando lo dice Antonio.**

## Come funziona
Etichetta della campagna sul contatto in GHL → workflow con l'azione Drip (20 contatti ogni 30 minuti) → webhook a
`/api/sms/invia` (progetto Vercel `praticheflaiano-sito`) → Openapi `POST /IT-messages` → nota sul contatto.
Codice e regole: `sito/api/_sms/sms.py`; prove: `python3 -m pytest sito/api/_sms/test_sms.py`.

Il canale "SMS" di GHL non si tocca: invia WhatsApp non ufficiale.

## Protezioni
- Etichetta `consenso sms` obbligatoria per le campagne vere: gli SMS promozionali chiedono il consenso preventivo (art. 130,
  commi 1 e 2, Codice privacy) e la pagina privacy del sito indica il consenso per le comunicazioni sulle scadenze.
  Al 24/12/2026 in GHL non c'è né un'etichetta né un campo che registri questo consenso: va raccolto.
- Mai a chi ha `stop sms` o i messaggi bloccati in GHL (DND); una volta sola per campagna e contatto; dal lunedì al venerdì, 9-19;
  massimo al giorno (`SMS_MASSIMO_GIORNO`, predefinito 200); un solo SMS per testo.
- I testi in `CAMPAGNE` sono bozze: `approvata: True` solo dopo l'ok di Antonio. `caregiver` solo quando l'INPS apre le domande.
- Chi arriva fuori orario non riceve nulla e non viene ripreso da solo: nel workflow va messa la finestra oraria prima di accendere.

## Per accendere
1. Antonio, console Openapi: registra il mittente e crea un token con i soli permessi SMS.
2. Antonio, Vercel `praticheflaiano-sito`: `OPENAPI_SMS_TOKEN`, `SMS_MITTENTE`, `SMS_CHIAVE`, `SMS_NUMERI_PROVA`, `SMS_STATO=prova`; poi deploy.
3. Antonio incolla la stessa chiave nell'intestazione `x-sms-chiave` del webhook nel workflow GHL (ora c'è un segnaposto).
4. Prova sul suo cellulare; controllo dello stato: `GET /api/sms/invia` (nessun segreto).
5. Ok ai testi, `SMS_STATO=attivo`, workflow pubblicato, etichetta della campagna solo a chi ha dato il consenso.

## Non ancora verificato
Invio vero, forma del webhook GHL (prevista: `customData`), ricevuta di consegna di Openapi (non ancora collegata).
