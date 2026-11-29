# Revisione dei dati: tabella del DM 5/2/1992 per /calcolo-percentuale-invalidita

- File: `sito/src/data/invalidita-dm-1992.json` (da `sito/scripts/tabella-invalidita.py`)
- Data: 29/11/2026
- Revisore: agente indipendente con un parser suo delle tabelle A, B e della tabella di correlazione dei codici, più 94 voci controllate sulla scansione PDF della Gazzetta stampata (S.O. n. 43 alla GU n. 47 del 26/02/1992).
- Verdetto iniziale: pubblicabile dopo 4 correzioni, tutte applicate nello script (CODICI, VALORI, TESTI, GRUPPI_GIUSTI).

## Correzioni applicate
| Voce | Prima | Dopo | Perché |
|---|---|---|---|
| 2002 Epilessia generalizzata con crisi mensili | 40-46 con nota | 46 | stampa: 46 in A (p. 46) e in B (p. 87); 40 è un errore della pagina HTML |
| 5007 Cecità monoculare, visus controlaterale 3/50-1/10 | 70-80 con nota | 71-80 | stampa: 71-80 in A (p. 39) e in B (p. 100) |
| Isterectomia totale in età fertile | 6003 | 6603 | B stampata p. 107 |
| Anchilosi delle articolazioni della mano | 7202 | 7201 | B stampata p. 83 |
| BPCO prevalente bronchite / enfisema | 6455 / 6456 | 6456 / 6457 | A stampata p. 40 e tabella di correlazione (errore della B stampata) |
| Microcefalia | 9007 | 8007 | A stampata p. 56 e tabella di correlazione |
| Gruppo "Apparato formatorio" | | "Apparato fonatorio" | sommario e intestazione p. 105 |
| Testi | mono-laterale, superio-re, sullo orecchio, muscolo cutaneo, "(*)", nomi propri minuscoli | monolaterale, superiore, sull'orecchio, muscolo-cutaneo, senza "(*)", Crohn, Wilms, Erb-Duchenne… | regola dei trattini a fine riga rifatta con l'elenco COMPOSTE |

## Conflitti veri della Gazzetta (restano con la nota "riporta due valori")
9328 trapianto cardiaco (B 71-80, A 80); 6012 sinusite con reperto RX (B 15, A 11-20); 7008 spondilolistesi (B 12, A 15); 4202 otite monolaterale (B 10, A 1-10); 6701 anodontia (B 23, A 25). 4205 sinusite con referto radiologico: solo in A (p. 59, 15%).

## Altre osservazioni
- Tabella dei deficit visivi binoculari identica alla stampa (pp. 31 e 103), simmetrica; l'ultima colonna è stampata "MENO DI 1/10" ma è "meno di 1/20" (errore di stampa).
- Udito: la tabella è solo un'immagine nella stampa (pp. 27/98); la Prima parte parla di 245 dB, le voci 4004 e 4005 di 275 dB: la pagina non dà soglie in dB.
- Modalità d'uso: ±5 punti sul risultato finale (decide la commissione); fascia senza criterio di scelta; concorso senza formula; arrotondamento non definito (la pagina arrotonda una volta, alla fine); minorazioni fino al 10% escluse solo nella valutazione con più infermità (corretto nel calcolo il 29/11).
- Codici in correlazione senza percentuale: 7416 (stesso testo della 7409) e 9318 (LAS): non sono nella tabella B stampata.
