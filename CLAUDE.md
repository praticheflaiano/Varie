# Blog Centro Pratiche Flaiano - CAF UNSIC e Patronato ENASC

## Identita

Blog informativo del **Centro Pratiche Flaiano**, CAF affiliato UNSIC e Patronato ENASC.
Sede: Via Filoteo Alberini 25 int 10, 00139 Roma (Centro Acquisti Flaiano, zona Vigne Nuove).
Zone servite: Vigne Nuove, Tufello, Conca d'Oro, Bufalotta, Porta di Roma, Municipio III Montesacro.
Tel: 0697845429 | WhatsApp: 3716230690 | Email: info@praticheflaiano.it
Orari: Lun-Gio 9:30-13:00 / 15:30-18:00 | Ven 9:30-14:00
Sito: praticheflaiano.it | Tessera: 30 euro/anno per nucleo familiare (semestrale 20 euro non pubblicizzata)
Prenotazioni: https://link.arcanis.it/widget/group/bklXY9sZUszt8V2GpkU1
Base URL blog: https://praticheflaiano.it/blog/

## Servizi

- **CAF**: 730, ISEE/DSU, IMU/TASI, TARI, Successioni e Volture, Contratti affitto, Bonus fiscali
- **Patronato**: Pensioni, Legge 104/invalidita, Accompagno, Assegno Unico, Maternita/bonus nido, ADI/SFL, NASpI
- **Generali**: PEC, Rateizzazioni, Utenze, Assicurazioni, Cambio residenza, Certificati, Comunicazioni AdE

## ⚡ Conoscenza sempre aggiornata (regola di Antonio, 28/11/2026)

1. **Prima di pianificare o creare** una pagina, un articolo o uno strumento: cercare nell'inventario `node sito/scripts/inventario.mjs <parola>` (pagine, calcolatori, articoli) e leggere `docs/inventario-sito.md`. Mai dire "manca" senza averlo controllato lì, in `sito/src/pages` e in `content/*/`.
2. **Dopo ogni modifica** che aggiunge, rinomina o toglie pagine, articoli o strumenti: rigenerare `docs/inventario-sito.md` (`node sito/scripts/inventario.mjs`) nello stesso commit.
3. **Aggiornare la conoscenza mentre si lavora, non alla fine**: questo CLAUDE.md, il vault (procedure e lessons), i documenti del progetto claude.ai "AGENzIA SITO WEB PRATICHE FLAIANO" e la memoria. Ogni decisione di Antonio, prezzo, regola o errore nuovo va scritto subito.

## ⚡ Knowledge Base — Vault Obsidian (CONSULTARE PRIMA)

**`vault/` contiene la mappa di conoscenza operativa del progetto.** Prima di affrontare un task non triviale, **leggere `vault/00-INDEX.md`** e identificare la nota pertinente. Riduce drasticamente il context-burn rispetto al rileggere transcript.

- `vault/00-INDEX.md` → MOC (entry point)
- `vault/procedure/` → workflow editoriale, deploy Vercel, redesign, pubblicazione articolo, knowledge base
- `vault/lessons/` → errori incontrati e fix (Vercel rootDir, stream timeout, race condition, licenze, design bundle, SSO)
- `vault/riferimenti/` → agenti, skill, comandi, dati ufficio, credenziali (no segreti)
- `vault/template/` → schemi standard procedura/lesson

**Regola operativa**: ogni nuovo errore o cambio significativo va riflesso nel vault. Il vault e fonte di verita operativa.

## Directory progetto

