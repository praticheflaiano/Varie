---
title: "Lesson: il token GHL (Private Integration) smette di funzionare e il sito perde note ed email"
type: lesson
tags: [ghl, crm, documenti-online, stima-pensione]
created: 2026-12-19
related: [[procedure/09-documenti-online]], [[procedure/06-stima-pensione]]
severity: alto
---

# Token GHL rifiutato (19/12/2026)

## Cosa è successo
Il token Private Integration usato da Claude per GHL rispondeva 401. Lo stesso può succedere a `GHL_API_TOKEN` sul
progetto Vercel `praticheflaiano-sito`: allora contatti, note, compiti ed email della stima pensione e dei documenti
online non arrivano più, senza errori visibili (le scritture nel CRM sono "best effort"). Antonio: "ogni tanto scade,
il sito salta, le automazioni non vengono fatte".

## Perché
Per la documentazione GHL i token Private Integration non scadono da soli: smettono di funzionare quando vengono
ruotati o l'integrazione viene cancellata; GHL consiglia di ruotarli ogni 90 giorni ("Rotate and expire later" tiene
validi vecchio e nuovo per 7 giorni). Se il nuovo valore non viene messo anche su Vercel, il sito resta senza CRM.

## Cosa si fa ora
- Documenti online: ogni scrittura nel CRM che non riesce resta nell'ordine (`o["crm"]["pendenti"]`) e viene ripetuta
  a ogni apertura della pagina dell'ordine e dal cron giornaliero (`riprova_crm` in `sito/api/_documenti/ordini.py`).
  L'email di consegna parte una volta sola (`email_preparata` / `email_inviata`).
- Stima pensione (stesso metodo, 19/12/2026): scritture non riuscite in `pratica["crm"]["pendenti"]`, ripetute al
  passaggio successivo, all'apertura della pratica e dal cron giornaliero di `GET /api/stima/pratica`, che dice anche
  `ghl` e `crm_in_attesa` (`sito/api/_pensione/crm.py`, `sito/api/_pensione/pratiche.py`).
- `GET https://praticheflaiano-sito.vercel.app/api/documenti/ordine` dice lo stato senza dati dei clienti: `ghl`
  (ok / rifiutato / irraggiungibile / manca), `openapi`, ordini da verificare o fermi, scritture CRM in attesa.
  Lo legge ogni mattina un'attività programmata di Claude, che avvisa Antonio solo se qualcosa non va.
- Il pagamento arriva al sito da un'automazione GHL con un'intestazione segreta che decidiamo noi e che non scade:
  il token Private Integration non serve per incassare.
- Quando si ruota il token in GHL: usare "Rotate and expire later" e mettere subito il nuovo valore in `GHL_API_TOKEN`
  (lo fa Antonio, Claude non tocca i token), poi Redeploy di `praticheflaiano-sito`.

## Strade scartate
- Il connettore GHL di Claude come tramite fisso: lo usa solo Claude dentro una sessione, le funzioni del sito no.
- "Webhook in entrata" delle automazioni GHL al posto del token: va collegato a mano nell'editor (una richiesta di
  prova mappata sul trigger) e l'API delle automazioni non lo permette (19/12/2026); resta un'opzione se Antonio lo
  collega una volta.
