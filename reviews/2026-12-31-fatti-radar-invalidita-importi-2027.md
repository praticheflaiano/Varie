# Revisione dei fatti: importi 2027 invalidità civile, ciechi, sordi (circ. INPS 134/2026)
- File: 13 articoli di content/invalidita-civile/ (8 guide del 30/11, accompagnamento, ciechi e sordi, frequenza, esenzione ticket, riforma disabilità), sito/src/lib/invalidita-benefici.ts, sito/src/data/invalidita-stati.ts, sito/src/data/bonus.json, sito/src/fragments/invalidita-104.html, sito/src/pages/invalidita-104.astro, sito/src/pages/calcolo-percentuale-invalidita.astro, sito/src/pages/calcolo-pensione-casalinghe.astro
- Data: 31/12/2026 - revisore indipendente (agente generico con `.claude/agents/revisore-fatti.md`)
- Fonti: INPS circ. n. 134 del 30/12/2026, par. 3.2 e 10.3; Allegato n. 2, tabelle M (pp. 38-43), B1, L5
- Verdetto: PUBBLICABILE CON CORREZIONI → correzioni fatte

Valori verificati (2026 → 2027): pensione/assegno/frequenza 340,71 → 351,62; limite totali 20.029,55 → 20.370,06; limite parziali e frequenza 5.852,21 → 6.039,54; accompagnamento 551,53 → 556,76; ciechi assoluti 368,46 → 380,26, accompagnamento ciechi 1.064,98 → 1.089,37, indennità speciale 237,14 → 241,64; comunicazione sordi 272,13 → 274,50.

## Errori corretti
- Accompagnamento: "l'indennità sale del 2,29%" (vale per la quota perequabile) → "passa da 551,53 a 556,76 €".
- Frequenza: titolo con 340,71 € → 2027, 351,62 € (slug invariato).
- Esenzione ticket: fonte degli importi → circ. 134; intestazioni 2026 → 2027; età 67 anni e 1 mese.
- Riforma disabilità: "importi 2027 non ancora comunicati" → importi della circ. 134.
## Attenzioni corrette
- Età del passaggio all'assegno sociale: 67 anni e 1 mese dal 2027 in tutte le pagine (par. 10.3).
- invalidita-104: data e fonte circ. 134; bonus.json assegno sociale 2027 (563,72 €, 7.328,36 / 14.656,72 €).
## Aperto
- bonus.json "senza attività lavorativa" per l'assegno mensile contro art. 12-ter D.L. 146/2021 (preesistente). `eta.max` resta 67 (campo intero).