- `vault/` → **Knowledge base Obsidian (vedi sopra)**
- `sito/` → Sito web Astro 5 (deploy Vercel: praticheflaiano-sito.vercel.app)
- `docs/` → Riferimenti: regole-contenuto, tassonomia, personas
- `content/_templates/` → 4 template articoli (informativo, scadenza, guida, novita)
- `content/<categoria>/` → 13 directory per articoli pubblicati
- `reviews/` → Report di fact-check e SEO (separati dagli articoli)
- `calendar/` → Piano editoriale attivo + argomenti stagionali
- `social/` → Output post Facebook e WhatsApp
- `.claude/agents/` → 5 subagent specializzati (vedi `vault/riferimenti/agenti-disponibili.md`)
- `.claude/skills/` → 5 slash command invocabili (vedi `vault/riferimenti/skill-progetto.md`)

## Regola fondamentale: ZERO INVENZIONI

Ogni articolo tratta materia fiscale/previdenziale. Un dato errato causa danni reali ai lettori.
- MAI inventare date, importi, percentuali o scadenze
- MAI dare per scontato che una scadenza dell'anno precedente sia uguale quest'anno
- Citare SEMPRE la fonte normativa (Circolare INPS n. X, Risoluzione AdE, D.L./D.Lgs.)
- Se un dato non e verificabile al momento della scrittura, scrivere "in corso di definizione"
- Ogni articolo deve avere data "ultimo aggiornamento" e disclaimer
- Leggere `docs/regole-contenuto.md` per le regole complete

## Link a calcolatori e documenti: sempre come pulsante grande

Regola di Antonio (21/11/2026): i rimandi a calcolatori e PDF devono essere ben visibili, mai un link nel testo.
- Negli articoli (markdown): una citazione con un solo link allo strumento, es.
  `> [calcolatore del bollo auto](/calcolo-bollo-auto): scopri se sei esente e quanto paghi.`
  Il plugin `sito/src/lib/remark-cta.mjs` la trasforma in pulsante (vale per /calcolo-*, /assegno-vedovanza, /calcolatore*, file .pdf).
- Stesso sistema per le prenotazioni: `> [Prenota l'ISEE 2027 gratis](https://link.arcanis.it/widget/booking/...): sottotitolo` oppure `(/prenota)` diventa un pulsante con il calendario. Metterne uno subito dopo il riquadro "In breve" negli articoli più letti (strategia SEO del 23/11/2026).
- Nelle pagine/fragment HTML: usare la classe `pdf-btn` (landing.css) come nella pagina ISEE.

## Accessibilità: regole per ogni pagina e ogni articolo

Regola di Antonio (24/11/2026): queste pratiche valgono su tutte le pagine, nuove e vecchie. Il 24/11/2026 il controllo axe (WCAG 2 A/AA) dava zero errori su tutte le 239 pagine: va mantenuto così.
- **Contrasto**: testo piccolo almeno 4,5:1 sullo sfondo. Coppie già verificate: bianco su viola `#5B3DF5`; bianco su rosa `#DB2E6B` (mai bianco su `#FF5C8A`); sottotitoli `#F1EEFF` su viola (mai `#DCD5FF`); testo scuro `#14142B` sul verde WhatsApp `#25D366` (mai bianco); bianco su verde `#15803D`; grigio `#A3A3BD` su sfondo scuro `#14142B`. Colori di categoria in `sito/src/utils/categories.ts`: usare solo toni scuri (es. `#B81F56`, `#B03A0A`, `#0E7038`).
- **Link nei testi**: sempre sottolineati (lo fa il CSS per i link senza classe dentro `main` e dentro `.lp`). Se un link ha una classe o sta fuori da p/li/td, aggiungere `text-decoration:underline`.
- **Titoli in ordine**: dopo l'h1 viene un h2, mai saltare a h3/h4. Le card articolo e i titoli del piè di pagina sono h2. Negli articoli il riquadro iniziale usa `> **In breve**`, non `> ### In breve`.
- **Zone da toccare**: link e pulsanti alti almeno 24 px (per i link di solo testo isolati: `display:inline-block;padding:4px 0`).
- **Link con lo stesso testo**: due link con lo stesso testo nella stessa pagina devono portare allo stesso indirizzo. Se portano a pagine diverse, cambiare il testo o aggiungere un `aria-label` che inizia con il testo visibile (es. nel piè di pagina: "Pensioni: il servizio" e "Pensioni: articoli del blog"). Evitare testi generici come "la nostra pagina".
- **Campi dei moduli**: ogni input, select e textarea ha un'etichetta (`<label>` oppure `aria-label`).
- **Articoli markdown**: caselle `- [ ]`, tabelle scorrevoli e intestazioni vuote sono sistemate da `sito/src/lib/rehype-a11y.mjs`. Dopo una modifica a quel file cancellare la cache (`rm -rf sito/node_modules/.astro`) prima della build.
- **Domande frequenti negli articoli** (dal 26/11/2026): `sito/src/lib/rehype-faq.mjs` trasforma ogni domanda della sezione "## Domande frequenti" (`### Domanda?` o `**Domanda?**`) in un riquadro apribile `<details class="faq-item">`; la risposta resta sempre nell'HTML, quindi Google la legge. Le guide (ToolGuideLayout, NaspiGuideLayout) usano lo stesso riquadro. Mai nascondere le risposte con componenti che le scrivono solo all'apertura.
- **Prima di pubblicare** pagine o componenti nuovi: controllo con axe-core sulle pagine toccate (Playwright + `axe.run` con `wcag2a`, `wcag2aa`, `best-practice`) e correggere ogni errore.

