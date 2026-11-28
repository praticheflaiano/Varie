---
title: "Lesson: proposto un calcolatore che esisteva già"
type: lesson
tags: [metodo, conoscenza, doppioni]
created: 2026-11-28
related: [[00-INDEX]]
severity: alto
---

# Proposto un calcolatore Assegno Unico che esisteva già

## Contesto
28/11/2026, analisi delle domande di Search Console. Nel piano ho scritto "manca un calcolatore Assegno Unico" e ho avviato un agente per crearlo. Antonio ha chiesto "sicuro che non c'è?": /calcolo-assegno-unico esisteva (circolare INPS 7/2026), era in `sito/src/data/calcolatori.ts` e c'era anche l'articolo con la tabella importi 2026.

## Causa
Ho controllato solo gli articoli (`content/*/`) e non le pagine (`sito/src/pages`) né l'elenco dei calcolatori. Le note di conoscenza non avevano un elenco unico di cosa c'è sul sito.

## Correzione (regola di Antonio, 28/11/2026)
- Prima di proporre o creare una pagina, un articolo o uno strumento: `node sito/scripts/inventario.mjs <parola>` (cerca in pagine, calcolatori e articoli) e leggere `docs/inventario-sito.md`.
- Dopo ogni modifica che aggiunge, rinomina o toglie pagine/articoli/strumenti: rigenerare `docs/inventario-sito.md` (`node sito/scripts/inventario.mjs`) nello stesso commit e aggiornare subito CLAUDE.md, il vault, i documenti del progetto claude.ai e la memoria, senza aspettare la fine del lavoro.
