# Revisione dei fatti: Percentuale di invalidità per il diabete: tabella, punti e cosa spetta
- File: `content/invalidita-civile/2026-11-30-percentuale-invalidita-diabete-tabella-punti.md`
- Data: 30/11/2026 (revisione indipendente, agente `revisore-fatti`, sola lettura)
- Verdetto: PUBBLICABILE CON CORREZIONI (2 errori puntuali, correzione scritta sotto)

## Errori (da correggere prima di pubblicare)
| Riga | Testo attuale | Correzione | Fonte (atto, data, URL) |
|---|---|---|---|
| 38 | "**Diabete senza complicanze** \| classi I e II: **nessuna voce** con percentuale…" | "**Diabete ben controllato** \| classi I e II (anche con le prime complicanze viste solo agli esami): **nessuna voce** con percentuale, la commissione valuta per analogia". Il diabete con insulina e controllo mediocre, con grassi alti o ipoglicemie frequenti, è senza complicanze ma ha la voce 9310 (da 51% a 60%) | DM Sanità 5/2/1992, Indicazioni, apparato endocrino (classi I-IV) e voce 9310, GU n. 47 del 26/02/1992, S.O. 43 - https://www.gazzettaufficiale.it/atto/serie_generale/caricaDettaglioAtto/originario?atto.dataPubblicazioneGazzetta=1992-02-26&atto.codiceRedazionale=092A0771&elenco30giorni=false (copia: `vault/riferimenti/dm-5-2-1992/parte1.txt`, righe 266-292) |
| 143 | "da 0% a 30% con pastiglie o insulina e senza complicanze" | "da 0% a 30% con pastiglie o insulina, compenso buono o mediocre e senza complicanze (31%-40% se con insulina sei scompensato)". Per gli adulti: vedi Attenzioni | DM Salute 10/4/2025 n. 94, allegato diabete, tab. 1 (GU n. 147 del 27/06/2025) - https://www.gazzettaufficiale.it/eli/gu/2025/06/27/147/sg/pdf; `invalidita-stati.ts`, fasce `diabete2-i` e `diabete2-ii` |

## Attenzioni (impreciso, incompleto o anno da chiarire)
| Riga | Problema | Proposta | Fonte |
|---|---|---|---|
| 40, 137, 143 | Le fasce del DM 94/2025 valgono solo per gli adulti da 18 a 67 anni. Lo dice solo la riga 98 | riga 40: "dal 1/3/2026, per gli adulti, si usano…"; FAQ 137 e 143: "A Roma, per gli adulti con diabete di tipo 2, …" | DM 94/2025, allegati punto 4.1; `invalidita-stati.ts` (`NOTA_WHODAS`) |
| 57 | "è un'altra malattia, con lo stesso nome": il nome è simile, non lo stesso | "è un'altra malattia, con un nome simile" | DM 1992, voce 9308 |
| 146 | La voce 9310 è "mediocre controllo e iperlipidemia **o** crisi ipoglicemiche frequenti": la FAQ dà solo le ipoglicemie | "con controllo mediocre e grassi alti nel sangue o ipoglicemie frequenti, nonostante la cura, la voce è da 51% a 60%" | DM 1992, voce 9310 |
| 120 | Pensione di inabilità senza l'età. Frase sull'accompagnamento senza "Per" ("L'indennità … serve in più…") | "100%: tra 18 e 67 anni, pensione di inabilità…"; "Per l'indennità di accompagnamento (551,53 €…) serve in più…" | Scheda INPS pensione di inabilità (aggiornata al 20/07/2026) |
| corpo | "Roma" compare 11 volte, troppe | Toglierne 4-5: per esempio in FAQ 137 e 143 e nell'introduzione ("A Roma e provincia" basta nella sezione dedicata) | regola del brief (più di 5-6 volte) |

## Da verificare (non sono riuscito a confermarlo)
- Nessun dato.