## Sezione NASpI e disoccupazione (dal 25/11/2026)

Decisione di Antonio (25/11/2026): guide, calcolatori e strumenti su NASpI e disoccupazione vivono su praticheflaiano.it; il vecchio portale domandedisoccupazione.it rimanda qui pagina per pagina.
- Pagine: `/calcolo-naspi`, `/anticipo-naspi`, `/naspi/domanda`, `/naspi/fondo-garanzia-tfr`, `/naspi/ricorso`; dal 26/11/2026 anche `/naspi/pagamento`, `/naspi/nuovo-lavoro`, `/naspi/did`, `/naspi/sospensione` (le altre guide del portale arrivano una alla volta, solo dopo la verifica sulle fonti ufficiali).
- Strumenti React in `sito/src/naspi/` (unico punto del sito con React). Vanno sempre dentro un contenitore con classe `nz` (colori e raggi in fondo a `global.css`).
- Guide: layout `sito/src/layouts/NaspiGuideLayout.astro` (slot `intro`, `tool`, testo). Dà alle guide gli stessi elementi degli articoli: copertina (`python3 sito/scripts/genera-og-card.py` su un .md con slug, title, category naspi-disoccupazione, type guida), autore e date, tempo di lettura, pulsante Prenota dopo "In breve", fonti ufficiali con link (`{ t, url }`), "Vuoi che ce ne occupiamo noi?", avvertenze standard, articoli correlati, Condividi. In ogni guida: almeno 2-3 volte Roma e una zona servita, "Roma" nella description, sezione "Come ti aiutiamo", link a calcolatori solo come pulsante `cta-tool`.
- Pagine calcolatore (`/calcolo-naspi`, `/anticipo-naspi`): dal 26/11/2026 usano `ToolGuideLayout` come gli altri calcolatori; lo strumento React va nello slot `tool` dentro `<div class="nz">` e non ha un suo h1 (il testo con le regole sta nella pagina). Logica in `sito/src/naspi/calculations.ts` (verificata il 26/11/2026: riduzione 3% dal 151° giorno, 211° da 55 anni alla domanda; date locali; massimo 208 settimane; requisito 2025 dopo dimissioni; residuo anticipo giorno per giorno). Importi nei campi `type="text" inputMode="decimal"` letti con `parseItNumber`.
- Elenco delle guide: `sito/src/components/blog/PortaleNaspi.astro`. Quando una guida viene trasferita: cambiare lì il suo indirizzo e aggiungere il rimando nel `vercel.json` del portale. I rimandi di praticheflaiano.it invece stanno in `vault/riferimenti/vercel-produzione/vercel.json` e valgono solo dopo un deploy con i due file (vedi il LEGGIMI in quella cartella): un semplice redeploy non li legge.
- Importi NASpI in `sito/src/naspi/constants.ts`: ogni gennaio aggiornarli con la circolare INPS sugli importi massimi e cambiare `LAST_UPDATED`.
- La lettura dei documenti del calcolatore passa da `/api/naspi/analyze-document`, girato alla funzione del portale (rewrite nel `vercel.json` di produzione: `vault/riferimenti/vercel-produzione/`, non in `sito/vercel.json`).

