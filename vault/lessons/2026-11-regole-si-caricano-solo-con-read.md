---
title: "Lesson: le regole per cartella non si caricano se il file si legge dalla shell"
type: lesson
tags: [metodo, conoscenza, regole, agenti]
created: 2026-11-28
related: [[00-INDEX]]
severity: medio
---

# Le regole di `.claude/rules/` non si caricano se il file si legge con `cat` o `sed`

## Contesto
Il 28/11/2026 la conoscenza è stata divisa in `CLAUDE.md` corto + regole per cartella (`.claude/rules/*.md` con `paths:`). Prova a freddo con un agente nuovo su tre compiti (cambio di prezzo, FAQ in un articolo NASpI, pubblicazione).

## Cosa è successo
- `seo-locale-prezzi.md`, `layout-accessibilita.md` e `conoscenza.md` si sono caricate da sole quando l'agente ha aperto i file con lo strumento Read.
- `naspi.md` NON si è caricata: l'agente aveva letto l'articolo `content/naspi-disoccupazione/…` con `sed` nella shell.
- L'elenco dei posti dove cambiare un prezzo era incompleto (mancavano tesseramento, tag della home, `bonus.json`, title e FAQPage della pagina servizio, frasi controllate dalla pagina `.astro`).

## Correzione
- `CLAUDE.md` e il modello `_regole-comuni.md` della skill `squadra-agenti`: i file da cambiare si aprono con Read/Edit, non con la shell.
- `.claude/rules/seo-locale-prezzi.md`: prima `grep` del prezzo vecchio in `sito/src`, `sito/scripts`, `content`, poi elenco completo dei posti tipici.

## Regola
Dopo ogni cambio grosso della conoscenza, ripetere la prova a freddo con un agente piccolo (skill `aggiorna-conoscenza`).
