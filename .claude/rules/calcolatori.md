---
paths:
  - "sito/src/pages/calcolo-*.astro"
  - "sito/src/pages/{anticipo-naspi,assegno-vedovanza,quale-isee,calcolatori}.astro"
  - "sito/src/lib/*.ts"
  - "sito/src/data/{calcolatori.ts,bonus.json,invalidita-dm-1992.json,invalidita-guida-dati.ts,invalidita-stati.ts}"
  - "sito/src/scripts/bonus-engine.js"
  - "sito/src/components/tools/**"
  - "sito/src/components/ui/SuccessioniCalc.astro"
  - "sito/src/layouts/ToolGuideLayout.astro"
  - "sito/src/styles/calcolatori-larghi.css"
  - "sito/src/naspi/calculations.ts"
  - "sito/public/data/*.json"
---
# Calcolatori

Si carica quando lavori su: pagine `/calcolo-*`, `/assegno-vedovanza`, `/quale-isee`, `/calcolatori`, logica in `sito/src/lib/*.ts`, `ToolGuideLayout.astro`, dati dei calcolatori.

- Regola di Antonio (26/11/2026): le pagine con un calcolatore sono impaginate come articoli con `sito/src/layouts/ToolGuideLayout.astro` (slot `intro` = "In breve", `tool` = calcolatore, testo nello slot predefinito, poi `after` e `head`; props in testa al file). Esempi: `/calcolo-tfr-colf-badanti`, `/calcolo-costo-colf-badante`.
- I 6 calcolatori con impaginazione propria (`/calcolo-assegno-unico`, `/calcolo-bollo-auto`, `/calcolo-congedo-parentale`, `/calcolo-imposte-successione`, `/calcolo-maternita-congedi`, `/assegno-vedovanza`) usano `.cl` di `sito/src/styles/calcolatori-larghi.css`, `PageAside` e `AltriCalcolatori` messi a mano.
- Calcolatore nuovo, in questo ordine:
  1. voce in `sito/src/data/calcolatori.ts` (elenco unico per `/calcolatori`, home e `AltriCalcolatori`);
  2. `<AltriCalcolatori current="/url" />` nella pagina, se non usa `ToolGuideLayout` (che lo mette già);
  3. voce in `sito/src/data/ricerca-sinonimi.ts`, prima della voce generica /calcolatori che resta in fondo;
  4. indirizzo fuori da `/calcolo-*`: aggiungilo alla regex `TOOL` di `sito/src/lib/remark-cta.mjs`, altrimenti negli articoli resta un link (oggi esclusi `/quale-isee`, `/stima-pensione`, `/calcolatori`);
  5. `node sito/scripts/inventario.mjs`.
