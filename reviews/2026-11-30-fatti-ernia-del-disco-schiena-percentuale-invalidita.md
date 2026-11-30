# Revisione dei fatti: Percentuale di invalidità per ernia del disco e mal di schiena: tabella, punti e cosa spetta
- File: content/invalidita-civile/2026-11-30-ernia-del-disco-schiena-percentuale-invalidita.md
- Data: 30/11/2026
- Revisore: agente indipendente `revisore-fatti` (sola lettura, non ha scritto la guida)
- Verdetto: PUBBLICABILE CON CORREZIONI

## Errori (da correggere prima di pubblicare)
| Riga | Testo attuale | Correzione | Fonte (atto, data, URL) |
|---|---|---|---|
| 103 e 14 | "con gli importi 2026 del messaggio INPS 628 del 23 febbraio 2026"; fonte "messaggio n. 628 … (importi 2026)" | "con gli importi 2026 dell'INPS (circolare 153 del 19 dicembre 2025, allegato 2):"; in `sources` la circolare 153, allegato 2, tabella M.3 (il 628 si può togliere: nessun numero della guida viene da lì). Gli importi sono giusti, l'atto no: assegno mensile 340,71 € con limite 5.852,21 € (fasce 34-36 e 40) e pensione di inabilità 340,71 € con limite 20.029,55 € (fasce 30-32) stanno nella circolare 153. Il messaggio 628 rettifica le tabelle M.1-M.3 solo nelle righe con indennità. Le righe dell'assegno mensile non ci sono. | INPS, circolare n. 153 del 19/12/2025, allegato 2: https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/12/Circolare_15109/Allegati/16486_Circolare-numero-153-del-19-12-2025_Allegato-n-2.pdf ; messaggio n. 628 del 23/2/2026, oggetto "Rettifica delle tabelle M.1, M.2 e M.3": https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/02/Circolare_15173/Allegati/16580_Messaggio-numero-628-del-23-02-2026.pdf |
| 17 e 119 | fonte "messaggio n. 637 del 23 febbraio 2026" senza URL; il messaggio 1750 è citato alla riga 119 ma manca in `sources` | aggiungere gli URL: msg 637 e msg 1750 (PDF) | msg 637: https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.02.messaggio-numero-637-del-23-02-2026_15175.html ; msg 1750 del 27/5/2026: https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/05/Circolare_15269/Allegati/16790_Messaggio-numero-1750-del-27-05-2026.pdf |

## Attenzioni (impreciso, incompleto o anno da chiarire)
| Riga | Problema | Proposta | Fonte |
|---|---|---|---|
| 52 | "Sono 10 voci, e vanno da pochi punti fino al 75%" è incompleto. Nella sezione "APPARATO LOCOMOTORE - RACHIDE" la Gazzetta elenca 12 voci: ci sono anche 8101 "Sacro e coccige assenti dalla nascita" e 8102 "Articolazione sacro-iliaca assente dalla nascita", entrambe all'80%. Il calcolo, nell'area Schiena (gruppo 7), le mostra. | "Sono 10 voci con codice da 7001 a 7010, da 6% a 75%; nella stessa sezione ci sono anche due malformazioni dalla nascita del sacro (8101 e 8102, 80%)." | DM 5/2/1992, `parte1.txt` righe 2002-2020; `invalidita-dm-1992.json`; `NOMI` righe 1499-1500 |
| 63 | 7008 "da 12% a 15%" sembra una fascia, ma non lo è. La Gazzetta dà due valori fissi diversi: 12% nella tabella per apparati e 15% in quella per fasce (nota nel json). | "12% (in un'altra tabella della stessa Gazzetta 15%)" | `parte1.txt` righe 2015 e 1461; `reviews/2026-11-29-dati-calcolo-percentuale-invalidita.md` riga 21 |
| 46-48 e 138 | Per l'ernia e la sciatica come dolore non c'è una voce: questo è giusto. Però, se l'ernia lascia un danno ai nervi, la tabella ha voci del sistema nervoso periferico: 7321 "Lesione del nervo sciatico (tronco comune)" da 21% a 30%, 7322 "Lesione del nervo sciatico-popliteo esterno" 25%, 9101 "Sindrome della cauda equina completa…" da 61% a 70%. | Dopo la riga 48: "Se l'ernia ha lasciato un danno ai nervi, per esempio al nervo sciatico (voce 7321, da 21% a 30%) o una sindrome della cauda equina (voce 9101, da 61% a 70%), la commissione può valutarlo con le voci dei nervi." | `invalidita-dm-1992.json` (gruppo "Sistema nervoso periferico"); `NOMI` righe 1549-1550, 1575 |
| 99 | "Il calcolo del sito usa lo stesso metodo come stima" fa pensare che il sito faccia la "valutazione complessiva". Per lo stesso apparato, invece, il sito usa la formula riduzionistica. | "Il calcolo del sito, come stima, usa anche qui la formula riduzionistica." | `sito/src/lib/invalidita.ts` righe 10-12; `calcolo-percentuale-invalidita.astro` riga 105 |
| 29, 42, 115, 117, 119, 121, 123 (×2, con "Porta di Roma"), 155 | "Roma" compare 9 volte, 6 tra le righe 115 e 123: ripetizione innaturale (la regola dice 2-3) | riga 115 "Come funziona con la riforma della disabilità?"; riga 119 link "riforma della disabilità"; riga 123 "nel Municipio III" senza "di **Roma**" | CLAUDE.md, regola 12 |

