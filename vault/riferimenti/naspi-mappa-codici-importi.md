---
title: "Riferimento: NASpI 2026 - codici UNILAV, importi, scadenze, requisiti"
type: riferimento
tags: [naspi, inps, codici-cessazione, importi, scadenze]
created: 2026-04-29
updated: 2026-11-28
---

# NASpI 2026: codici UNILAV, importi, requisiti

Riferimento di aprile 2026 per chi scrive contenuti NASpI. Corretto il 28/11/2026 (riduzione del 3%). Gli importi in vigore stanno in `sito/src/naspi/constants.ts` (fonte unica, aggiornata ogni gennaio): i valori qui sotto vanno riverificati sulla circolare INPS dell'anno prima di riusarli, come la tabella dei codici UNILAV. Dal 25/11/2026 le guide NASpI vivono su praticheflaiano.it (rule `.claude/rules/naspi.md`).

## Codici cessazione UNILAV → diritto NASpI

Dati raccolti dal Decreto Direttoriale Min. Lavoro 2024 (codici cessazione UNILAV) + INPS Circolare 94/2015.

| Codice | Tipologia | Quando | NASpI |
|---|---|---|---|
| **1A** | Licenziamento giustificato motivo oggettivo (riorganizzazione, soppressione posto, crisi) | Datore recede per cause economiche | Si |
| **1S** | Licenziamento GMO con conciliazione preventiva (imprese > 15 dip.) | Stesso 1A ma con tentativo conciliazione ITL | Si |
| **1B** | Licenziamento giusta causa o giustificato motivo soggettivo (disciplinare) | Inadempimento del lavoratore | Si |
| **1H** | Licenziamento con offerta conciliativa (art. 6 D.Lgs. 23/2015) | Datore offre somma esente in luogo di causa | Si |
| **1L** | Cessazione contratto a termine alla scadenza | Fine naturale CTD | Si |
| **1Q** | Cessazione apprendistato | Fine periodo formativo o recesso datore | Si (no ticket licenziamento) |
| **1N** | Recesso datore in periodo di prova (codice storico) | Datore interrompe la prova | Si |
| **1T, 1V** | Recesso datore in prova (codici 2024+, varianti) | Stesso 1N - varianti | Si |
| **1C** | Dimissioni volontarie | Recesso del lavoratore | **NO** (salvo eccezioni) |
| **1G** | Risoluzione consensuale | Accordo tra le parti | **NO** (salvo conciliazione protetta) |
| **1D, 1E** | Dimissioni per giusta causa o periodo protetto maternita | Lavoratore recede per inadempimento datore | **Si** |
| **1J** | Pensionamento | Lavoratore matura diritti pensione | NO |
| **1F** | Decesso del lavoratore | - | NO (per definizione) |
| **1Z** | Altre cause non involontarie | Causale residuale | NO |

**Eccezioni "1C dimissioni" che NON precludono NASpI**:
- **Giusta causa** documentata (mancato pagamento stipendi, contributi non versati, mobbing, demansionamento, trasferimento illegittimo, molestie, cessione azienda non comunicata) - art. 2119 c.c. + Cass. consolidate
- **Periodo protetto maternita** (entro il 1° anno del bambino) - art. 55 D.Lgs. 151/2001
- **Risoluzione consensuale in conciliazione protetta** presso ITL (Ispettorato Territoriale del Lavoro)
- **Risoluzione consensuale per rifiuto trasferimento** in sede oltre 50 km

## Importi NASpI 2026 (rivalutati +1,4% ISTAT 2025)

Fonte: INPS, parametri NASpI ufficiali 2026.

| Parametro | Valore 2026 |
|---|---|
| **Soglia retributiva di riferimento** | 1.456,72 € lordi/mese |
| **Massimale mensile lordo** | 1.584,70 € |
| **Aliquota base** | 75% della retribuzione media |
| **Aliquota eccedenza** (sopra soglia) | 25% della differenza |
| **Riduzione** | -3% al mese dal 6° mese di fruizione (151° giorno); dall'8° mese (211° giorno) se alla data della domanda hai almeno 55 anni (circ. INPS 2/2022) |
| **Stima tassazione separata** (a fini calcolo netto) | 23% |

## Requisiti accesso NASpI

