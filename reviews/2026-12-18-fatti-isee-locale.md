# Controllo dei fatti: ISEE di zona (18/12/2026)

Controllo fatto da chi ha scritto le modifiche, non dall'agente indipendente `revisore-fatti` (in questa sessione non era disponibile lo strumento per lanciare altri agenti). Nessun dato normativo nuovo: importi, soglie e scadenze non sono stati toccati.

| Testo nuovo | Dove | Da dove viene il fatto | Esito |
|---|---|---|---|
| ISEE gratis, in ufficio, su appuntamento | `/isee` (titolo, descrizione, prima schermata, FAQ), pagine zona, `llms.txt` | `sito/src/pages/prezzi.astro` (ISEE "Gratis"); decisione di Antonio del 7 e 17/12/2026 (solo in ufficio) | ok |
| Indirizzo, Municipio III, Centro Acquisti Flaiano | `/isee`, `llms.txt` | `CONTACT` di `sito/src/consts.ts` (letto dal codice, non copiato) | ok |
| Parcheggio gratuito nel centro acquisti e in strada | `/isee`, `llms.txt` | già scritto in `sito/src/components/zone/ZonaPage.astro` e in `/zone/caf-patronato-vigne-nuove` | ok |
| Orari e sabato chiuso | FAQ di `/isee` | `HOURS` di `consts.ts` (frase generata dal codice) | ok |
| Chiusura dal 23/12/2026 al 10/01/2027, riapertura lunedì 11/01 | FAQ di `/isee`, `llms.txt` | `CLOSURES` di `consts.ts`; la frase sparisce da sola dopo la data | ok |
| Quartieri nello stesso Municipio III | FAQ di `/isee`, domanda ISEE delle pagine zona | pagine zona esistenti (stesse frasi nelle loro FAQ) | ok |
| Lista dei documenti su WhatsApp dopo la prenotazione | FAQ di `/isee`, `llms.txt` | già scritto in `/isee`, sezione "come prenotare" | ok |
| ISEE 2027 dal 1° gennaio 2027, redditi e giacenze 2025 | pagine zona (testo già presente) | INPS, Portale unico ISEE (fonte già in `/isee`) | invariato |

Controlli: nessun "online", "a distanza" o "videochiamata" riferito a come si fa l'ISEE (resta solo la domanda "Posso fare l'ISEE in videochiamata?" con risposta no, e "prenotare online"); nessun concorrente nominato; nessun prezzo nuovo; nessuna recensione citata.
