# Brief: {{LAVORO}} su praticheflaiano.it, in una copia del repo ({{DATA}})

<!-- Modo B. In testa: _regole-comuni.md con {{WORKTREE}}, {{RAMO}}, {{PORTA}}, {{PAGINE}}, {{ATTRIBUZIONE}} compilati. -->

Antonio ha approvato il lavoro il {{DATA_OK}}. Lavori solo nella tua copia `{{WORKTREE}}` (ramo `{{RAMO}}`), con il server sulla porta `{{PORTA}}`.

## Il tuo incarico
{{INCARICO}}

File tuoi: {{FILE_TUOI}}

## Regole per pagine e componenti
- Nessun dato normativo nuovo se l'incarico non lo chiede: le pagine nuove collegano pagine e articoli che esistono già (`node sito/scripts/inventario.mjs <parola>`).
- Leggi le rule del tuo percorso: `.claude/rules/layout-accessibilita.md` (sempre per `.astro`, `.svelte`, CSS), più quelle di calcolatori, NASpI, ricerca e navigazione, SEO locale se tocchi quei file.
- Pagina nuova: uno degli schemi per schermi larghi della rule di impaginazione; FAQ con `sito/src/components/ui/FaqList.astro`; calcolatore con `sito/src/layouts/ToolGuideLayout.astro`; pagina `noindex` aggiunta al filtro della sitemap in `sito/astro.config.mjs`.
- Ogni file di codice nuovo nasce con un commento di testa di una riga (a cosa serve, dove si usa): finisce in `docs/mappa-codice.md` con la build.
- Pagine e componenti nuovi: guarda uno screenshot a 390 e a 1440 px (Playwright del sistema, `waitUntil: 'load'` più 2 s, mai `networkidle`) e correggi quello che si vede storto.

## Controlli e commit
Come nel modo B delle regole comuni: build, axe sulle pagine `{{PAGINE}}`, larghezza sulle pagine nuove, server spento, UN commit con le righe di attribuzione. Niente push, PR o deploy.

## Resoconto
File toccati, cosa hai fatto, esito di build/axe/larghezza (righe "Risultato"), screenshot guardati, modifiche servite a file non tuoi, dubbi per Antonio.