- Fonti e punti interpretativi in testa a ogni file di `sito/src/lib/`. Soglie annuali con la data di aggiornamento (es. `ADI` e `ADI_AGGIORNATO` in `sito/src/lib/adi.ts`): ogni gennaio controlla legge di bilancio e messaggio INPS; la riga sta in `docs/aggiornamenti-programmati.md`.
- Nessuna soglia, importo o coefficiente senza fonte ufficiale: zero invenzioni vale anche per i calcoli.
- Importi digitati: `type="text" inputMode="decimal"` letti con la virgola italiana (NASpI: `parseItNumber`).
- I singoli calcolatori non vanno nel piè di pagina.
- Sotto ogni calcolatore (7/12/2026, piano conversioni approvato da Antonio): riquadro "Hai fatto il calcolo? Il passo successivo lo facciamo noi" (`sito/src/components/tools/ProssimoPasso.astro`: Prenota + WhatsApp con il nome del calcolo, mai i dati inseriti). In `ToolGuideLayout` è automatico con la prop `calcolo` (`false` lo toglie: `/calcolo-percentuale-invalidita` ha già il suo riquadro al passo 4); nei 6 calcolatori `.cl` è a mano in fondo a `.cl-hero-in`. Il sottotitolo di Prenota: prezzi solo da /prezzi, "a distanza" solo per i servizi dell'elenco in `.claude/rules/seo-locale-prezzi.md`.
- Da telefono lo strumento parte dopo 2-3 schermate: `ToolGuideLayout` mette sotto la descrizione il pulsante "Fai subito il calcolo" verso `#strumento` (`.ps-vai` in `global.css`, nascosto da 1200 px; 8/12/2026). Nei calcolatori a passi, a ogni cambio di passo lo strumento torna in cima, altrimenti il risultato resta fuori schermo (esempio: `useEffect` su `step` in `sito/src/naspi/NaspiCalculator.tsx`). Lo spazio per la barra in alto lo dà già `scroll-padding-top` di `html`: non aggiungere `scroll-margin-top` grandi. Dopo il salto (19/12/2026) uno script in `ToolGuideLayout` dà a `#strumento` il focus e per 1,8 s la classe `ps-arrivato` (bordo viola): senza, Clarity contava il pulsante come clic "a vuoto" e chi tocca non vedeva dove era arrivato.
- `/quale-isee` legge `sito/src/data/bonus.json` con `sito/src/scripts/bonus-engine.js` (stato e scadenza delle misure: controllo mensile); `/calcolo-assegno-unico` legge `sito/public/data/auu-2026.json`.
- `SuccessioniCalc.astro` sta in `components/ui/`, non in `components/tools/`.
- `/calcolo-percentuale-invalidita` (29/11/2026): i dati `sito/src/data/invalidita-dm-1992.json` non si toccano a mano, si rigenerano con `python3 sito/scripts/tabella-invalidita.py` dal testo della Gazzetta in `vault/riferimenti/dm-5-2-1992/`; le correzioni verificate sulla stampa stanno nello script (CODICI, VALORI, TESTI). Revisioni: `reviews/2026-11-29-dati-calcolo-percentuale-invalidita.md` e `reviews/2026-11-29-fatti-calcolo-percentuale-invalidita.md`.
- Calcolo della stessa pagina (Antonio, 29/11/2026): percorso a 4 passi (per chi è, malattie, gravità, risultato) in `sito/src/components/tools/InvaliditaPercorso.svelte`, logica in `sito/src/lib/invalidita-percorso.ts`, testi per età e stati (bambini, over 67, ciechi, sordi, riforma, legge 104) e fonti in `sito/src/data/invalidita-stati.ts` (`controllaStati()` deve dare []; importi e soglie con `invalidita-benefici.ts`). Parti del corpo, condizioni con domande facili, nome semplice di ogni voce e testi "cosa guarda la commissione" e "cosa portare" in `sito/src/data/invalidita-guida-dati.ts`, controllati all'import da `sito/src/lib/invalidita-guida.ts` (la build si ferma se un codice non esiste o manca un nome). Testi solo dal DM 1992 e dalle linee guida INPS in `vault/riferimenti/linee-guida-inps-invalidita/` (mai le percentuali di quelle linee guida). Chat: l'interruttore è la prop `chatAttiva` del componente, alimentata da `CHAT_ATTIVA` nella pagina (acceso dal 29/11/2026, prova in `reviews/2026-11-29-prova-chat-invalidita.md`; costo circa 0,0035 $ a messaggio), funzione `api/trova-invalidita` nel repo `domande-disoccupazione-web` (chiave OpenRouter lì), rimando `/api/invalidita/trova` nel `vercel.json` di produzione; elenco per la chat in `/data/invalidita-voci.json` (`sito/src/pages/data/invalidita-voci.json.ts`). Progetto: `docs/superpowers/specs/2026-11-29-calcolo-invalidita-guidato-design.md` e `docs/superpowers/specs/2026-11-29-calcolo-invalidita-percorso-design.md`.
- Dal 30/11/2026 (piano approvato da Antonio): link diretto `/calcolo-percentuale-invalidita?malattia=<id di CONDIZIONI>` o `?voce=<codice DM 1992>` (anche più valori con la virgola; canonico senza parametri), usato dai pulsanti delle guide per malattia; riquadro di contatto al passo 4 (Roma: medico in sede con `PREZZO_CERTIFICATO`, uguale a /prezzi; fuori Roma: "anche a distanza"); pagina virtuale `/_evento/calcolo-invalidita/risultato` (Vercel Analytics, senza cookie) una volta per caricamento quando si arriva al risultato: si legge come i `/_contatto/`. PDF della tabella: `sito/public/guide/tabella-percentuali-invalidita-civile-dm-1992.pdf`, si rigenera con `python3 sito/scripts/pdf-tabella-invalidita.py`.
- Malattie senza voce nella tabella (30/11/2026, Antonio: l'indennità di frequenza si chiede spesso per ADHD): elenco `SENZA_VOCE` in `sito/src/data/invalidita-guida-dati.ts` (chiave `s:<id>` nel percorso, riquadro in `InvaliditaPercorso.svelte` da ricerca e da chat con `fuori_tabella`); ci entra solo una malattia verificata assente da DM 1992, DM 94/2025 e linee guida INPS (non l'endometriosi, che le linee guida INPS tabellano); `controllaGuida()` ferma la build se una parola coincide con quelle di una voce vera o se un id si ripete.