## Flusso degli stati di un articolo

```
draft → fact-checked → seo-optimized → ready → published
```

- `draft`: appena scritto dal content-writer. Non pubblicare.
- `fact-checked`: superato il fact-check. Report in reviews/.
- `seo-optimized`: superata ottimizzazione SEO. Report in reviews/.
- `ready`: checklist pre-pubblicazione superata. Pronto per GHL.
- `published`: pubblicato su praticheflaiano.it.

## Workflow standard

1. Pianifica → `editorial-planner` o `/plan-month [mese] [anno]`
2. Scrivi → `content-writer` o `/write-article [topic] [tipo]`
3. Verifica → `fact-checker` poi `seo-specialist` → `/review-article [path]` (OBBLIGATORIO)
4. Promuovi → `social-media-manager` o `/create-social [path]` (solo su articoli `ready` o `published`)

## Comandi disponibili

- `/write-article [argomento] [informativo|scadenza|guida|novita]`
- `/review-article [percorso-articolo]`
- `/plan-month [mese] [anno]`
- `/create-social [percorso-articolo]`
- `/update-calendar`

## Procedure consolidate (link al vault)

Prima di eseguire questi task, leggere la procedura corrispondente:

| Task | Procedura |
|---|---|
| Scrivere e pubblicare un articolo dalla A alla Z | `vault/procedure/04-pubblicazione-articolo.md` |
| Workflow editoriale completo (panoramica) | `vault/procedure/01-workflow-editoriale.md` |
| Pubblicare una modifica (PR, deploy di produzione, IndexNow, Search Console) | `vault/procedure/02-deploy-vercel.md` (riscritta il 28/11/2026) |
| Modificare design system del sito | `vault/procedure/03-redesign-frontend.md` |
| Mantenere il vault stesso | `vault/procedure/05-knowledge-base-vault.md` |
| Ottimizzare con i dati di Search Console (domande reali) | `vault/procedure/08-ottimizzazione-search-console.md` + `docs/regole-contenuto.md` 4-ter |
| Radar novità: bonus che tornano ogni anno, misure non ancora coperte, fonti in più | `docs/radar-bonus-ricorrenti.md` |

## Stato infrastruttura e pubblicazione (aggiornato 28/11/2026)

