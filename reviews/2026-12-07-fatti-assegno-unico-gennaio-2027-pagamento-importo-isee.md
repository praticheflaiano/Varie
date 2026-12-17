# Revisione dei fatti: Assegno unico gennaio 2027 (7/12/2026)

- File: `content/assegno-unico/2026-12-07-assegno-unico-gennaio-2027-pagamento-importo-isee.md`
- Revisore: agente indipendente (istruzioni `.claude/agents/revisore-fatti.md`), sola lettura.
- Verdetto: PUBBLICABILE CON CORREZIONI. Correzioni applicate da chi coordina il 7/12/2026, poi `status: published`.

## Errori corretti
- "Prenota l'ISEE 2027 … dal 1° gennaio 2027" → "da gennaio 2027, quando riapriamo dopo le feste" (ufficio chiuso dal 23/12/2026 al 10/01/2027, `sito/src/consts.ts`; il 1° gennaio è festivo). Stessa correzione nella sezione "Come ti aiuta".

## Attenzioni corrette
- Riga "Aumento 2027" di In breve → "Aumento a gennaio: per il 2027 non ancora comunicato; nel 2026 …" (circ. INPS 7/2026, par. 2).
- Prima rata "ultima settimana di gennaio" → con "(regola applicata nel 2026)" (msg INPS 3931/2025).
- Conguagli: "ultima settimana del mese successivo alla variazione" (msg INPS 3931/2025: conguagli nella stessa data della prima rata).
- DSU dopo il 30 giugno: la regola viene dalla circ. INPS 23 del 9/02/2022, par. 6.3 (maggiorazione dal mese di presentazione dell'ISEE), non dalla circ. 7/2026; aggiunta la fonte.

## Fonti controllate
- INPS, msg 3931 del 24/12/2025: https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/12/Circolare_15121/Allegati/16503_Messaggio-numero-3931-del-24-12-2025.pdf
- INPS, circ. 7 del 30/01/2026: https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/01/Circolare_15152/Allegati/16548_Circolare-numero-7-del-30-01-2026.pdf
- INPS, circ. 23 del 9/02/2022, par. 6.3: https://servizi2.inps.it/CircolariZIP/Circolare%20numero%2023%20del%2009-02-2022.pdf
- Calendario AUU 2027 e circolare AUU 2027 non ancora usciti al 7/12/2026: l'articolo lo dice. Nessuna percentuale di rivalutazione 2027 (i giornali citano 2,9% senza atto).
- Prezzi (ISEE gratis, Assegno unico 15/10 € ufficio, 19/15 € online) uguali a `sito/src/pages/prezzi.astro`; link interni esistenti.
