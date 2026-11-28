---
title: "Procedura: pubblicare una modifica del sito praticheflaiano.it"
type: procedura
tags: [vercel, deploy, astro, produzione, indexnow, search-console]
created: 2026-04-28
updated: 2026-11-28
related: [[riferimenti/vercel-produzione/LEGGIMI]], [[procedure/08-ottimizzazione-search-console]], [[lessons/2026-11-controllare-inventario-prima-di-creare]]
---

# Pubblicare una modifica del sito (flusso in uso da novembre 2026)

La versione di aprile 2026 di questa procedura (progetto `praticheflaiano-sito`, deploy da git, ramo main) NON vale più.

## Dove vive il sito
- Dominio: https://praticheflaiano.it (info.praticheflaiano.it rimanda con 308; mai linkarlo).
- Codice: repo `praticheflaiano/Varie`, ramo **`nuova-grafica-info`**, cartella `sito/` (Astro 5). Il ramo `main` è vecchio.
- Progetto Vercel di produzione: **`info-praticheflaiano`** (team `team_3d3wtSuFBvCDAPeG2qcEO8sx`). Non è collegato a git: dopo l'unione NON si aggiorna da solo.
- Il progetto `praticheflaiano-sito` fa solo le anteprime delle PR (commento del bot Vercel): non è la produzione.

## Passi
1. **Prima di creare**: `node sito/scripts/inventario.mjs <parola>` per non rifare pagine/articoli/strumenti che esistono (regola di Antonio 28/11/2026).
2. Ramo `claude/<tema>-AAAA-MM-GG` da `origin/nuova-grafica-info`. Lavori grandi: più agenti in worktree (`git worktree add -b ... /home/claude/wt-X origin/nuova-grafica-info`, poi `cp -al sito/node_modules` e `rm -rf .../node_modules/.astro`), un commit per agente, poi integrazione su un ramo unico.
3. Controlli: `cd sito && npm run build` (sync contenuti + astro + Pagefind); axe a 390/1366 px con lo script del progetto sulle pagine toccate (zero errori); pagine nuove anche a 1920 (contenuto ~1360 px).
4. Conoscenza: rigenera `docs/inventario-sito.md` (`node sito/scripts/inventario.mjs`) e aggiorna CLAUDE.md / vault / documenti del progetto claude.ai nello stesso commit.
5. Commit con le righe di attribuzione; `git push`; PR con `gh api repos/praticheflaiano/Varie/pulls` (REST: GraphQL non disponibile) verso `nuova-grafica-info`.
6. **Unione**: dal 28/11/2026 l'unione fatta da Claude (`gh api -X PUT .../merge`) viene bloccata dal controllo di sicurezza: la unisce Antonio su GitHub. Claude riceve la notifica dell'unione e prosegue.
7. **Deploy di produzione**: Vercel `create_deployment` con teamId `team_3d3wtSuFBvCDAPeG2qcEO8sx`, `forceNew: "1"`, `skipAutoDetectionConfirmation: "1"` e
   `requestBody: {name:"info-praticheflaiano", project:"info-praticheflaiano", target:"production", files:[{file:"build.sh", sha:"2ef953c33aa24e8a25bdb110109736bf41ba8aa7", size:341},{file:"vercel.json", sha:"4cd84090bbea7ba587088822a257701424c9f136", size:15926}]}`.
   build.sh scarica la testa di `nuova-grafica-info`. Se cambia `vercel.json` (rimandi), vedi [[riferimenti/vercel-produzione/LEGGIMI]]: va caricato il file nuovo e cambia lo sha. NON usare `gitSource` (fallisce).
8. **Verifica online**: un ciclo in background che controlla un testo nuovo della pagina ogni 20 s (non più fitto: oltre una certa frequenza il firewall Vercel risponde 403 per qualche minuto). Il deploy impiega ~3-6 minuti.
9. **IndexNow**: POST a `https://api.indexnow.org/indexnow` con host `praticheflaiano.it`, key `565a199082274f65a6e10f5bc05d81bf`, keyLocation `https://praticheflaiano.it/565a199082274f65a6e10f5bc05d81bf.txt`, urlList delle pagine toccate (canoniche senza barra finale).
10. **Search Console**: richiesta di indicizzazione dal browser integrato (vedi procedura 08); quota ~10 richieste in 24 ore a finestra mobile: se finita, aggiungere le pagine all'attività programmata del giorno dopo.
11. Resoconto ad Antonio in italiano semplice e aggiornamento del documento di progetto pertinente.
