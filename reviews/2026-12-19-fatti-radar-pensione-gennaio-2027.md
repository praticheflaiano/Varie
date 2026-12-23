# Revisione dei fatti: radar del 19/12/2026 (pensione gennaio 2027 e aggiornamenti collegati)
- Revisore: agente indipendente che segue `.claude/agents/revisore-fatti.md` (non ha scritto i testi)
- Data: 19/12/2026
- Verdetto: **PUBBLICABILE** (nessun errore; 7 attenzioni, tutte sistemate)

## File controllati
- content/pensioni/2026-12-07-pensione-gennaio-2027-data-pagamento-cedolino.md
- content/pensioni/2026-11-10-cedolino-pensione-novembre-dicembre-2026-come-leggerlo.md
- content/730-redditi/2026-12-15-scadenze-gennaio-2027-roma-isee-colf-canone-rai.md
- sito/src/pages/pagamenti-inps.astro, sito/src/data/domande-momento.ts
- content/invalidita-civile/2026-11-11-riforma-disabilita-roma-certificato-introduttivo-cosa-cambia.md
- content/pensioni/2026-11-27-assegno-sociale-2026-importo-requisiti-domanda.md
- content/imu-tributi-locali/2026-11-08-imu-saldo-16-dicembre-2026-roma.md

## Fonti (testo integrale letto il 19/12/2026)
- INPS, notizia del 18/12/2026 "Pensionati: il cedolino di pensione di gennaio 2027": valuta 4/1 Poste e 5/1 banche (salvo legge di bilancio 2027); calendario 2027 (1/2, 1/3, 1/4, 3/5, 1/6, 1/7, 2/8, 1/9, 1/10, 2/11, 1/12); 1,4% definitivo 2026 senza conguaglio; 3,2% provvisorio 2027; conguagli IRPEF; addizionali 2026 in 11 rate; contanti fino a 1.000 € netti; prestazioni non rivalutate e non tassate.
- INPS, Messaggio n. 4258 del 18/12/2026 e notizia "Assegno sociale: nuova funzionalità nel servizio".
- INPS, notizia del 18/12/2026 "Certificato medico introduttivo: precisazione sull'invio dei dati socioeconomici".
- INPS, Circolare n. 126 del 18/12/2026 (DM MEF 14/12/2026, GU 291 del 15/12/2026: interessi legali 3,40% dal 1/1/2027).
- Giorni della settimana 2027 ricalcolati: tutti giusti. Esempi di conguaglio (14.300, 26.000, 11.700 € l'anno) coerenti con la regola dei 18.000 € e 100 €.

## Attenzioni e correzioni fatte
| Punto | Correzione |
|---|---|
| "si arriva a lunedì 4 e martedì 5" sembrava dedurre il 4 dalla regola del secondo giorno bancabile | ora "l'INPS paga lunedì 4 alle Poste e martedì 5 in banca" |
| FAQ: "unici mesi che non partono dall'1" ignorava gennaio | "Da febbraio in poi…" |
| eIDAS solo nella frase iniziale | aggiunto anche al passo 2 |
| domande-momento senza la riserva sulla legge di bilancio | aggiunta |
| IMU: i giorni del 2026 hanno il tasso 2026 | aggiunto "per i giorni del 2026 vale il tasso del 2026" (senza valore, non verificato) |
| Riforma disabilità: elenco delle prestazioni più preciso della fonte e concetto ripetuto | "prestazioni economiche (pensione, assegno, indennità di accompagnamento)"; tolto il punto elenco doppio |
| Tabella INPS da febbraio con un solo numero (cella unica Poste/banche) | tenuto "stesso giorno alle Poste e in banca": la tabella ha un solo valore per mese |

## Da verificare
- Legge di bilancio 2027 ancora non in Gazzetta al 19/12/2026 (ricerca web del radar: nessuna pubblicazione; GU non raggiungibile da questo ambiente).
