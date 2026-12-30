---
paths:
  - "sito/{astro.config.mjs,package.json,vercel.json,tsconfig.json}"
  - "sito/scripts/**"
  - "sito/public/{robots.txt,sitemap.xml}"
  - "vault/riferimenti/vercel-produzione/**"
---
# Build, configurazione e deploy

Si carica quando lavori su: configurazione di `sito/`, script di `sito/scripts/`, robots e sitemap, file di produzione in `vault/riferimenti/vercel-produzione/`.

- Procedura di pubblicazione: skill `pubblica-sito`. Produzione = progetto Vercel `info-praticheflaiano`, non collegato a git: dopo l'unione serve un deploy con i file `build.sh` e `vercel.json` di `vault/riferimenti/vercel-produzione/`. `praticheflaiano-sito` = solo anteprime delle PR e funzioni di `sito/api`.
- Il deploy prende il codice da GitHub (tar del ramo `nuova-grafica-info`): quello che non è unito non va online.
- `praticheflaiano-sito` in produzione (indirizzo `praticheflaiano-sito.vercel.app`, che ospita le funzioni `sito/api`) non si aggiorna da solo dopo le unioni: l'ultimo deploy di produzione è del 13/11/2026. Se cambi `sito/vercel.json` o `sito/api`, dopo l'unione serve un deploy di produzione di quel progetto, poi una prova di `/api/stima` (deve rispondere, non 404). Dal 29/11/2026 `sito/vercel.json` rimanda le pagine di `praticheflaiano-sito.vercel.app` (tranne `/api/` e `/_vercel/`) a praticheflaiano.it, perché Google ne aveva indicizzato una copia.
- `sito/vercel.json` (buildCommand, header, redirect, rewrite) vale SOLO per `praticheflaiano-sito`. I suoi header (es. `X-Robots-Tag` su `/riservata`, CORS di `/api/*`) in produzione non esistono.
- Rimandi veri (301/308) solo in `vault/riferimenti/vercel-produzione/vercel.json`; valgono dopo un deploy con il file nuovo (sha nuovo, vedi il LEGGIMI): un semplice redeploy riusa il vecchio. Mai deploy da `gitSource` (fallisce).
- I `redirects` di `astro.config.mjs` sono pagine con meta refresh (200 + noindex), non rimandi veri.
- Pagina nuova con noindex: aggiungila al `filter` della sitemap in `astro.config.mjs` (oggi elenco a mano: grazie, 404, cerca, mandato, richiesta, riservata, stima-pensione).
- Comandi npm sempre da `sito/`: `astro.config.mjs` (`path.resolve("../content")`) e `BaseLayout.astro` usano percorsi relativi alla cartella corrente; da un'altra cartella sitemap e copertine automatiche saltano senza errori.
- `npm run type-check` oggi fallisce (2 errori TS7006 in `astro.config.mjs`, funzione `thinTaxonomy`): non usarlo come prova. Il sito non ha script `test` né `lint` (la CI con 4 controlli è del portale, altro repo).
- Sitemap: quella vera è `sitemap-index.xml` (generata, citata da robots e `BaseLayout`); `sito/public/sitemap.xml` è scritto a mano e rimanda a `sitemap-0.xml`.
- Date della sitemap (24/12/2026): mai la data della build, Google smette di fidarsi. Articoli = `last_updated`; pagine = `sito/src/data/date-pagine.json`, riscritto da `sito/scripts/date-pagine.mjs` (parte da solo con `npm run build`) dalla storia di git. In produzione git non c'è: il file va nel commit insieme alla modifica della pagina, altrimenti resta la data vecchia.
- Script aggiunti o rinominati: `node sito/scripts/mappa-codice.mjs`; pagine aggiunte o tolte: `node sito/scripts/inventario.mjs`; poi `node sito/scripts/controllo-conoscenza.mjs`.
- `genera-og-card.py` rigenera anche le copertine di pagina `p-*` che conosce (zone, /prezzi, /stima-pensione...) quando gli passi file con slug `p-...`: dopo, `git status sito/public/og` e `git checkout` di quelle che non volevi cambiare (20/12/2026).
- `genera-og-card.py` vuole Pillow (non è in `requirements.txt`). `generate-og-via-openrouter.py` e `generate-team-hero.py` sono di aprile e non si usano: le copertine si fanno con `genera-og-card.py`, senza chiavi.
- `rehype-a11y.mjs` importa `unist-util-visit`, non dichiarato in `package.json` (arriva con Astro).
- IndexNow: la chiave è pubblica per natura (file `.txt` in `sito/public/`); come si usa lo dice la skill `pubblica-sito`.
