# Revisione dei fatti: Percentuale di invalidità con protesi all'anca o al ginocchio: tabella, punti e cosa spetta
- File: content/invalidita-civile/2026-11-30-protesi-anca-ginocchio-percentuale-invalidita.md
- Data: 30/11/2026
- Revisore: agente indipendente `revisore-fatti` (sola lettura, non ha scritto la guida)
- Verdetto: PUBBLICABILE CON CORREZIONI

## Errori (da correggere prima di pubblicare)
| Riga | Testo attuale | Correzione | Fonte (atto, data, URL) |
|---|---|---|---|
| 108 e 14 | "con gli importi 2026 del messaggio INPS 628 del 23 febbraio 2026"; fonte "messaggio n. 628 … (importi 2026)" | "con gli importi 2026 dell'INPS (circolare 153 del 19 dicembre 2025, allegato 2):"; in `sources` la circolare 153, allegato 2, tabella M.3 (il 628 si può togliere: nessun numero della guida viene da lì). Gli importi sono giusti, l'atto no: assegno mensile 340,71 € con limite 5.852,21 € (fasce 34-36 e 40) e pensione di inabilità 340,71 € con limite 20.029,55 € (fasce 30-32) stanno nella circolare 153. Il messaggio 628 rettifica le tabelle M.1-M.3 solo nelle righe con indennità (accompagnamento, speciale, comunicazione). Le righe dell'assegno mensile non ci sono. | INPS, circolare n. 153 del 19/12/2025, allegato 2: https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/12/Circolare_15109/Allegati/16486_Circolare-numero-153-del-19-12-2025_Allegato-n-2.pdf ; messaggio n. 628 del 23/2/2026, oggetto "Rettifica delle tabelle M.1, M.2 e M.3": https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/02/Circolare_15173/Allegati/16580_Messaggio-numero-628-del-23-02-2026.pdf |
| 17 e 124 | fonte "messaggio n. 637 del 23 febbraio 2026" senza URL; il messaggio 1750 è citato alla riga 124 ma manca in `sources` | aggiungere gli URL: msg 637 e msg 1750 (PDF) | msg 637: https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.02.messaggio-numero-637-del-23-02-2026_15175.html ; msg 1750 del 27/5/2026: https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/05/Circolare_15269/Allegati/16790_Messaggio-numero-1750-del-27-05-2026.pdf |

## Attenzioni (impreciso, incompleto o anno da chiarire)
| Riga | Problema | Proposta | Fonte |
|---|---|---|---|
| 104 | "Il calcolo del sito usa lo stesso metodo come stima" fa pensare che il sito faccia la "valutazione complessiva". Per lo stesso apparato, invece, il sito usa la formula riduzionistica. | "Il calcolo del sito, come stima, usa anche qui la formula riduzionistica." | `sito/src/lib/invalidita.ts` righe 10-12; `calcolo-percentuale-invalidita.astro` riga 105 |
| 149 | "di norma più bassa della somma": il decreto non lo dice così | "di norma non è la somma, ma un valore proporzionale alla perdita totale dell'apparato" (come riga 104) | DM 5/2/1992, Modalità d'uso, punto 3 |
| 29, 42, 120, 122, 124, 126, 128 (×2, con "Porta di Roma"), 159, 160 | "Roma" compare 10 volte, 6 tra le righe 120 e 128: ripetizione innaturale (la regola dice 2-3) | riga 120 "Come funziona con la riforma della disabilità?"; riga 124 link "riforma della disabilità"; riga 128 "nel Municipio III" senza "di **Roma**" | CLAUDE.md, regola 12 |

## Da verificare (non sono riuscito a confermarlo)
- Nessuno.