| Requisito | Specifiche |
|---|---|
| **Stato di disoccupazione involontario** | Codici cessazione 1A/1B/1S/1H/1L/1N/1Q/1T/1V/1D/1E (vedi tabella sopra) |
| **Settimane di contributi** | Almeno **13** nei 4 anni precedenti la cessazione |
| **Termine domanda** | **68 giorni** dalla data di cessazione |
| **DID (Dichiarazione Immediata Disponibilita)** | Acquisita d'ufficio con domanda NASpI |
| **Stretta 2025-2026** | Se nei 12 mesi precedenti hai dato dimissioni volontarie da rapporto a indeterminato, le 13 settimane vanno maturate dopo (L. 207/2024) |

## Durata NASpI

- 1 mese di indennita ogni 2 settimane di contribuzione
- **Massimo 24 mesi** (104 settimane)
- Riduzione del 3% al mese dal 6° mese (151° giorno), dall'8° mese (211° giorno) con almeno 55 anni alla data della domanda (circ. INPS 2/2022; logica in `sito/src/naspi/calculations.ts`)

Esempi:
- 26 settimane contributi → 13 mesi NASpI
- 52 settimane → 26 mesi → cap 24 mesi
- 13 settimane → 6,5 mesi (= 6 mesi e 15 giorni)

## Ticket licenziamento (a carico datore)

Per ogni licenziamento di dipendente a tempo indeterminato che dia diritto a NASpI.

| Anno | Importo |
|---|---|
| **2026** | ~41% del massimale NASpI per anno di anzianita (max 3 anni) |
| Doppio | Licenziamento collettivo |
| Esente | Apprendisti, cessazioni contratti a termine, pensionamento, decesso |

Non incide sul lavoratore.

## Scadenze critiche per il lavoratore

| Scadenza | Cosa | Sanzione mancato rispetto |
|---|---|---|
| **68 giorni dalla cessazione** | Presentare domanda NASpI | NASpI **non spetta piu** |
| **15 giorni dall'accoglimento NASpI** | Iscriversi a SIISL e firmare PAD | -25% mensilita / -1 mensilita / decadenza |
| **Convocazioni CPI / GOL** | Presentarsi a tutte | Stessa scala sanzioni SIISL |
| **Dichiarazione redditi** | Comunicare all'INPS i redditi attesi (autoimpiego) | Sospensione NASpI |

## Anticipo NASpI per autoimpiego (NOVITA 2026)

- Si puo chiedere se: hai gia percepito **almeno 1 mensilita NASpI** + presenti la domanda **entro 30 giorni** dall'avvio attivita autonoma
- Importo: **NASpI residua** (mensilita non ancora erogate)
- **Modalita 2026**: 70% all'accoglimento + 30% al **6° mese** se i requisiti sono mantenuti (Messaggio INPS 1215/2026)
- Restituzione proporzionale se l'attivita cessa prima del 6° mese o si torna a lavoro subordinato

## DIS-COLL (per ex co.co.co.)

Trattamento parallelo a NASpI per i collaboratori coordinati e continuativi:
- **Durata massima**: 6 mesi (vs 24 mesi NASpI)
- **Soglia contributiva**: requisiti diversi (3 mesi di contribuzione nell'anno)
- **Importi**: simili NASpI ma proporzionati alla diversa durata
- **Stesso meccanismo SIISL e PAD**

## Cosa costa da noi

Solo quello che è scritto in `sito/src/pages/prezzi.astro` (fonte unica dei prezzi; per esempio il SIISL fatto dall'ufficio è a pagamento anche se la domanda NASpI è gratis). Qui non si tengono elenchi di prezzi.

## Pagine NASpI

La vecchia strategia "due siti" (mappa sul sito principale, dettaglio sul portale) è superata dalla decisione del 25/11/2026: guide e strumenti NASpI si spostano su praticheflaiano.it e il portale rimanda pagina per pagina. Pagine e articoli che esistono oggi: `node sito/scripts/inventario.mjs naspi`. Le pagine del portale (`/obblighi/cpi`, `/guida/...`, `/news/...`) non sono pagine di questo sito.

## Aggiornamento di questo riferimento

Questo file va rivisitato:
- A inizio anno (rivalutazione ISTAT, modifiche LdB)
- Quando INPS emette nuove circolari/messaggi rilevanti
- Quando il Min. Lavoro modifica i codici UNILAV

## Vedi anche

- `.claude/rules/naspi.md`
- `sito/src/naspi/constants.ts`
- File originale al sito principale: `sito/src/utils/categories.ts` definizione categoria `naspi-disoccupazione`