- Sito: https://praticheflaiano.it (Astro 5 + Tailwind v4 + Svelte; React solo in `sito/src/naspi/`). Repo `praticheflaiano/Varie`, ramo **`nuova-grafica-info`** (il ramo main è vecchio).
- Produzione: progetto Vercel **`info-praticheflaiano`**, non collegato a git: dopo l'unione serve un deploy di produzione con i file `build.sh` e `vercel.json` (sha e passi in `vault/procedure/02-deploy-vercel.md`). Il progetto `praticheflaiano-sito` fa solo le anteprime delle PR.
- Flusso: ramo `claude/...` → build + axe → inventario e conoscenza aggiornati → PR con `gh api` → **unione fatta da Antonio** (dal 28/11/2026 l'unione da parte di Claude è bloccata) → deploy di produzione → verifica online → IndexNow → Search Console.
- Inventario aggiornato di pagine, calcolatori e articoli: `docs/inventario-sito.md` (rigenerare con `node sito/scripts/inventario.mjs`).
- Token: mai nel repo; vedi `vault/riferimenti/credenziali-deploy.md` (solo indicazioni, nessun segreto).

## Pagine calcolatore impaginate come articoli (dal 26/11/2026)
Regola di Antonio: anche le pagine con un calcolatore seguono l'impaginazione degli articoli. Usare `sito/src/layouts/ToolGuideLayout.astro` (props: title, description, path, h1, kicker, crumbs, category, prenota, updated, published, image, imageAlt, sources, faq, related; slot intro = "In breve", tool = calcolatore, testo nel slot predefinito). Esempi: `/calcolo-tfr-colf-badanti`, `/calcolo-costo-colf-badante`.

## SEO locale e prezzi (dal 27/11/2026)
- Le prenotazioni arrivano soprattutto dalle ricerche di zona ("caf vicino a me", "caf vigne nuove", "caf roma"): curare per prime le pagine zona, la home e le pagine servizio.
- Pagine zona (`sito/src/components/zone/ZonaPage.astro`): sezione "Domande frequenti" con dati FAQPage = domande della zona (prop `faqs`, solo fatti già scritti nella pagina) + domande comuni (orari, sabato chiuso, appuntamento, ISEE gratis, telefono) in `FAQ_COMUNI`.
- FAQ fuori dagli articoli: usare `sito/src/components/ui/FaqList.astro` (`<details>`, risposta sempre nell'HTML, niente JavaScript). `Accordion.svelte` non si usa più.
- Immagini grandi in Google Discover (28/11/2026): `SEO.astro` mette `<meta name="robots" content="max-image-preview:large, max-snippet:-1, max-video-preview:-1">` su tutte le pagine indicizzabili (le noindex tengono solo `noindex, follow`). Copertine `public/og/` sempre 1200x630; l'Article JSON-LD usa la copertina dell'articolo (`image`).
- "Le domande del momento" (28/11/2026): riquadro in home (dopo "Cosa ti è successo?") e in fondo a `/pagamenti-inps`, componente `sito/src/components/home/DomandeMomento.astro`. **Ogni mese** aggiornare `MESE` e le voci in `sito/src/data/domande-momento.ts` con le domande più cercate in Search Console (risposta in una riga copiata dall'articolo; se lo slug non esiste la build si ferma). Negli articoli citati, prima di "In breve", un paragrafo che inizia con la domanda in grassetto e dà la risposta con la fonte (max ~40 parole).
- Pagina `/prezzi` (`sito/src/pages/prezzi.astro`): solo prezzi già pubblicati e confermati. Se cambia un prezzo in una pagina servizio, cambiarlo anche lì. Elenco al 28/11/2026: ISEE gratis; NASpI e anticipo NASpI gratis; domanda di pensione gratis (anche reversibilità; a pagamento solo calcolo approfondito e stima); invalidità e 104 primo incontro gratis; 730 da 30 € (35 € online); Assegno Unico 15 € in ufficio (10 € tesserati), 19 € online (15 € tesserati); dimissioni online da 15 €; Disability Card 15 € (10 € tesserati); SIISL fatto da noi 25 € (20 € tesserati); successione 600 € tutto compreso; tessera 30 €/anno.
- NASpI e anticipo NASpI (28/11/2026, Antonio): entrambi gratis; promessa "carichiamo subito la domanda appena riceviamo i documenti"; senza SPID (la presenta il patronato); online da tutta Italia. La pagina `/naspi` ha in cima lo strumento delle scadenze (`ScadenzeNaspi`, il frammento è diviso dal segnaposto `<!--STRUMENTO-->`), il confronto "da solo / con noi" (senza nominare concorrenti), l'elenco documenti da spuntare e la barra fissa su telefono personalizzata (prop `mobileBar` di BaseLayout). Niente conti alla rovescia finti e niente "importo pieno entro 8 giorni": cambia solo il giorno da cui parte la NASpI. Recensioni Google: scrivere "oltre 300" (309 al 28/11/2026).

## Calcolatore Assegno di inclusione (dal 27/11/2026)
- Pagina `/calcolo-assegno-inclusione` (ToolGuideLayout), logica in `sito/src/lib/adi.ts` (soglie 2026: ISEE 10.140, reddito 6.500 / 8.190 x scala, accesso affitto 10.140, affitto 3.640 / 1.950, minimo 480; scala ADI con il valore 1 all'adulto con il peso più basso). Fonti e punti interpretativi in testa al file.
- Ogni gennaio controllare legge di bilancio e messaggio INPS: se cambiano le soglie, aggiornare `ADI` in `adi.ts` e `ADI_AGGIORNATO`.
- Pulsanti verso il calcolatore: pagina `/adi-sfl`, articoli ADI 2027 e "finita la NASpI".

## Navigazione: ricerca, situazioni, calcolatori (dal 27/11/2026)
- Ricerca interna (`/cerca`, Pagefind): parole comuni e "Forse cerchi" in `sito/src/data/ricerca-sinonimi.ts` (ogni nuovo articolo o pagina importante: aggiungere o aggiornare la voce; gli indirizzi devono esistere). Logica in `sito/src/components/search/ricerca.ts`; tendina di suggerimenti in `SearchBox.astro`. Le ricerche vanno in GA4 (`search`, `search_no_results`, solo con consenso) e Vercel (`ricerca`), senza dati personali.
- Pagine "Cosa ti è successo?": dati in `sito/src/data/situazioni.ts`, pagine `/situazioni` e `/situazioni/<slug>`. Ogni dato dei passi è copiato da una pagina del sito con il link "Dove lo diciamo". Se un articolo citato viene rinominato, la build si ferma.
- Calcolatori: elenco unico in `sito/src/data/calcolatori.ts` (usato da `/calcolatori`, dalla sezione "Calcola quanto ti spetta" in home e dal riquadro `AltriCalcolatori.astro` in fondo a ogni calcolatore). Ogni nuovo calcolatore: aggiungerlo lì, mettere `<AltriCalcolatori current="/url" />` nella pagina (in ToolGuideLayout c'è già) e una voce in `ricerca-sinonimi.ts` (la voce generica /calcolatori deve restare in fondo a quel file).
- Piè di pagina: colonne CAF e servizi vari / Patronato / Strumenti e info / Dal blog (campo `area` di `LANDING` in `consts.ts`); su telefono riquadri `<details>`. I singoli calcolatori non vanno nel piè di pagina.
- Schermi larghi (dal 27/11/2026): contenitori a scaglioni (1200 / 1320 da 1440 / 1440 da 1680) e colonna laterale fissa (`PageAside.astro`: indice, Prenota, Calcolatori) da 1200px negli articoli, nei calcolatori e nelle guide NASpI. Regole nella sezione "SCHERMI LARGHI" in fondo a `global.css`, variabili `--ps-*` in cima. Testo a 79-81 caratteri per riga. Le pagine elenco (/calcolatori, /prezzi, /faq, /scadenze, /info, /quale-isee, /cerca, /stima-pensione) usano le classi `.pl`, `.pl-main`, `.pl-head` (sezione SCHERMI LARGHI); i sei calcolatori con impaginazione propria usano `sito/src/styles/calcolatori-larghi.css` (classe `.cl` con le variabili `--ps-*`). Ogni pagina nuova deve usare uno di questi schemi: controllo a 1920 con lo script di misura (larghezza del contenuto ~1360). PageAside ha `data-pagefind-ignore`; da 1200px, dove c'è PageAside, il pulsante WhatsApp flottante è nascosto (la colonna ha già WhatsApp).
- Articoli con almeno 4 h2: indice "In questa guida" (ArticleLayout).

