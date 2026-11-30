# Revisione dei fatti: Percentuale di invalidità per il tumore: tabella, punti e cosa spetta
- File: content/invalidita-civile/2026-11-30-percentuale-invalidita-tumore-tabella-punti-cosa-spetta.md
- Data: 30/11/2026 (revisione indipendente, agente `revisore-fatti`, sola lettura)
- Verdetto: PUBBLICABILE CON CORREZIONI (1 errore)

## Errori (da correggere prima di pubblicare)
| Riga | Testo attuale | Correzione | Fonte (atto, data, URL) |
|---|---|---|---|
| 36 (e 9, 47) | "**3 voci generali**, uguali per ogni tipo di tumore"; meta: "le 3 voci ufficiali (11%, 70%, 100%)"; "Non c'è una percentuale diversa per ogni organo" | Riga 36: "**3 voci generali** (11%, 70%, 100%) per quasi tutti i tumori". Meta: "le 3 voci generali". Dopo riga 55 aggiungere: "La tabella ha anche due voci specifiche: linfomi linfoblastici non Hodgkin (codice 9319, 60%) e tumore di Wilms (6478, 95%)." | DM Sanità 5/2/1992, GU n. 47 del 26/02/1992, S.O. n. 43, voci 9319 "Linfomi linfoblastici (non Hodgkin)" 60% e 6478 "Tumore di Wilms" 95% (`sito/src/data/invalidita-dm-1992.json`) - https://www.gazzettaufficiale.it/atto/serie_generale/caricaDettaglioAtto/originario?atto.dataPubblicazioneGazzetta=1992-02-26&atto.codiceRedazionale=092A0771&elenco30giorni=false |

## Attenzioni (impreciso, incompleto o anno da chiarire)
| Riga | Problema | Proposta | Fonte |
|---|---|---|---|
| 41, 110 | "A Roma e provincia ... il certificato del medico è la domanda: non serve la domanda amministrativa" senza l'eccezione degli over 70 (molti malati oncologici). Chi ha 70 anni o più, con malattia cronica e perdita progressiva di autonomia certificate, deve ancora fare la domanda all'INPS entro 90 giorni | Aggiungere: "Fa eccezione chi ha 70 anni o più con una malattia cronica e una perdita progressiva di autonomia: serve ancora la domanda all'INPS entro 90 giorni dal certificato." | Messaggio INPS n. 1750 del 27/05/2026 - https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/05/Circolare_15269/Allegati/16790_Messaggio-numero-1750-del-27-05-2026.pdf ; `sito/src/data/invalidita-stati.ts` |
| 84 | "il risultato si arrotonda all'intero più vicino" presentato come regola del DM: l'arrotondamento è una scelta del calcolo del sito (il DM rimanda alla "tavola di calcolo combinato") | "Nel nostro calcolo il risultato si arrotonda all'intero più vicino." | DM 5/2/1992, prima parte, punto 3; commento in testa a `sito/src/lib/invalidita.ts` |
| 92 | Esempio "(due voci di tumore, per esempio)" poco chiaro: le tre voci sono alternative per lo stesso tumore | Togliere l'esempio o usare "per esempio due malattie del cuore"; per gli effetti delle cure basta il rimando alla riga 67 | DM 5/2/1992, prima parte, punto 3 |
| testo | "Roma" compare 11 volte (10 senza "Porta di Roma"; obbligatori solo H2 "Come ti aiuta…" e Prenota) | Togliere "Roma" almeno da riga 41 ("**La domanda**"), riga 141 ("Nelle province della riforma, Roma compresa, …") e da una delle due frasi di riga 30 o 110 | CLAUDE.md, regola 12; brief |

## Da verificare (non sono riuscito a confermarlo)
- Nessuno.