## Fonti controllate
- DM Sanità 5/2/1992 (GU n. 47 del 26/02/1992, S.O. 43), copia del testo della Gazzetta in `vault/riferimenti/dm-5-2-1992/`. La pagina della GU con WebFetch mostra solo l'intestazione. Confermati: voci 9308 (46%), 9309 (41-50%), 9310 (51-60%) e 9311 (91-100%), testo e percentuale uguali a `invalidita-dm-1992.json`; classi I-IV del diabete; criterio analogico per le malattie non in tabella (punto 2 c); formula riduzionistica IT = IP1 + IP2 - IP1 x IP2 (punto 3); concorso = valutazione complessiva, di norma non la somma; più o meno 5 punti (punto 1).
- Nomi semplici delle righe 54-57 uguali a `NOMI` (`invalidita-guida-dati.ts`, righe 1421-1424).
- Esempio 50% + 30%: 1 - 0,50 x 0,70 = 0,35, quindi 65%. Arrotondamento come in `invalidita.ts`: giusto.
- Linee guida INPS, pp. 44-46 (`vault/riferimenti/linee-guida-inps-invalidita/testo.txt`): HbA1c fino al 7%, tra 7% e 10% per almeno un anno, oltre il 10%, più di 3 ricoveri o più di 3 ipoglicemie gravi l'anno, "solo il diabete già in terapia insulinica"; documenti di occhi, reni, nervi, arterie e tiroide. Coerenti con `CONDIZIONI.diabete` e `AREE.ormoni`.
- DM 94/2025, allegato diabete: 5 fasce (0-30, 31-40, 41-60, 61-90, 91-100), adulti 18-67, WHODAS 40 o più. Testo uguale a `DM94` di `invalidita-stati.ts`, letto a vista sulla GU 147/2025 il 29/11/2026 (`vault/riferimenti/invalidita-casi/verifica-2026-11-29.md`, righe 47-56).
- Notizia INPS del 12/3/2026 (riletta oggi): terza fase dal 1/3/2026, Roma tra le 40 province, nuovi criteri per il diabete di tipo 2 - https://www.inps.it/content/inps-site/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.03.avviata-la-terza-fase-sperimentale-della-riforma-della-disabilit.html
- DL 19/2026, art. 7: normattiva con WebFetch non risponde (robots.txt). Il testo è confermato nella verifica del 29/11/2026, riga 47.
- INPS, messaggio 628 del 23/02/2026 (PDF, riletto oggi), tab. M.3 fascia 33: 340,71 €, limite 20.029,55 €, accompagnamento 551,53 € - https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/02/Circolare_15173/Allegati/16580_Messaggio-numero-628-del-23-02-2026.pdf
- Schede INPS rilette oggi:
  - assegno mensile (aggiornata al 2/11/2026): 74-99%, 18-67 anni, nessuna attività lavorativa, 5.852,21 €, 340,71 € per 13 mensilità;
  - pensione di inabilità (20/07/2026): 100%, 18-67 anni, 20.029,55 €, 340,71 € per 13 mensilità;
  - accompagnamento: 100% più impossibilità di camminare o di fare gli atti quotidiani, 551,53 € per 12 mensilità, senza limiti di reddito e di età.
- Soglie 34%, oltre 45%, 67% (C03, C01/C02): uguali a `invalidita-benefici.ts`, già verificate in `reviews/2026-11-29-fatti-calcolo-percentuale-invalidita.md`.

## Note
- **Pulsante della riga 61** (`/calcolo-percentuale-invalidita?malattia=diabete`): l'id `diabete` esiste in `CONDIZIONI`. Ma nel ramo `claude/guide-malattie-invalidita-2026-11-30`:
  - la regex `TOOL` di `sito/src/lib/remark-cta.mjs` non accetta `?…` (provata con node: `false`), quindi il pulsante resta una citazione con un link;
  - `InvaliditaPercorso.svelte` non legge `?malattia=`.

  Nella copia `praticheflaiano/varie` ci sono già tutte e due le cose (regex con `(\?[^#\s]*)?` e `chiaviDaRicerca` in `invalidita-percorso.ts`). Prima della PR il ramo va aggiornato con quel codice. Non è un errore del testo.
- Link interni esistenti: `/prenota`, `/invalidita-104`, `/calcolo-percentuale-invalidita` e i tre `/blog/…` correlati (tutti `published`).
- Prezzi uguali a `sito/src/pages/prezzi.astro`: primo incontro gratis, certificato del medico in sede 130 €.
- Zona (Vigne Nuove, Municipio III, Tufello, Bufalotta) uguale a `sito/src/consts.ts`. "Anche a distanza" per invalidità e 104 è ammesso (`.claude/rules/seo-locale-prezzi.md`).
- DM 94/2025 citato solo per il tipo 2, per gli adulti (riga 98) e per Roma: va bene, a parte le Attenzioni.
- Nessuna percentuale presa dalle linee guida INPS. Nessun concorrente, nessuna urgenza finta, linguaggio rispettoso.
