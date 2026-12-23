---
paths:
  - "sito/src/naspi/**"
  - "sito/src/pages/naspi/**"
  - "sito/src/pages/{naspi,calcolo-naspi,anticipo-naspi,siisl}.astro"
  - "sito/src/fragments/naspi.html"
  - "sito/src/layouts/NaspiGuideLayout.astro"
  - "sito/src/components/blog/PortaleNaspi.astro"
  - "content/naspi-disoccupazione/*.md"
---
# NASpI e disoccupazione

Si carica quando lavori su: strumenti React di `sito/src/naspi/`, guide `/naspi/*`, pagine `/naspi`, `/calcolo-naspi`, `/anticipo-naspi`, `/siisl`, articoli di `content/naspi-disoccupazione/`.

## Decisioni di Antonio
- 25/11/2026: guide, calcolatori e strumenti NASpI vivono su praticheflaiano.it; il vecchio portale domandedisoccupazione.it rimanda qui pagina per pagina. Le altre guide arrivano una alla volta, solo dopo la verifica sulle fonti ufficiali.
- 28/11/2026: NASpI e anticipo NASpI gratis (come in `sito/src/pages/prezzi.astro`); promessa "carichiamo subito la domanda appena riceviamo i documenti"; senza SPID (la presenta il patronato); anche online da tutta Italia.
- 18/12/2026: le pagine NASpI servono a portare visite e a far presentare la **domanda NASpI** e l'**anticipo NASpI** (e il ricorso). Non offrire controlli di pagamenti o di NASpI già in corso, né date di pagamento: l'ufficio non le può vedere e non ci guadagna (in `/naspi/pagamento` la sezione servizio propone solo domanda, anticipo e ricorso).
- Niente conti alla rovescia finti e niente "importo pieno entro 8 giorni": cambia solo il giorno da cui parte la NASpI. Il confronto "da solo / con noi" non nomina concorrenti.

## Codice
- React solo in `sito/src/naspi/` (unico punto del sito), sempre dentro un contenitore `class="nz"` (colori e raggi in fondo a `global.css`).
- Anticipo NASpI (23/12/2026, ok di Antonio): modulo GHL dedicato `EYbHdr9ktQI562e3nWrV` in `/anticipo-naspi#richiesta-anticipo`, con il campo per la partita IVA. Avvia la stessa automazione GHL della NASpI ("Domende naspi crea opportunità"): un modulo nuovo va prima aggiunto lì, altrimenti le richieste non avvisano nessuno.
- `/calcolo-naspi` e `/anticipo-naspi` usano `ToolGuideLayout`: lo strumento va nello slot `tool` dentro `<div class="nz">` (il layout non lo mette) e non ha un suo h1.
- Guide `/naspi/*`: `NaspiGuideLayout.astro` (slot `intro`, `tool` già dentro `.nz`, testo). Esempio da copiare: `sito/src/pages/naspi/ricorso.astro`.
- Regole di calcolo nei commenti di `sito/src/naspi/calculations.ts` (verificate il 26/11/2026: riduzione del 3% dal 151° giorno, dal 211° con 55 anni alla domanda, circ. INPS 2/2022). Importi nei campi: `type="text" inputMode="decimal"` letti con `parseItNumber`.
- `sito/src/naspi/constants.ts`: ogni gennaio importi dalla circolare INPS sugli importi massimi e `LAST_UPDATED` aggiornato (riga in `docs/aggiornamenti-programmati.md`).
- `/naspi`: in cima `ScadenzeNaspi`, inserito al segnaposto `<!--STRUMENTO-->` di `sito/src/fragments/naspi.html`; elenco documenti da spuntare; barra su telefono con la prop `mobileBar`. La FAQPage è scritta a mano nella stringa `ld` di `naspi.astro`: cambiala insieme alle FAQ del frammento.
- Lettura dei documenti del calcolatore: `/api/naspi/analyze-document` è un rewrite verso la funzione del portale, in `vault/riferimenti/vercel-produzione/vercel.json` (produzione) e in `sito/vercel.json` (solo anteprime).
- `sito/src/naspi/geminiService.ts` ha un nome vecchio: chiama `/api/analyze-document`, non Gemini.

## Guide nuove o trasferite dal portale
- Il portale (repo `domande-disoccupazione-web`) si legge soltanto: i suoi testi vecchi sono una traccia, non una fonte (la guida al ricorso aveva errori). Verifica ogni dato.
- Ogni guida: copertina, "Roma" 2-3 volte e una zona servita, "Roma" nella description, Prenota dopo "In breve", fonti ufficiali con link (`{ t, url }`), calcolatori solo come pulsante `cta-tool`, sezione servizio "Come ti aiuta il Centro Pratiche Flaiano a Roma" (le 7 guide online dicono ancora "Come ti aiutiamo": si allineano quando si toccano).
- Copertina di una guida `.astro`: file `.md` temporaneo con `slug`, `title`, `category: naspi-disoccupazione`, `type: guida` → `python3 sito/scripts/genera-og-card.py <file.md>`, poi cancella il `.md`.
- Guida trasferita: cambia il suo indirizzo in `sito/src/components/blog/PortaleNaspi.astro` e, nel repo del portale, aggiungi il rimando 308 nel suo `vercel.json` e togli la pagina dalla sua sitemap. I rimandi di praticheflaiano.it stanno in `vault/riferimenti/vercel-produzione/vercel.json` e valgono solo dopo un deploy con i due file (skill `pubblica-sito`).
- `/naspi/dis-coll` (8/12/2026) sostituisce `/dis-coll` del portale, che aveva errori (durata "metà dei mesi" invece dei mesi accreditati, amministratori "compresi", limite autonomo 4.800 €): rimando 308 nel `vercel.json` del portale. DIS-COLL e disoccupazione agricola: domanda gratis (Antonio, 8/12/2026, riga in /prezzi); servizio a distanza non deciso: solo in ufficio finché Antonio non decide.
- Norme di partenza: D.Lgs. 22/2015, D.Lgs. 150/2015, circ. INPS 94/2015, L. 207/2024; per il dopo-NASpI la pagina `/siisl`. Ogni dato va comunque verificato sulla fonte.