## Fonti controllate
- DM Sanità 5/2/1992, GU n. 47 del 26/02/1992, S.O. n. 43 (testo della GU in `vault/riferimenti/dm-5-2-1992/parte1.txt` e `sito/src/data/invalidita-dm-1992.json`) — codici, testi e percentuali 9322 (11%), 9323 (70%), 9325 (100%), 7221 (30%), 8006 mammectomia e 6468 pneumonectomia; nomi semplici uguali a `NOMI` di `invalidita-guida-dati.ts`; formula riduzionistica IT = IP1 + IP2 − IP1×IP2, valutazione complessiva per lo stesso organo o apparato, ±5 punti (punti 1 e 3). Esempio rifatto: 1 − (0,30 × 0,70) = 0,79 → 79% (apparati diversi) OK.
- INPS, Linee guida per l'accertamento degli stati invalidanti, pp. 119-121 (https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1444KEY-linee_guida_accertamento_degli_stati_invalidanti.pdf, copia in `vault/riferimenti/linee-guida-inps-invalidita/testo.txt`) — istotipo, TNM, cure ed esiti; remissione completa entro 2 anni; linfedema e interventi demolitivi valutati in via complessiva; nessun automatismo chemioterapia-accompagnamento (L. 508/1988); revisione entro 12 mesi se riconosciuta in terapia. Nessuna percentuale presa dalle linee guida.
- D.Lgs. 3/5/2024 n. 62, art. 6 c. 8 e art. 5 c. 1, GU n. 111 del 14/05/2024 (https://www.gazzettaufficiale.it/eli/gu/2024/05/14/111/sg/pdf, letta il 30/11/2026) — 90 giorni dalla ricezione del certificato, 15 per le patologie oncologiche, 30 per i minori; procedimento unitario.
- INPS, notizia "Riforma della disabilità: al via la terza fase sperimentale" (https://inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.02.riforma-della-disabilit-al-via-la-terza-fase-sperimentale.html) e msg n. 637 del 23/02/2026 — dal 1/3/2026 Roma tra le 40 province, il certificato introduttivo è l'unico strumento per avviare il procedimento.
- INPS, scheda Assegno mensile di assistenza (agg. 2/11/2026, letta il 30/11/2026) — 74-99%, 18-67 anni, nessuna attività lavorativa, reddito 2026 fino a 5.852,21 €, 340,71 € per 13 mensilità.
- INPS, scheda Pensione di inabilità agli invalidi civili (agg. 20/7/2026, letta il 30/11/2026) — 100%, 18-67 anni, reddito 2026 fino a 20.029,55 €, 340,71 € per 13 mensilità. Msg INPS n. 628 del 23/02/2026 (PDF) — limiti 20.029,55 € e 5.852,21 €.
- Soglie 34% (L. 118/1971 art. 2), oltre 45% (L. 68/1999 artt. 1 e 8), 67% ticket (DM Sanità 1/2/1991 art. 6), accompagnamento (L. 18/1980, scheda INPS 20/7/2026): uguali a `sito/src/lib/invalidita-benefici.ts`, già confermate in `reviews/2026-11-29-fatti-calcolo-percentuale-invalidita.md` (oggi normattiva.it non risponde a WebFetch: non aggirato).

## Note
- Link interni esistenti: `/prenota`, `/calcolo-percentuale-invalidita`, `/invalidita-104`, `/blog/riforma-disabilita-roma-certificato-introduttivo-cosa-cambia`, `/blog/legge-104-comma-1-comma-3-differenza-benefici`, `/blog/esenzione-ticket-invalidita-104-lazio-codici`.
- Pulsanti: citazioni con un solo link; `?malattia=tumore` esiste tra gli id di `CONDIZIONI`. In questo ramo il calcolo non legge ancora il parametro (lo legge `sito/src/lib/invalidita-percorso.ts`, riga 73, del ramo `claude/calcolo-invalidita-ovunque-percorso-2026-11-30`): senza quel ramo il pulsante apre il calcolo senza la malattia già scelta.
- Prezzi: nessuno. "Stima gratuita" riguarda il calcolo online, non un servizio dell'ufficio (come nelle altre guide). Contatti: nessuno. Zone (Vigne Nuove, Tufello, Bufalotta, Porta di Roma) e Municipio III uguali a `sito/src/consts.ts`; "a distanza da tutta Italia" ammesso per invalidità e 104.
- DM 94/2025 non citato (giusto: non vale per i tumori). Nessun divieto violato, linguaggio rispettoso.
- Facoltativo (FAQ riga 138): le linee guida prevedono anche la revisione entro tre anni dalla remissione se la classe è stata data per aggressività o stadio, e nessuna revisione per le neoplasie con metastasi o in terapia palliativa (p. 121).
