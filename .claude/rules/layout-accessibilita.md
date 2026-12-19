---
paths:
  - "sito/src/**/*.{astro,svelte,tsx,css}"
  - "sito/src/fragments/*.html"
  - "sito/public/landing.css"
---
# Impaginazione e accessibilità

Si carica quando lavori su: pagine e componenti `.astro`, `.svelte`, `.tsx`, fogli CSS, frammenti HTML di `sito/src/fragments/`, `landing.css`.

## Accessibilità (regola di Antonio del 24/11/2026: tutte le pagine, nuove e vecchie)
- Prima della PR, in `sito/`: `npm run axe -- /pagina1 /pagina2` (WCAG 2.0-2.2 A/AA e best-practice, a 390 e 1366 px) = 0 errori sulle pagine toccate. Su una build: `SITO_BASE` verso un server della cartella `dist` (istruzioni in testa a `sito/scripts/controlli/axe.mjs`).
- Testo piccolo con contrasto ≥4,5:1. Coppie verificate: bianco su viola `#5B3DF5`; bianco su rosa `#DB2E6B` (mai bianco su `#FF5C8A`); sottotitoli `#F1EEFF` su viola (mai `#DCD5FF`); `#14142B` sul verde WhatsApp `#25D366` (mai bianco); bianco su verde `#15803D`; grigio `#A3A3BD` su `#14142B`.
- Colori di categoria in `sito/src/utils/categories.ts`: solo toni scuri (es. `#B81F56`, `#B03A0A`, `#0E7038`).
- Link nei testi sempre sottolineati (il CSS lo fa per i link senza classe dentro `main` e `.lp`); link con una classe o fuori da p/li/td: aggiungi `text-decoration:underline`.
- Titoli in ordine: dopo l'h1 un h2, mai salti a h3/h4. Card articolo e titoli del piè di pagina sono h2. `ArticleCard` variante `compact` usa h3: non metterla in una pagina senza un h2 prima.
- Link e pulsanti alti almeno 24 px (link di solo testo isolati: `display:inline-block;padding:4px 0`).
- Stesso testo di link = stesso indirizzo; se no, cambia il testo o aggiungi un `aria-label` che inizia con il testo visibile (es. "Pensioni: il servizio" / "Pensioni: articoli del blog"). Mai testi generici come "la nostra pagina".
- Ogni input, select e textarea ha `<label>` o `aria-label`.
- FAQ fuori dagli articoli: `sito/src/components/ui/FaqList.astro` (`<details>`, risposta sempre nell'HTML, niente JavaScript). Non usare `Accordion.svelte` (non importato da nessuno). Mai componenti che scrivono la risposta solo all'apertura.

## Pulsanti grandi
- Calcolatori, PDF e Prenota nelle pagine `.astro`: pulsante `cta-tool` (stesso HTML che genera `remark-cta.mjs`). Nei frammenti HTML: classe `pdf-btn` di `landing.css` (esempio: frammento ISEE).

## Schermi larghi (dal 27/11/2026)
- Ogni pagina nuova usa uno schema esistente: `.ps` + `PageAside.astro` (articoli, calcolatori con `ToolGuideLayout`, guide NASpI); `.cl` di `sito/src/styles/calcolatori-larghi.css` (6 calcolatori con impaginazione propria); `.pl`, `.pl-main`, `.pl-head` (oggi `/faq`, `/prezzi`, `/stima-pensione`).
- Regole nella sezione "SCHERMI LARGHI" in fondo a `sito/src/styles/global.css`; variabili `--ps-*` in cima (scaglioni 1200, 1320 da 1440, 1440 da 1680). Testo a 79-81 caratteri per riga.
- Controllo a 1920 px: `npm run larghezza -- /pagina` in `sito/` (contenuto ~1360 px).
- `PageAside` ha `data-pagefind-ignore`; dove c'è, da 1200 px il pulsante WhatsApp flottante è nascosto.

## Trappole
- `sito/public/landing.css` è servito così com'è (classi `c0…c87`, niente Tailwind): cambiare una classe cambia tutti i frammenti e `ServiceLanding`.
- I testi dei frammenti `730.html`, `isee.html`, `assegno-unico.html` sono cercati alla lettera dalle pagine `.astro`: cambiare una frase o una classe ferma la build (`throw`). In `naspi.html` non togliere `<!--STRUMENTO-->` (lo strumento finirebbe in fondo senza errori).
- React compila solo i file con `/naspi/` nel percorso: un `.tsx` altrove non viene reso.
- `ToolGuideLayout` non avvolge lo slot `tool` in `.nz`, `NaspiGuideLayout` sì.
- Copertina social automatica di una pagina: `public/og/p-<percorso>.jpg`, cercata da `BaseLayout` con un percorso relativo (build sempre da `sito/`).
- Barra fissa personalizzata su telefono: prop `mobileBar` di `BaseLayout`.
- Ginevra, assistente AI di GHL (14/12/2026, richiesta di Antonio): `sito/src/components/layout/GinevraVoce.astro`, in `BaseLayout` su tutte le pagine tranne `NO_GINEVRA` (/certificazioni, /mandato, /riservata, /grazie). Pulsante viola "Chiedi a Ginevra" (in basso a sinistra su computer, tondo sopra la barra a destra su telefono) che apre un menu: "Scrivi a Ginevra" (chat, widget 6b2068818ed5fa97b6e5911a, agente Conversation AI "Ginevra chat") e "Parla con Ginevra" (voce, widget 6ab66262fad6c0284bd8bf5b). Ogni script GHL si carica solo alla scelta; i due widget convivono ma `window.leadConnector` è uno solo, quindi ogni finestra si apre e chiude premendo il suo `#lc_text-widget--btn` nello shadowRoot (nascosto con uno stile, insieme al riquadro di benvenuto); lo stato è l'attributo `data-active`. I testi inglesi del modulo contatti (avviso privacy, consenso SMS) li traduce lo script del componente: in GHL non c'è un campo. Clic contati come `/_contatto/ginevra-chat<pagina>` e `/_contatto/ginevra<pagina>`. Le istruzioni di Ginevra si cambiano in GHL (Agenti AI > Conversation AI e AI vocale), non nel sito. "È già cliente?" (15/12/2026, richiesta di Antonio): azione "Chiamata API" degli agenti verso `sito/api/ginevra/cliente.py` (progetto `praticheflaiano-sito`, variabili `GINEVRA_CHIAVE` e `GHL_API_TOKEN`), che con numero e cognome risponde solo trovato / non_trovato / non_disponibile e mai dati del contatto. Il microfono serve: `Permissions-Policy` del vercel.json di produzione deve permettere `microphone=(self "https://widgets.leadconnectorhq.com")` (con `microphone=()` il telefono non chiede il permesso). Con il microfono negato il widget non fa niente: lo script del componente (15/12/2026) mostra sotto "Chiama Ginevra" l'avviso `#pf-microfono` con la chat come alternativa (`vault/lessons/2026-12-ginevra-voce-microfono.md`).
- Tracciamento esterno di GHL (15/12/2026, richiesta di Antonio): in `sito/src/components/layout/Analytics.astro`, parte solo dopo "Accetta" con il consenso nuovo (`pf-consenso-v` = 2; a chi aveva accettato prima il banner riappare), con `data-iframe-tracking` per i moduli GHL nei riquadri. Lo script GHL invia anche il contenuto dei `<form>` inviati: non si carica dove ci sono `astro-island`, `.ps-tool` o un `<form>` che non sia la ricerca, né in /riservata, /mandato, /certificazioni, /stima-pensione. Una pagina nuova con un modulo nativo resta esclusa da sola; testi in `/cookie` e `/privacy`.
- WhatsApp con il messaggio già scritto (7/12/2026): uno script in fondo a `BaseLayout.astro` dà ai link `wa.me` senza testo, o con il testo generico "…vorrei informazioni su...", il messaggio con l'h1 della pagina (in home no). Un link con un testo suo resta com'è; `data-wa-pronto` lo esclude sempre.
- Provenienza delle prenotazioni (19/12/2026, richiesta di Antonio): uno script in fondo a `BaseLayout.astro` salva in sessionStorage (`pf-ingresso`) la prima pagina della visita e l'origine (sito di provenienza o `utm_source`, altrimenti "diretto") e la mette in `utm_term` di ogni link `link.arcanis.it/widget` (aggiunge anche gli altri utm se mancano; `utm_content` = pagina del clic, su /prenota la pagina di prima). In GHL: contatto, `attributionSource.utmContent` e `utmTerm`. Solo percorsi e nomi di siti, mai dati della persona.
- Video ufficiali (19/12/2026, richiesta di Antonio): `sito/src/components/ui/VideoUfficiale.astro` (props `id`, `titolo`, `ente`, `url` del canale, `durata`) e, negli articoli, citazione con UN solo link a YouTube `> [Video INPS: <titolo>](https://www.youtube.com/watch?v=<ID>): <Ente> · 2:36` (enti noti: INPS, Agenzia delle entrate-Riscossione, Roma Capitale, in `sito/src/lib/video-ufficiale.mjs`, che genera l'HTML per entrambi; dopo averlo toccato `rm -rf sito/node_modules/.astro`). Regole: solo video pubblici ufficiali di enti, mai scaricati o ricaricati, credito all'ente con link al canale, caricamento di YouTube (youtube-nocookie) solo al clic e nessuna miniatura remota, scrivere che non c'è rapporto con l'ente, al massimo un video per pagina, mai date dentro la riga di introduzione. Per gli spot INPS delle video guide dire che la guida personale è solo in MyINPS. Testi in `/cookie` e `/privacy`. Elenco e condizioni d'uso: documento del progetto claude.ai `claude/video-ufficiali-2026-12-19.md`.
