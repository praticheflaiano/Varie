---
title: "Procedura: acquisti online (SIISL pagato dal sito e pulsanti con il prezzo negli articoli)"
type: procedura
tags: [siisl, acquisti, ghl, servizio-a-pagamento, conversione]
created: 2026-12-22
updated: 2026-12-28
---

# Acquisti online

Ok di Antonio del 22/12/2026: SIISL acquistabile dal sito e due pulsanti negli articoli, "Fatelo voi" (con il prezzo) e
"Ho una domanda" (WhatsApp). **Accesi il 28/12/2026** su richiesta di Antonio, prima della prova di pagamento (ancora da fare). Durante la chiusura
`sito/src/components/ui/ChiusuraAcquisti.astro` avvisa vicino ai pulsanti; se cambia la chiusura, aggiorna i due testi che la usano.

## Accendere
1. Prova con un pagamento vero (lo fa Antonio) e controllo che in GHL arrivino ordine, contatto e ricevuta.
2. Ok di Antonio sulle condizioni in `sito/src/components/ui/SiislOnline.astro` (soprattutto il rimborso).
3. Variabile `PUBLIC_ACQUISTI_ONLINE=1` nel progetto Vercel `info-praticheflaiano`, poi deploy (skill `pubblica-sito`).
Per spegnere: togliere la variabile e rifare il deploy.

## Come funziona
| Cosa | Dove |
|---|---|
| Interruttore e link di pagamento | `ACQUISTI_ONLINE_ATTIVI`, `PAGA_SIISL` in `sito/src/consts.ts` |
| Sezione "Fallo fare a noi, da casa" | `sito/src/components/ui/SiislOnline.astro`, in `/siisl#online` |
| Pagina dopo il pagamento (noindex) | `sito/src/pages/siisl/pagato.astro` |
| Assegno Unico online: quattro domande, poi WhatsApp | `sito/src/components/tools/RichiestaAssegnoUnico.astro`, in `/assegno-unico#online` |
| Pulsanti negli articoli | `compra` in `sito/src/data/servizio-collegato.mjs` (NASpI, stima pensione, dimissioni, successioni, Assegno Unico) |

- GHL: link di pagamento "SIISL fatto da noi, online" (prodotto "SIISL", 25 €, telefono obbligatorio, condizioni accettate
  pagando, ritorno a `/siisl/pagato`). Se cambia il prezzo: /prezzi, prodotto GHL, `SiislOnline.astro`, `servizio-collegato.mjs`.
- Assegno Unico (28/12/2026, ok di Antonio; stesso interruttore): 19 €, 15 € con la tessera. **Si paga dopo il controllo dei documenti**: nel sito
  non c'è nessun link di pagamento. Passi dell'ufficio: 1) arriva il messaggio WhatsApp con le quattro risposte; 2) documenti e codici fiscali in chat;
  3) controllo dei documenti e della tessera; 4) richiesta di pagamento da GHL (Text2Pay, 19 o 15 €); 5) invio insieme, con lo SPID o la CIE del cittadino: i codici li scrive lui, l'operatore guida a distanza; ricevuta.
  Chi prende già l'assegno e ha solo l'ISEE scaduto non deve pagare: la pagina lo manda a `/prenota-isee`. ISEE mai a distanza.
  Contributo: Antonio ha confermato il 29/12/2026 che si può chiedere se la domanda si fa **con lo SPID del cittadino**. Quindi mai mandato di patronato per la domanda a pagamento; chi non ha SPID né CIE scrive e l'ufficio decide come fare, senza link di pagamento.
- La build si ferma se il prezzo di un pulsante non è nella riga giusta di `sito/src/pages/prezzi.astro`.
- Tessera: il prezzo ridotto non è a scelta del cliente; scrive su WhatsApp e l'ufficio manda il link dopo il controllo.
- Mai chiedere SPID, password o codici: con SPID o CIE li digita la persona a distanza, guidata; senza, mandato al patronato (`/mandato`).
- Articoli ISEE e bonus: nessun pulsante di acquisto (l'ISEE si fa solo in ufficio).

## Misura (senza cookie, pagine virtuali Vercel)
`/_ordine/<servizio><pagina>` = clic su "Fatelo voi"; `/_ordine/assegno-unico-invia<pagina>` = richiesta di Assegno Unico inviata a WhatsApp; `/_ordine/siisl-paga<pagina>` = clic su "Paga";
`/_ordine/siisl-pagato<prima pagina della visita>` = tornato dal pagamento. Il numero vero degli incassi è quello di GHL.
