# Revisione dei fatti: Pensione gennaio 2027 (7/12/2026)

- File: `content/pensioni/2026-12-07-pensione-gennaio-2027-data-pagamento-cedolino.md`
- Revisore: agente indipendente (istruzioni `.claude/agents/revisore-fatti.md`), sola lettura.
- Verdetto: PUBBLICABILE CON CORREZIONI. Correzioni applicate da chi coordina il 7/12/2026, poi `status: published`.

## Errori corretti
- Tolta la fonte "msg INPS 3923/2026 (perequazione definitiva 1,40%)": il msg 3923 parla di quattordicesima e importo aggiuntivo di dicembre. L'1,4% definitivo per il 2025 è all'art. 1 del DM 13/11/2026.
- Testo sull'1,40% riscritto: "1,4% (art. 1 dello stesso decreto), la stessa applicata in via provvisoria da gennaio 2026 (circ. INPS 153/2025)".
- In breve e FAQ: il 3,2% è pieno fino a 4 volte il minimo (2.447,40 € lordi al mese); il comunicato INPS dell'11/11/2026 non contiene percentuali (uscito prima del decreto).

## Attenzioni corrette
- Data di gennaio 2027: resta "nostro calcolo, non ufficiale" (Poste lunedì 4, banche martedì 5), con la spiegazione del secondo giorno bancabile e il precedente identico del 2021 (circ. INPS 148 del 18/12/2020, par. 12.1). Parere del revisore: pubblicabile come stima dichiarata; da sostituire con la data della circolare di rinnovo (riga del 22/12/2026 in `docs/aggiornamenti-programmati.md`).
- L. 190/2014, art. 1, c. 302 citata "come sostituito dalla L. 205/2017" (circ. INPS 153/2025, par. 13.1).
- "Con la legge di bilancio 2027" → "(nella legge di bilancio 2027)".

## Verifica fatta da chi coordina
- DM MEF 13/11/2026, GU SG n. 274 del 24/11/2026, testo completo letto in Gazzetta il 7/12/2026 con il browser: art. 1 "+1,4 dal 1° gennaio 2026" (anno 2025); art. 2 "+3,2 dal 1° gennaio 2027, salvo conguaglio" (anno 2026). https://www.gazzettaufficiale.it/eli/id/2026/11/24/26A06133/sg

## Fonti controllate
- INPS, circ. 153 del 19/12/2025 (par. 1, 3, 7.1, 7.2, 13.1): https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/12/Circolare_15109/Allegati/16484_Circolare-numero-153-del-19-12-2025.pdf
- INPS, circ. 148 del 18/12/2020, par. 12.1: https://servizi2.inps.it/CircolariZIP/Circolare%20numero%20148%20del%2018-12-2020.pdf
- INPS, comunicato stampa 11/11/2026: https://www.inps.it/content/dam/inps-site/it/scorporati/comunicati-stampa/2026/11/11/Comunicato_52671/Allegati/62003_cs-perequazioni-pensioni.pdf
- Calcoli dell'articolo corretti (600 → 19,20; 1.000 → 32; 1.500 → 48; 2.000 → 64). Prezzi coerenti con `sito/src/pages/prezzi.astro`; link interni esistenti.
