# Revisione dei fatti: percorso guidato di /calcolo-percentuale-invalidita

- File: `sito/src/data/invalidita-guida-dati.ts` (per la ricerca anche `sito/src/lib/invalidita-guida.ts`)
- Data: 29/11/2026
- Revisore: agente indipendente in sola lettura (istruzioni di `.claude/agents/revisore-fatti.md`)
- Fonti: DM Sanità 5/2/1992, Prima parte (`vault/riferimenti/dm-5-2-1992/parte1.txt`, righe 23-660); `sito/src/data/invalidita-dm-1992.json` (428 voci confrontate una per una con NOMI); INPS, Linee guida per l'accertamento degli stati invalidanti (`vault/riferimenti/linee-guida-inps-invalidita/testo.txt`, pp. 7, 9-12, 31-36, 39-40, 44-47, 52-54, 62-68, 72-75, 80-82, 87, 93-95, 97-98, 105-109, 111, 120-121, 133-136); `reviews/2026-11-29-fatti-calcolo-percentuale-invalidita.md` per il DM 94/2025 e la riforma.
- Verdetto: **pubblicabile con correzioni** (tutte applicate il 29/11, vedi sotto).

## Cosa è risultato corretto
- Codici: i 306 codici delle 99 condizioni esistono, nessuno è doppio e ognuno sta nella sua area. Le coppie "mano che usi di più / altra mano" sono tutte giuste. I nomi semplici sono 428 su 428.
- Le opzioni con "nota" (livelli senza voce) sono davvero senza voce: colite I-II, diverticolosi I e IV, ulcera I e IV, gastrectomia III-IV, atresia I e IV, fistola I, gastroenterostomia I e IV, megacolon I e IV, cirrosi senza complicanze, sindrome nefrosica media, diabete I-II, tetraparesi lieve.
- Soglie e criteri uguali alle fonti:
  - NYHA; clearance 80/40/20; glicata 7% e 10%; QI; CD4 500;
  - decibel a 500-1000-2000 Hz; 3-6 mesi dopo la rivascolarizzazione; 12 mesi;
  - livelli di forza, memoria, comportamento, afasia, funzione psichica e vestibolare;
  - documenti da portare per cuore, respiro, fegato, reni, diabete e tiroide, psiche, vista, tumori, malattie reumatiche.

## Errori trovati e correzioni applicate
| Dove | Problema | Correzione |
|---|---|---|
| cuore-congenito, parole | "stenosi aortica" portava solo alle voci congenite 6415/6416 | parole "… congenita"; "stenosi aortica", "insufficienza mitralica", "insufficienza aortica" nello scompenso (voci 6441-6444) |
| megacolon; 8201 | "colostomia" portava solo al megacolon; 8201 non si trovava | parole del megacolon solo "megacolon"; 8201 con parole "colostomia, ano artificiale, stomia" e nome "Ano artificiale sul fianco sinistro (colostomia, ano iliaco sinistro)" |
| nefrosica, parole | "insufficienza renale" portava alla sindrome nefrosica (fino al 90%) | parole solo "sindrome nefrosica"; nell'area reni, senza voce: insufficienza renale cronica senza dialisi non da sindrome nefrosica o glomerulonefrite |
| 1209 e ricerca | "autismo" trovava solo la 1209 (schizofrenia grave, 100%) | nome che spiega "chiusura in sé ('autismo' nel linguaggio del 1992)"; nella ricerca "autismo" non trova più la 1209 e mostra il riquadro "senza voce" con il DM 94/2025 |
| classi del digerente | perdita di peso detta "rispetto a prima" | peso misurato rispetto a quello giusto per sesso e altezza (DM, apparato digerente; linee guida p. 34) |
| diabete, commissione | criteri dello scompenso incompleti | "coma iperosmolare", "con perdita di coscienza", "solo per il diabete già curato con insulina" (linee guida p. 44) |
| tumori, commissione | "primi due anni dalla fine delle cure" | "primi due anni da quando hai raggiunto la remissione completa" (linee guida p. 120) |
| 4008 | nome che toglieva "grave, due orecchie" e restringeva l'età | "Sordità grave delle due orecchie, dalla nascita o comparsa da bambino, che ha reso difficile imparare a parlare (sordità prelinguale)" |
| 4002, 4003, 4009, 4010, 4012, 4013 | mancava "quando l'apparecchio serve" | aggiunto, anche nei nomi delle condizioni |
| 3004 | mancavano i nervi e "dai due lati" | nome completo |
| 8012, 8013 | "grave" al posto di "gravissima" | corretto |

