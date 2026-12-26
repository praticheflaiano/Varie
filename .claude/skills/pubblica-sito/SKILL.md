---
name: pubblica-sito
description: Usa quando una modifica del sito praticheflaiano.it (pagine, articoli, calcolatori, rimandi) è pronta per andare online o quando Antonio ha unito una PR. Copre controlli prima della PR (build, axe, larghezza, conoscenza), PR verso nuova-grafica-info, deploy di produzione sul progetto Vercel info-praticheflaiano, verifica online, IndexNow e richiesta di indicizzazione in Search Console.
---

# Pubblicare una modifica del sito

Flusso in uso dal 28/11/2026. Dettagli copiabili (chiamata di deploy, IndexNow, Search Console): `.claude/skills/pubblica-sito/dettagli.md`.

## Dove vive il sito
- Dominio https://praticheflaiano.it; `info.praticheflaiano.it` rimanda con 308: mai linkarlo.
- Codice: repo `praticheflaiano/Varie`, ramo **`nuova-grafica-info`** (base di ogni PR; `main` è vecchio), sito Astro in `sito/`.
- Produzione: progetto Vercel **`info-praticheflaiano`**, NON collegato a git: dopo l'unione non si aggiorna da solo. Usa `vault/riferimenti/vercel-produzione/build.sh` (scarica il tar del ramo, `npm ci && npm run build` in `sito/`) e `vault/riferimenti/vercel-produzione/vercel.json` (rimandi 301/308, header, rewrite).
- `praticheflaiano-sito`: solo anteprime delle PR e funzioni `sito/api` (stima pensione, report persona). `sito/vercel.json` vale solo lì, non in produzione.

## 1. Prima della PR
1. Ramo da produzione:
   ```bash
   git fetch origin nuova-grafica-info
   git switch -c claude/<tema>-AAAA-MM-GG origin/nuova-grafica-info
   ```
   Lavoro grande in parallelo: skill `squadra-agenti`.
2. Build (dalla cartella `sito/`): `npm run build`. Il `prebuild` rigenera `sito/src/data/date-pagine.json` (date della sitemap: va nel commit), `docs/inventario-sito.md` e `docs/mappa-codice.md` ed esegue il controllo della conoscenza in modalità avvisi: non ferma mai la build. Se hai cambiato un plugin markdown (`sito/src/lib/remark-cta.mjs`, `rehype-a11y.mjs`, `rehype-faq.mjs`): prima `rm -rf node_modules/.astro`.
3. Controlli sulla build (porta libera a scelta):
   ```bash
   python3 -m http.server 4411 -d dist >/dev/null 2>&1 &
   SITO_BASE=http://localhost:4411 npm run axe -- /pagina-1 /blog/<slug>      # zero errori, 390 e 1366 px
   SITO_BASE=http://localhost:4411 npm run larghezza -- /pagina-nuova         # nessuno scorrimento; a 1920 circa 1360 px
   pkill -f "http.server 4411"
   ```
   `axe` esce con 1 se trova errori: correggili tutti. `larghezza` serve per pagine nuove e cambi di impaginazione.
4. Conoscenza nello stesso commit (skill `aggiorna-conoscenza`), poi dalla radice: `node sito/scripts/controllo-conoscenza.mjs` (deve dire "tutto a posto").
5. Commit con le righe di attribuzione del **promemoria della sessione corrente** (mai copiate da un brief o da un commit vecchio); `git push -u origin <ramo>`.

## 2. PR
Solo REST (GraphQL non disponibile):
```bash
gh api repos/praticheflaiano/Varie/pulls -f title="<titolo in italiano>" -f head="claude/<tema>-AAAA-MM-GG" -f base="nuova-grafica-info" -f body="$(cat <file-descrizione>.md)"
```
Descrizione: cosa cambia per chi visita il sito, pagine toccate, esito build/axe, cose che Antonio deve decidere.

## 3. Unione: la fa Antonio
Dal 28/11/2026 l'unione da parte di Claude (`gh api -X PUT .../merge`) è bloccata: non provarci. Aspetta la notifica o controlla:
`gh api repos/praticheflaiano/Varie/pulls/<numero> --jq .merged`. Codice non unito = codice che non va online.

## 4. Deploy di produzione (dopo l'unione)
1. Sha e dimensione dei due file, da ricalcolare ogni volta:
   `sha1sum vault/riferimenti/vercel-produzione/build.sh vault/riferimenti/vercel-produzione/vercel.json && wc -c vault/riferimenti/vercel-produzione/build.sh vault/riferimenti/vercel-produzione/vercel.json`
2. Vercel `create_deployment` con i file per sha (parametri esatti in `dettagli.md`). Se `vercel.json` è cambiato (sha nuovo) prima caricalo con `upload_file` e aggiorna la riga in `vault/riferimenti/vercel-produzione/LEGGIMI.md`.
3. Mai `gitSource` (fallisce: il progetto non ha `sito/` come radice). Mai un semplice redeploy dopo un cambio dei rimandi: riusa il `vercel.json` vecchio.
4. Il deploy impiega 3-6 minuti: stato con `get_deployment` fino a `READY`; se `ERROR` leggi i log di build e avvisa.

## 5. Verifica online
Un ciclo **in background** che cerca un testo nuovo della pagina ogni 20 s (più fitto = 403 del firewall Vercel per qualche minuto). Comando in `dettagli.md`. Poi `npm run axe` e `larghezza` anche sull'indirizzo vero se la pagina è nuova:
`SITO_BASE=https://praticheflaiano.it npm run axe -- /pagina-nuova`.

## 6. Avvisare i motori
1. **IndexNow** (Bing e altri) con le pagine toccate, indirizzi canonici senza barra finale: comando in `dettagli.md`; risposta attesa 200 o 202.
2. **Search Console**: prima controlla con l'ispezione di Zernio (skill `domande-persone`): se la pagina è già su Google e letta dopo la pubblicazione, la richiesta non serve (26/12/2026: 4 pagine nuove su 4 indicizzate da sole entro un giorno). Altrimenti richiesta di indicizzazione dal browser integrato (Antonio è già collegato: mai inserire password). Quota circa 10 richieste in 24 ore a finestra mobile, condivisa tra sessioni: prima le pagine nuove e le più cercate; le altre vanno nell'attività programmata del giorno dopo. Passi in `dettagli.md`.

## 7. Fine
- Resoconto ad Antonio in italiano semplice: cosa è online, link, cosa resta da fare.
- Stato dei lavori nel documento del progetto claude.ai (`claude/stato-attuale.md`); decisioni nuove anche in `claude/decisioni-antonio.md`.

## Trappole
- I `redirects` di `sito/astro.config.mjs` sono pagine con meta refresh (200 + noindex), non 301: i rimandi veri vanno in `vault/riferimenti/vercel-produzione/vercel.json`.
- Header di `sito/vercel.json` (CORS di `/api/*`, `X-Robots-Tag` di `/riservata`) non esistono in produzione.
- `/api/naspi/analyze-document` in produzione è un rewrite verso domandedisoccupazione.it (sezione `rewrites` del vercel.json di produzione).
- Lancia gli script npm dalla cartella `sito/`: `astro.config.mjs` e `BaseLayout.astro` usano percorsi relativi alla cartella corrente.
- `/cerca` non funziona con `npm run dev` (l'indice Pagefind nasce con la build): provalo sulla build servita.
