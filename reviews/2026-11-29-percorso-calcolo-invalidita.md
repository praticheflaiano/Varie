# Report: percorso a passi del calcolo della percentuale di invalidità

- **Ramo:** `claude/percorso-invalidita-2026-11-29` → PR verso `nuova-grafica-info`. Pagina: `/calcolo-percentuale-invalidita` (indirizzo, titolo, h1, guida e tabella completa invariati).
- **Progetto e piano:** `docs/superpowers/specs/2026-11-29-calcolo-invalidita-percorso-design.md`, `docs/superpowers/plans/2026-11-29-calcolo-invalidita-percorso.md`.
- **Date:** lavoro del 29/11/2026, revisioni e correzioni del 30/11/2026.

## Cosa cambia
- **Il calcolo ha 4 passi:**
  1. per chi è: età, e se vivi a Roma o in provincia;
  2. le malattie: chat, ricerca o parti del corpo; ogni aggiunta ha un avviso e un contatore;
  3. la gravità: domande su udito, vista, diabete e fasce del DM 94/2025 a Roma;
  4. il risultato: stima, scala delle soglie, schede per la tua situazione e riepilogo per WhatsApp.
- **I file:**
  - `sito/src/data/invalidita-stati.ts`: fatti con fonte (cecità, sordità, minori, over 67, DM 94, legge 104, riforma);
  - `sito/src/lib/invalidita-percorso.ts`: la logica;
  - `sito/src/components/tools/InvaliditaPercorso.svelte`: l'interfaccia.
- **Cosa è stato tolto:** il vecchio modulo, il suo script e `InvaliditaSpiegazione.astro`.

## Prove (30/11/2026, sull'ultimo commit)
- `npm run build`: verde, con `controllaStati()` e `controllaPercorso()` all'import.
- `npm run axe -- /calcolo-percentuale-invalidita`: OK a 390 e 1366 px (wcag2a, 2aa, 21aa, 22aa, best-practice).
- `npm run larghezza`: nessuno scorrimento orizzontale a 1920 px.
- **Playwright**, 3 giri a 390 e 1366 px, axe con wcag22aa a ogni passo: 0 violazioni e nessun errore JavaScript. Percorsi:
  - A: adulto di Roma con infarto, diabete di tipo 2 e protesi;
  - B: minore sordo e cieco da un occhio;
  - C: over 67 con tumore al seno;
  - D: adulto fuori Roma, la stessa voce aggiunta da "Sfoglia" e dalla ricerca, senza doppioni;
  - E: chat in errore 502, con messaggio chiaro e "Sfoglia" che funziona ancora;
  - X: testo di 600 caratteri con emoji e HTML, tagliato a 600 e mai interpretato come HTML.
  - La chat ha usato la funzione di produzione.
- **Banner dei cookie:** alla prima visita l'avviso "Aggiunta/Tolta" e la barra restano sopra il banner, e anche dopo "Rifiuta".
- **Prova della logica** (bundle esbuild fuori dal repo):
  - la cecità civile esce dal conto;
  - avvertenza per lo stesso apparato;
  - voci fino al 10% a larghezza 0;
  - minore sordo con 60 dB;
  - WhatsApp senza dati personali e senza percentuale per minori e over 67.

## Revisioni
- **Revisione del codice di tutto il ramo:** "pronto con correzioni", con 4 punti importanti, tutti corretti:
  1. la percentuale della vista accanto allo stato di cecità: ora la cecità civile si valuta a parte, come dice la L. 118/1971 art. 2;
  2. l'avvertenza sulle malattie dello stesso apparato, che era sparita;
  3. due indirizzi Normattiva con il mese sbagliato;
  4. axe con le regole WCAG 2.2.
  - Corretti anche quasi tutti i punti minori: testi della pagina, tasti spenti mentre la chat risponde, fuoco al passo 3, `noscript`, WhatsApp e altri. Quelli lasciati per dopo sono in fondo.
- **Revisione indipendente dei fatti:** `reviews/2026-11-30-fatti-percorso-calcolo-invalidita.md`. Ha trovato 3 errori e 15 testi da rendere più precisi, tutti corretti.
- **Ri-revisione delle correzioni:** tutti i punti risolti, nessun problema nuovo.

## Decisioni prese durante il lavoro
- **Cecità civile:** la voce della vista che porta alla cecità non entra nella percentuale. Le altre malattie restano nel conto, e la scala avvisa che per la cecità valgono le prestazioni della sua scheda.
- **Domande del DM 94** (diabete, autismo, sclerosi multipla): solo per gli adulti di Roma. Sotto la domanda su Roma c'è una frase per chi vive in un'altra provincia dove la riforma è già partita.
- **Guida:** è cambiata una sola frase, quella sull'udito "non nel calcolatore", che era diventata falsa.
- **Fonti:** una per atto. Fanno eccezione il D.Lgs. 509/1988 (atto intero più l'art. 5) e il msg INPS 1750 (notizia più PDF).

## Punti aperti
- **Regolamento dell'art. 12, c. 1, del D.Lgs. 62/2024:** il termine per adottarlo era il 30/11/2026, ma il 30/11 non risultava uscito. Quando esce, il DM 94 non vale più e vanno rifatte le schede DM 94 e le domande del passo 3. Il controllo è già programmato per il 2/12/2026 (`docs/aggiornamenti-programmati.md`).
- **Associazioni nominate nella scheda over 70** (ANMIC, ENS, UIC, ANFFAS): sono lì perché le cita il msg INPS 1750. Decide Antonio se tenerle.
- **Errore axe "target-size":** in un test fatto a mano è comparso una volta, con la pagina scrollata in modo che la barra fissa copra in parte una card di "Parti del corpo". Non compare nei controlli né nei percorsi; da tenere d'occhio.
- **Ritocchi lasciati per dopo:**
  - un esempio della chat finito in errore sparisce invece di restare da riprovare;
  - il testo "Aggiunta" nelle righe di ricerca non dice "tocca per togliere";
  - nessuna animazione quando sale il pulsante WhatsApp.