## Attenzioni corrette
- Nomi più fedeli:
  - 6441-6444 e la loro condizione ("malattia del muscolo o delle valvole del cuore con scompenso");
  - 4001, 4007, 4201-4204, 7002, 9101, 1210, 5102, 6603, 7210, 7321, 9310, 6411;
  - opzione del ginocchio (rigido o instabile);
  - opzioni dell'ictus ("così debole che non riesco a sollevare il braccio o la gamba"), con le linee guida p. 53 tra le fonti.
- Parole rischiose:
  - tolte: "artrite" (generica), "sedia a rotelle", "tracheostomia", "tremore", "tunnel carpale", "sbalzi d'umore", "aortica" e "mitrale" (generiche);
  - rese specifiche: gotta, talassemia, linfoma, fibrosi polmonare;
  - aggiunte senza voce: gotta senza grave danno ai reni, talassemia minor, tunnel carpale (con rimando alla lesione del mediano), celiachia e lesioni dei legamenti con rimando alle voci vicine.
- Braccia: avviso che per il braccio dell'altra mano la commissione toglie da 1 a 5 punti, mentre la stima usa il valore pieno (DM, apparato locomotore).
- Riquadro "Porta sempre": fonte solo linee guida p. 7.
- Udito: "in un periodo di almeno un anno"; audiometria con l'impianto cocleare spento.
- Epilessia: documentazione di cure e crisi, senza "diario".
- Apparato riproduttivo: istologico solo se l'intervento era per un tumore (linee guida p. 120); per la mastectomia, documenti su ricostruzione o protesi (p. 108).
- Ricerca: le parole fino a 4 lettere si confrontano a parola intera ("doc" non trova più "endocrino", "les" non trova "lesione").

## Da verificare (scelte del sito, segnalate)
- **Disturbo bipolare.** Resta tra le malattie senza voce propria: la tabella del 1992 non lo nomina. La condizione si chiama "Disturbi ciclotimici (dell'umore)", senza collegarla al bipolare.
- **DM 94/2025.** Gli avvisi dicono "la valutazione di base usa i criteri del DM 94/2025": così non contraddicono l'eccezione per chi ha 70 anni o più, che segue ancora la procedura di prima (messaggio INPS n. 1750 del 27/05/2026).
- **Esiti delle cure dei tumori.** L'avviso ora dice "possono avere voci proprie: la commissione decide se valutarle insieme al tumore".
- **Soglia della sordità grave.** La Prima parte del DM dice 245 dB; le voci 4004/4005 e le linee guida (p. 93) dicono 275 dB. Il sito usa 275, come la voce. Da confermare sulla stampa (S.O. n. 43, p. 27).
- **Abbinamenti interpretativi.** Il DM descrive tre livelli, ma la tabella ha due voci: Parkinson lieve e medio alla 7348, sindrome cerebellare lieve e media alla 2008, pneumonectomia con insufficienza lieve alla 6468.

## Suggerimenti applicati
- Linguaggio:
  - "disabilità intellettiva (nella tabella: ritardo mentale)" per 1004 e 1009;
  - "Nevrosi isterica (termine della tabella del 1992)";
  - "Endoreattiva (legata anche a eventi della vita)" per la depressione.
- Testi:
  - cerebellare: "anche con qualche difficoltà o caduta";
  - demenza grave: "dipende da altri per le necessità di ogni giorno";
  - scoliosi: opzione "curve più piccole" senza voce;
  - domanda sulla forza: "Quanto è debole la parte colpita?";
  - Holter: "se l'hai fatto";
  - viso: 12 mesi (18-24 nei bambini);
  - nomi spiegati per coloboma e spondilolisi.

## Non applicati
- "Se la lente che servirebbe non è tollerata, la commissione aggiunge 5 punti" (vista): da verificare sul testo prima di scriverlo.
- Spiegazioni di altre parole tecniche (procidenza, colecisto-digiunostomia, "vertigine ben sistematizzata", "plurisettimanale"): restano con il nome della tabella.
