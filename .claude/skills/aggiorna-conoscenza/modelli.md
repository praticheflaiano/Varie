# Modelli per i file di conoscenza

Richiamato dalla skill `aggiorna-conoscenza`. Copia, sostituisci le parti tra `<>`, togli quello che non serve.

## Skill: `.claude/skills/<nome>/SKILL.md`
```markdown
---
name: <nome-della-cartella>
description: Usa quando <situazione concreta in cui serve>. <Cosa copre, in una frase.>
---

# <Titolo>

<Una riga: da quando vale, chi l'ha decisa, dove sono i dettagli (`.claude/skills/<nome>/<file>.md`).>

## Quando
- <casi>

## Passi
1. <azione> — `<comando esatto>`
2. ...

## Trappole
- <cosa va storto e come si evita>
```
Regole: corpo entro circa 120 righe; dettagli lunghi (parametri, elenchi, esempi) in file accanto richiamati dal SKILL.md; niente elenchi di prezzi o contatti (rimando a `sito/src/pages/prezzi.astro` e `sito/src/consts.ts`).

## Rule: `.claude/rules/<gruppo>.md`
```markdown
---
paths:
  - "<glob relativo alla radice del repo, tra virgolette>"
---
# <Tema>

Si carica quando lavori su: <file o cartelle, in parole>.

- <regola verificabile, una riga> (decisione di Antonio del GG/MM/AAAA, se lo è)
- Trappola: <cosa succede> → <cosa fare>
```
Controlla i glob con `node sito/scripts/controllo-conoscenza.mjs` (segnala quelli che non trovano file). Niente `[` nei glob.

## Lesson: `vault/lessons/AAAA-MM-<tema>.md`
Modello completo in `vault/template/lesson-template.md`. Versione corta accettata:
```markdown
---
title: "Lesson: <errore in poche parole>"
type: lesson
created: AAAA-MM-GG
---
# <Titolo>
- Contesto: <cosa stavi facendo>
- Sintomo: <cosa si vedeva, messaggio d'errore esatto>
- Causa: <la causa vera>
- Rimedio: <comando o modifica esatta>
- Regola che ne deriva: <una riga, scritta anche nella rule o skill giusta>
```

## Riga del registro `docs/aggiornamenti-programmati.md`
`| GG/MM/AAAA | <cosa cambia> | <file da aggiornare, con campo o riga> | <fonte da controllare> |`
