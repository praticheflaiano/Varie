# Revisione dei fatti: Percentuale di invalidità per infarto e malattie del cuore: tabella, punti e cosa spetta
- File: `content/invalidita-civile/2026-11-30-percentuale-invalidita-cuore-infarto-tabella-punti.md`
- Data: 30/11/2026 (revisione indipendente, agente `revisore-fatti`, sola lettura)
- Verdetto: PUBBLICABILE CON CORREZIONI (3 errori puntuali, correzione scritta sotto)

## Errori (da correggere prima di pubblicare)
| Riga | Testo attuale | Correzione | Fonte (atto, data, URL) |
|---|---|---|---|
| 142 | "da 11% a 20% se la limitazione è lieve, da 41% a 50% se è moderata, da 71% a 80% se è grave" | "da 11% a 20% se il cuore non ti limita nelle attività di tutti i giorni (I classe), da 41% a 50% se riesci a fare solo sforzi leggeri (II classe), da 71% a 80% se riesci a fare solo attività da seduto (III classe), 100% se hai disturbi anche a riposo (IV classe)". Per il DM la "lieve limitazione" è la II classe (41-50%), non la I; la "marcata limitazione" è la III | DM Sanità 5/2/1992, Indicazioni, apparato cardiocircolatorio (classi NYHA), GU n. 47 del 26/02/1992, S.O. 43 - https://www.gazzettaufficiale.it/atto/serie_generale/caricaDettaglioAtto/originario?atto.dataPubblicazioneGazzetta=1992-02-26&atto.codiceRedazionale=092A0771&elenco30giorni=false (copia: `vault/riferimenti/dm-5-2-1992/parte1.txt`, righe 189-203) |
| 127 | "il certificato del medico è la domanda. Non serve la domanda amministrativa … Per i minori e per chi ha più di 67 anni valgono regole diverse" | Aggiungere l'eccezione: "Se hai 70 anni o più e il medico certifica almeno una malattia cronica e una perdita progressiva di autonomia, si usa ancora il certificato di prima. In questo caso devi fare anche la domanda all'INPS entro 90 giorni (messaggio INPS 1750 del 27/5/2026)". Per la domanda la soglia non è 67 anni: "più di 67 anni" vale per la percentuale. Aggiungere il messaggio 1750 in `sources` | INPS, messaggio 1750 del 27/05/2026 (PDF, riletto oggi) - https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/05/Circolare_15269/Allegati/16790_Messaggio-numero-1750-del-27-05-2026.pdf; `invalidita-stati.ts`, `INFO.over70` |
| 67-70 | Nomi semplici delle voci 6441-6444 accorciati, diversi da `NOMI` | Usare i testi di `NOMI` (`invalidita-guida-dati.ts`, righe 1298-1301): 6441 "Malattia del muscolo o delle valvole del cuore con scompenso lieve: nessun limite nelle attività di tutti i giorni (I classe)"; 6442 "… con scompenso moderato: solo sforzi leggeri (II classe)"; 6443 "… con scompenso grave: solo attività da seduti (III classe)"; 6444 "… con scompenso gravissimo: disturbi anche a riposo (IV classe)" (ognuno con "Malattia del muscolo o delle valvole del cuore" all'inizio) | requisito del brief; DM 1992, voci 6441-6444 |

## Attenzioni (impreciso, incompleto o anno da chiarire)
| Riga | Problema | Proposta | Fonte |
|---|---|---|---|
| 47 | "la tabella del 1992 ha quattro voci", ma la tabella ha 5 righe (c'è anche l'angina 6001) | "ha quattro voci, più l'angina pectoris stabile:" | DM 1992, voci 6001 e 6445-6448 |
| 90, 154 | "non hanno una voce propria" (ipertensione, fibrillazione atriale): manca che la commissione le valuta comunque per analogia | aggiungere "; la commissione le valuta per analogia con malattie simili" | DM 1992, Modalità d'uso, punto 2 c) |
| 121 | Pensione di inabilità senza l'età. Frase sull'accompagnamento senza "Per" ("L'indennità … serve in più…") | "100%: tra 18 e 67 anni, pensione di inabilità…"; "Per l'indennità di accompagnamento (551,53 €…) serve in più…" | Scheda INPS pensione di inabilità (aggiornata al 20/07/2026) |
| corpo | "Roma" compare 7 volte. Una è nel titolo di un articolo correlato e due nei titoli h2: siamo al limite | Facoltativo: togliere "Roma" dall'introduzione (riga 29) | regola del brief (più di 5-6 volte) |

## Da verificare (non sono riuscito a confermarlo)
- Nessun dato.

## Fonti controllate
- DM Sanità 5/2/1992 (GU n. 47 del 26/02/1992, S.O. 43), copia del testo della Gazzetta in `vault/riferimenti/dm-5-2-1992/`. La pagina della GU con WebFetch mostra solo l'intestazione. Confermati:
  - voci 6445 (11-20%), 6446 (41-50%), 6447 (71-80%), 6448 (100%), 6001 (60%), 6441 (21-30%), 6442 (41-50%), 6443 (71-80%), 6444 (100%), 6409 (25%), 6410 (35%), 9202 (21-30%), 9201 (31-40%), 6002 (100%): codici e percentuali uguali a `invalidita-dm-1992.json`;
  - nessuna voce per l'ipertensione arteriosa né per la fibrillazione atriale;
  - voci per le malformazioni del cuore dalla nascita (6414, 6415, 6416, 6453) e per il trapianto (9328);
  - classi NYHA I-IV;
  - formula riduzionistica (punto 3), valutazione complessiva per lo stesso apparato, più o meno 5 punti (punto 1).
- Nomi semplici delle righe 51-55 e 78-82 uguali a `NOMI` (righe 1291-1308).
- Esempio 50% + 40%: 1 - 0,50 x 0,60 = 0,30, quindi 70%: giusto. Il 50% sta nella fascia 6446.
- Linee guida INPS, pp. 9-11 (`vault/riferimenti/linee-guida-inps-invalidita/testo.txt`, righe 282-392), coerenti con `AREE.cuore`:
  - frazione di eiezione all'ecocardiogramma;
  - test ergometrico, eco-stress, scintigrafia ed ECG dinamico;
  - risultati "almeno a 3-6 mesi" dalla rivascolarizzazione.
- INPS, messaggio 628 del 23/02/2026 (PDF, riletto oggi), tab. M.3 fascia 33: 340,71 €, limite 20.029,55 €, accompagnamento 551,53 € - https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/02/Circolare_15173/Allegati/16580_Messaggio-numero-628-del-23-02-2026.pdf
- Schede INPS rilette oggi:
  - assegno mensile (aggiornata al 2/11/2026): 74-99%, 18-67 anni, 5.852,21 €, 340,71 € per 13 mensilità;
  - pensione di inabilità (20/07/2026): 100%, 18-67 anni, 20.029,55 €, 13 mensilità;
  - accompagnamento: 551,53 € per 12 mensilità, senza limiti di reddito e di età.
- Notizia INPS del 12/3/2026 (riletta oggi): terza fase dal 1/3/2026, Roma tra le 40 province, il certificato medico introduttivo è "l'unico strumento necessario per avviare l'iter" - https://www.inps.it/content/inps-site/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.03.avviata-la-terza-fase-sperimentale-della-riforma-della-disabilit.html. Il messaggio 637/2026 su inps.it è una pagina in JavaScript che non si legge: è confermato sul PDF nella verifica del 29/11/2026 (`vault/riferimenti/invalidita-casi/verifica-2026-11-29.md`, riga 63).
- Soglie 34%, oltre 45%, 67% (C03, C01/C02): uguali a `invalidita-benefici.ts`, già verificate in `reviews/2026-11-29-fatti-calcolo-percentuale-invalidita.md`.

## Note
- **Pulsante della riga 59** (`/calcolo-percentuale-invalidita?malattia=coronarie`): l'id `coronarie` esiste in `CONDIZIONI`. Ma nel ramo `claude/guide-malattie-invalidita-2026-11-30`:
  - la regex `TOOL` di `sito/src/lib/remark-cta.mjs` non accetta `?…` (provata con node: `false`), quindi il pulsante resta una citazione con un link;
  - `InvaliditaPercorso.svelte` non legge `?malattia=`.

  Nella copia `praticheflaiano/varie` ci sono già tutte e due le cose. Prima della PR il ramo va aggiornato con quel codice. Non è un errore del testo.
- Il DM 94/2025 non è citato: va bene, non vale per le malattie del cuore.
- Link interni esistenti: `/prenota`, `/invalidita-104`, `/calcolo-percentuale-invalidita` e i tre `/blog/…` correlati (tutti `published`).
- Prezzi uguali a `prezzi.astro`: primo incontro gratis, certificato 130 €. Zona uguale a `consts.ts`. "Anche a distanza" è ammesso per invalidità e 104.
- Nessuna percentuale presa dalle linee guida INPS. Nessun concorrente, nessuna urgenza finta, linguaggio rispettoso.