## Fonti controllate
- DM Sanità 5/2/1992 (GU n. 47 del 26/02/1992, S.O. n. 43), testo della Gazzetta in `vault/riferimenti/dm-5-2-1992/parte1.txt` e `sito/src/data/invalidita-dm-1992.json`. Le 8 voci della tabella hanno codice, testo e percentuale giusti: 7223 31-40, 7221 30, 7217 35, 7202 41, 7218 35, 7205 21-30, 7204 55, 7203 75. I nomi semplici sono uguali a `NOMI` (`invalidita-guida-dati.ts` righe 1430-1441). Confermati anche, nelle Modalità d'uso: fascia e fisso (punto 2), ±5 punti (punto 1), protesi "ben tollerate e funzionalmente efficaci" (punto 4), concorso e coesistenza con la formula (punto 3).
- Esempio della riga 99: (0,30+0,20)−0,06 = 0,44 → 44% (stesso risultato con `riduzionistico()` e `Math.round` di `invalidita.ts`).
- Linee guida INPS, p. 53 (`vault/riferimenti/linee-guida-inps-invalidita/testo.txt`): confermano il danno anatomico contro il deficit deambulatorio e di sostegno e la definizione di anchilosi e sub-anchilosi. "Cosa portare": coerente con l'area `gambe` e con `PORTARE_SEMPRE` (LG p. 7). Nessuna percentuale presa dalle linee guida.
- Scheda INPS Assegno mensile di assistenza (aggiornata al 2/11/2026): 74-99%, 18-67 anni, nessuna attività lavorativa, 5.852,21 €, 340,71 € per 13 mensilità, a 67 anni assegno sociale sostitutivo. https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.assegno-mensile-di-assistenza.html
- Scheda INPS Pensione di inabilità (aggiornata al 20/7/2026): 100%, 18-67 anni, reddito sotto 20.029,55 €, 340,71 € per 13 mensilità. https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.pensione-di-inabilit-agli-invalidi-civili.html
- Soglie 34%, oltre 45% e 67%: uguali a `invalidita-benefici.ts` (verificate in `reviews/2026-11-29-fatti-calcolo-percentuale-invalidita.md`).
- Msg INPS 1750 del 27/5/2026 (PDF, letto): over 70 con almeno una patologia cronica e il rischio di perdere l'autonomia. Per loro restano il certificato di prima e la domanda entro 90 giorni, dal 1/6/2026.
- Msg INPS 637 del 23/2/2026 (Roma dal 1/3/2026, certificato come domanda, una sola visita): confermato in `reviews/2026-11-30-fatti-percorso-calcolo-invalidita.md` e uguale a `invalidita-stati.ts` riga 266. Oggi la pagina INPS è in JavaScript e WebFetch non la legge.
- DM 94/2025: non citato, giustamente (non riguarda le protesi).

## Note
- Pulsante della riga 65: c'è un solo link e `protesi-gamba` esiste tra gli id di `CONDIZIONI` (riga 638). In questo ramo, però, la regex `TOOL` di `sito/src/lib/remark-cta.mjs` (riga 6) non accetta "?…": la citazione resta un link e non diventa un pulsante. Inoltre il calcolo non legge `?malattia=`. Le due cose ci sono nel ramo `claude/calcolo-invalidita-ovunque-2026-11-30` (worktree `varie`: `remark-cta.mjs` riga 7, `chiaviDaRicerca` in `invalidita-percorso.ts`). Pubblicare la guida dopo l'unione di quel ramo.
- Link interni esistenti: `/prenota`, `/calcolo-percentuale-invalidita`, `/invalidita-104` (pagine). Gli articoli `/blog/esenzione-ticket-invalidita-104-lazio-codici`, `/blog/riforma-disabilita-roma-certificato-introduttivo-cosa-cambia` e `/blog/legge-104-comma-1-comma-3-differenza-benefici` sono `published`.
- Prezzi uguali a `prezzi.astro` (righe 31-32): primo incontro gratis, certificato del medico 130 €, costo della pratica detto prima. Dati dell'ufficio uguali a `consts.ts`: Centro Acquisti Flaiano, Municipio III, zone. "A distanza da tutta Italia" è ammesso per invalidità e 104 (`.claude/rules/seo-locale-prezzi.md` riga 29).
- Arrotondamento: `invalidita.ts` arrotonda prima a un decimale (riga 71) e poi all'intero (riga 84). "Una volta sola" ripete il commento del codice. L'esempio non cambia.
- Nessun concorrente, nessuna urgenza finta, nessuna promessa di risultato; linguaggio rispettoso.
