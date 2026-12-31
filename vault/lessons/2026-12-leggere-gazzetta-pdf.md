---
title: "Lesson: leggere una legge lunga dal PDF della Gazzetta"
type: lesson
tags: [metodo, fonti, revisione]
created: 2026-12-31
related: [[00-INDEX]]
severity: alto
---

# Leggere una legge lunga dal PDF della Gazzetta

- **Problema (31/12/2026):** la legge di bilancio in Gazzetta è solo in PDF ("formato grafico"); WebFetch non apre l'indirizzo e nel browser le librerie esterne (pdf.js) sono bloccate.
- **Come si fa:** browser integrato sulla pagina dell'atto, poi con JavaScript `fetch` del PDF (stesso sito), `DecompressionStream('deflate')` sugli stream e testo dalle stringhe `Tj`/`TJ`. Controllare che ci siano tutte le pagine (il numero è in testa: alcune hanno il trattino diverso).
- **Errore da non rifare:** "non c'è nella legge" era falso per il bonus donne, perché avevo cercato il decreto vecchio (D.L. 60/2024) invece di quello in vigore (D.L. 62/2026). Prima di scrivere che una misura manca: prendere il numero della norma dalle `sources` dell'articolo, cercare quello e far controllare al `revisore-fatti` con fonti esterne.
