---
title: "Procedura: acquisti online (SIISL pagato dal sito e pulsanti con il prezzo negli articoli)"
type: procedura
tags: [siisl, acquisti, ghl, servizio-a-pagamento, conversione]
created: 2026-12-22
updated: 2026-12-22
---

# Acquisti online

Ok di Antonio del 22/12/2026: SIISL acquistabile dal sito e due pulsanti negli articoli, "Fatelo voi" (con il prezzo) e
"Ho una domanda" (WhatsApp). **Spento fino all'11/01/2027** (ufficio chiuso dal 24/12 al 10/01).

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
| Pulsanti negli articoli | `compra` in `sito/src/data/servizio-collegato.mjs` (NASpI, stima pensione, dimissioni, successioni) |

- GHL: link di pagamento "SIISL fatto da noi, online" (prodotto "SIISL", 25 €, telefono obbligatorio, condizioni accettate
  pagando, ritorno a `/siisl/pagato`). Se cambia il prezzo: /prezzi, prodotto GHL, `SiislOnline.astro`, `servizio-collegato.mjs`.
- La build si ferma se il prezzo di un pulsante non è nella riga giusta di `sito/src/pages/prezzi.astro`.
- Tessera: il prezzo ridotto non è a scelta del cliente; scrive su WhatsApp e l'ufficio manda il link dopo il controllo.
- Mai chiedere SPID, password o codici: con SPID o CIE li digita la persona a distanza, guidata; senza, mandato al patronato (`/mandato`).
- Articoli ISEE e bonus: nessun pulsante di acquisto (l'ISEE si fa solo in ufficio).

## Misura (senza cookie, pagine virtuali Vercel)
`/_ordine/<servizio><pagina>` = clic su "Fatelo voi"; `/_ordine/siisl-paga<pagina>` = clic su "Paga";
`/_ordine/siisl-pagato<prima pagina della visita>` = tornato dal pagamento. Il numero vero degli incassi è quello di GHL.
