---
name: squadra-agenti
description: Usa quando un lavoro sul sito praticheflaiano.it si divide in parti indipendenti da affidare a più sotto-agenti in parallelo (gruppi di articoli, ottimizzazione SEO per argomenti, pagine nuove, guide NASpI, revisioni dei fatti). Dice come dividere, come preparare worktree e porte, quali brief usare (cartella modelli/) e come integrare e controllare il risultato.
---

# Lavorare con una squadra di agenti

Chi coordina (tu) divide, scrive i brief, controlla i diff, integra, fa build, PR e deploy. Gli agenti non fanno mai push, PR, unione o deploy.

## Quando dividere
- Almeno 3 parti che toccano **file diversi** e non dipendono l'una dall'altra (es. 6 gruppi di articoli per tema, 3 pagine nuove).
- Una sola regola: **un file = un agente**. Due agenti sullo stesso file si sovrascrivono (`vault/lessons/2026-04-race-condition-agent.md`). File condivisi (`sito/src/data/ricerca-sinonimi.ts`, `sito/src/consts.ts`, `sito/src/pages/prezzi.astro`, `docs/aggiornamenti-programmati.md`, `CLAUDE.md`): li tocca solo chi coordina, alla fine, con quanto gli agenti hanno scritto nel resoconto.
- Lavori piccoli (1-2 articoli) o con limite d'uso vicino: in serie, non in parallelo. Ogni agente consuma quota: meglio 3-6 agenti che 15.

## Due modi di lavorare
| | A. Stesso checkout | B. Worktree (copia per agente) |
|---|---|---|
| Quando | testi in `content/`, report, file di conoscenza | pagine `.astro`, componenti, stili: servono build e axe |
| L'agente | modifica solo i suoi file; niente git, build, deploy | build e axe nella sua copia, server sulla sua porta, UN commit |
| Chi coordina | `git diff` per agente, poi build unica | integra i rami, poi build unica |

## Preparare i worktree (modo B, comandi dalla radice del repo)
```bash
git fetch origin nuova-grafica-info
git worktree add -b claude/<tema>-<agente>-AAAA-MM-GG ../wt-<agente> origin/nuova-grafica-info
cp -al sito/node_modules ../wt-<agente>/sito/node_modules    # collegamenti, niente download
rm -rf ../wt-<agente>/sito/node_modules/.astro                # cache del content layer: mai condivisa
```
Porte: una per agente (4411, 4412, 4413…), chi coordina usa 4400. Ogni agente spegne il suo server (`pkill -f "http.server <PORTA>"`).

## Scrivere i brief
1. Parti da un modello in `.claude/skills/squadra-agenti/modelli/` e sostituisci TUTTI i segnaposto `{{...}}`; in testa incolla `modelli/_regole-comuni.md`.
2. Nel brief: obiettivo, elenco esatto dei file dell'agente (`{{FILE_TUOI}}`), dati di partenza (query di Search Console, fonti già verificate), cosa consegnare.
3. Mai scrivere nel brief prezzi, contatti o orari: il brief rimanda a `sito/src/pages/prezzi.astro` e `sito/src/consts.ts`.
4. Righe di attribuzione dei commit (`{{ATTRIBUZIONE}}`): copiale dal promemoria della sessione corrente, mai da un brief o commit vecchio.
5. Data di oggi assoluta: `{{DATA}}` nel formato 28/11/2026, `{{DATA_ISO}}` nel formato 2026-11-28 (frontmatter e nomi dei file).
6. Le regole di `.claude/rules/` si caricano da sole quando l'agente apre un file che corrisponde; il brief dice comunque di leggere `CLAUDE.md` e la rule del suo percorso.

| Modello | Per cosa |
|---|---|
| `modelli/_regole-comuni.md` | blocco comune da mettere in testa a ogni brief |
| `modelli/articoli-nuovi.md` | scrivere uno o più articoli nuovi (modo A) |
| `modelli/seo-domande.md` | ottimizzare un gruppo di articoli/pagine con le query di Search Console (modo A) |
| `modelli/pagine-sito.md` | pagine, componenti o navigazione in una copia del repo (modo B) |
| `modelli/guida-naspi.md` | trasferire una guida dal portale domandedisoccupazione.it (modo A) |
| `modelli/revisore-fatti.md` | incarico per l'agente `revisore-fatti` (sola lettura) |

## Integrare
1. Aspetta tutti i resoconti; leggili e annota file toccati, fonti nuove, dati lasciati fuori, decisioni per Antonio.
2. Controlla che ognuno abbia toccato solo i suoi file: `git status --short` (modo A) o `git -C ../wt-<agente> show --stat HEAD` (modo B).
3. Leggi i diff (`git diff -- <file>`): niente prezzi fuori da /prezzi, niente slug cambiati, niente link a `info.praticheflaiano.it`, fonti con URL.
4. Modo B: ramo di integrazione da `origin/nuova-grafica-info`, poi `git merge --no-ff claude/<tema>-<agente>-AAAA-MM-GG` per ogni agente (o `git cherry-pick <sha>`); i conflitti li risolvi tu.
5. File condivisi (ricerca, registro, conoscenza), copertine mancanti (`python3 sito/scripts/genera-og-card.py <file.md>`), revisione dei fatti sugli articoli nuovi (agente `revisore-fatti`).
6. Build unica e controlli sulla versione integrata, poi skill `pubblica-sito`.
7. Pulizia: `git worktree remove ../wt-<agente>` e `git branch -D claude/<tema>-<agente>-AAAA-MM-GG` dopo l'integrazione; nessun server rimasto acceso (`pgrep -af http.server`).

## Trappole
- Agente fermo o "Stream idle timeout": se ha già lavorato, riprendilo con SendMessage ("riepiloga dove sei e finisci"); se i dati erano tutti nel brief, scrivi tu il file. Non rilanciare da zero un agente che ha già fatto progressi (`vault/lessons/2026-04-stream-timeout-recovery.md`).
- Limite d'uso dell'organizzazione raggiunto a metà: le modifiche fatte restano; controlla i file a metà prima di integrare e dillo ad Antonio (meglio "non ho finito" che una revisione saltata).
- Playwright: `waitUntil: 'load'` più 2 s di attesa, mai `networkidle` (GA e Pagefind non lo fanno mai arrivare).
- Un agente che corregge un file "suo" ma condiviso con un altro gruppo rompe il lavoro dell'altro: in caso di dubbio scrive la modifica nel resoconto invece di farla.
- Tipo `revisore-fatti` non disponibile nell'Agent tool (sessioni cloud, 15/12/2026): agente `general-purpose` che legge prima `.claude/agents/revisore-fatti.md` e lo segue in sola lettura (`vault/lessons/2026-12-controllo-mensile-strumenti.md`).
- Chi coordina è a sua volta un sotto-agente (18/12/2026): lì lo strumento Agent può mancare, quindi niente squadra e niente `revisore-fatti`. Si lavora in serie, gli articoli nuovi restano `status: draft`, l'elenco dei dati con le fonti va in `reviews/AAAA-MM-GG-fatti-<tema>-elenco-per-revisore.md` e la PR si apre come bozza: la revisione la lancia la sessione principale.
- Il resoconto finale è l'unico output che arriva a chi coordina: chiedi sempre file toccati, fonti con URL, esito build/axe, cose da decidere.
