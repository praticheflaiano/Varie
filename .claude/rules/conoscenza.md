---
paths:
  - "CLAUDE.md"
  - "AGENTS.md"
  - ".claude/**"
  - "docs/**"
  - "vault/**"
---
# File di conoscenza

Si carica quando lavori su: `CLAUDE.md`, `AGENTS.md`, regole, skill e agenti in `.claude/`, `docs/`, `vault/`.

- Dove scrivere cosa: skill `aggiorna-conoscenza`. In breve: regola valida sempre → `CLAUDE.md` (massimo 90 righe); regola legata a cartelle → `.claude/rules/<gruppo>.md`; procedura lunga → `.claude/skills/<nome>/SKILL.md`; errore risolto → `vault/lessons/AAAA-MM-<tema>.md`; dato che scade → `docs/aggiornamenti-programmati.md`; parola interna nuova → `docs/glossario.md`.
- Ogni regola: corta, verificabile (percorso, comando o valore controllabile), con la data se è una decisione di Antonio. Non descrivere ciò che si capisce dal codice.
- Un fatto in un posto solo: contatti, orari, zone, tessera, calendari in `sito/src/consts.ts`; prezzi in `sito/src/pages/prezzi.astro`; elenchi di pagine nell'inventario. Altrove solo il rimando.
- Regole di `.claude/rules/`: sempre con frontmatter `paths:` (glob tra virgolette, relativi alla radice del repo); senza `paths` si caricano sempre (da evitare). Prima riga dopo il titolo: "Si carica quando lavori su: …". Niente `[` nei glob (`[slug].astro`): usa `**`.
- Skill: frontmatter `name` e `description` che comincia con "Usa quando…"; i dettagli in file accanto, richiamati da `SKILL.md`.
- Note per i manutentori in `CLAUDE.md`: in commenti `<!-- -->`.
- Date assolute (28/11/2026), mai "ieri" o "la settimana scorsa". Percorsi relativi alla radice del repo, mai `/home/...`.
- Repo pubblico: niente segreti, niente dati di clienti, niente ID interni sensibili (vanno bene gli ID pubblici dei progetti Vercel e la chiave IndexNow).
- Inventario e mappa del codice sono generati: non modificarli a mano (`node sito/scripts/inventario.mjs`, `node sito/scripts/mappa-codice.mjs`).
- Le attività programmate leggono `docs/regole-contenuto.md` (sezioni "4-bis" e "4-ter") e `docs/aggiornamenti-programmati.md`: non rinominare quei file né quei titoli.
- Dopo ogni modifica: `node sito/scripts/controllo-conoscenza.mjs` (percorsi citati che non esistono, CLAUDE.md troppo lungo, glob senza file).
- Commit e PR: righe di attribuzione prese dal promemoria della sessione, mai copiate da un brief vecchio.