## Da verificare (non sono riuscito a confermarlo)
- Nessuno.

## Fonti controllate
- DM Sanità 5/2/1992 (GU n. 47 del 26/02/1992, S.O. n. 43), testo della Gazzetta in `vault/riferimenti/dm-5-2-1992/parte1.txt` e `sito/src/data/invalidita-dm-1992.json`. Le 10 voci della tabella hanno codice, testo e percentuale giusti: 7001 75, 7002 61-70, 7004 55, 7003 31-40, 7006 31-40, 7010 31-40, 7009 21-30, 7008 12/15, 7007 7, 7005 6. I nomi semplici sono uguali a `NOMI` (righe 1489-1498). Confermati anche: criterio analogico per le malattie non elencate (punto 2c), minorazioni fino al 10% e art. 5 del D.Lgs. 509/1988 (punto 3), formula riduzionistica (punto 3). Nella tabella non ci sono voci per ernia del disco, artrosi della colonna, mal di schiena e sciatica (`senzaVoce` dell'area `schiena`).
- Esempio della riga 94: (0,31+0,20)−0,062 = 0,448 → 44,8 → 45% (stesso risultato con `riduzionistico()` e `Math.round` di `invalidita.ts`).
- Linee guida INPS, p. 53: confermano gli esami (Rx, RMN, TAC, EMG) "criticamente esaminati", la "realtà obiettivata" e l'anchilosi. "Cosa portare": coerente con l'area `schiena` e con `PORTARE_SEMPRE`. Nessuna percentuale presa dalle linee guida.
- Scheda INPS Assegno mensile (aggiornata al 2/11/2026) e scheda Pensione di inabilità (aggiornata al 20/7/2026): 340,71 € per 13 mensilità, 5.852,21 € e 20.029,55 €, 18-67 anni (URL in `sources`, righe 15-16). Soglie 34%, oltre 45% e 67%: uguali a `invalidita-benefici.ts`.
- Msg INPS 1750 del 27/5/2026 (PDF, letto) e msg 637 del 23/2/2026: per il 637 vedi `reviews/2026-11-30-fatti-percorso-calcolo-invalidita.md`. Oggi la pagina INPS è in JavaScript e WebFetch non la legge.
- DM 94/2025: non citato, giustamente.

## Note
- Pulsante della riga 69: c'è un solo link e `schiena-bloccata` esiste tra gli id di `CONDIZIONI` (riga 791). In questo ramo, però, la regex `TOOL` di `remark-cta.mjs` (riga 6) non accetta "?…" e il calcolo non legge `?malattia=`. Le due cose ci sono nel ramo `claude/calcolo-invalidita-ovunque-2026-11-30` (worktree `varie`). Pubblicare dopo l'unione di quel ramo.
- Il link `/blog/protesi-anca-ginocchio-percentuale-invalidita` (righe 99 e 154) porta a un articolo ancora `draft`: pubblicare le due guide insieme. Gli altri link interni esistono: `/prenota`, `/invalidita-104`, `/calcolo-percentuale-invalidita` e i tre articoli `published`.
- Prezzi uguali a `prezzi.astro` (righe 31-32). Dati dell'ufficio e zone uguali a `consts.ts`. "A distanza" è ammesso per invalidità e 104.
- Arrotondamento: `invalidita.ts` arrotonda prima a un decimale (riga 71) e poi all'intero (riga 84). L'esempio non cambia.
- Nessun concorrente, nessuna urgenza finta, nessuna promessa di risultato; linguaggio rispettoso.
