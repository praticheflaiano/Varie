# Revisione dei fatti: Quota 64 nel 2027 e aggiornamenti della manovra (20/12/2026)

Revisione indipendente (agente `revisore-fatti`, sola lettura) su:
- `content/pensioni/2026-12-20-quota-64-pensione-anticipata-2027-requisiti.md` (nuovo)
- `content/bonus-fiscali/2026-11-12-legge-di-bilancio-2027-novita-famiglie-pensionati.md`
- `content/pensioni/2026-11-12-rivalutazione-pensioni-2027-aumento-gennaio-fasce.md`
- `content/pensioni/2026-11-12-requisiti-pensione-2027-vecchiaia-anticipata.md`
- `content/assegno-unico/2026-12-03-fondo-valore-nuovi-nati-2027-100-euro-salvadanaio-inps.md`

## Verdetto del revisore
NON PUBBLICARE finché non si chiudono i "da verificare" e due errori; poi PUBBLICABILE CON CORREZIONI.

## Errori segnalati e cosa è stato fatto
| Segnalazione | Esito |
|---|---|
| Art. 28 c. 3 DL 4/2019 non è la regola sul cumulo con i redditi (è il monitoraggio INPS); la regola di Quota 100 è l'art. 14 c. 3 | Corretto: nel testo "regola simile a Quota 100 (art. 14, comma 3)"; in `sources` l'art. 28 c. 3 descritto come monitoraggio richiamato dal comma 9 dell'art. 51-bis |
| Link a Quota 64 da articoli pubblicati mentre Quota 64 era in bozza | Quota 64 passato a `status: published` nella stessa PR |

## Attenzioni e correzioni fatte
- "porta una nuova uscita" → "Il Governo propone".
- Data degli emendamenti: ora "pubblicato nel Bollettino della Commissione Bilancio del 16 dicembre 2026" (data scritta sulla pagina ufficiale dell'emendamento).
- "Prima rata" → "Decorrenza"; "Lavoro vietato" → "pensione non cumulabile con redditi da lavoro".
- Tolta la frase "rischi di perdere la pensione per quell'anno" (non è nel testo): "lo chiarirà l'INPS".
- "Restano salve le norme che già prevedono requisiti più favorevoli" (testo della norma).
- Cumulo: "se non sei già titolare di una pensione in una di queste gestioni".
- Vecchiaia: 67 anni e 1 mese nel 2027, 67 anni e 3 mesi dal 2028.
- FAQ anticipata contributiva con i requisiti 2027 (64 anni e 1 mese, 20 anni e 1 mese).
- Calcolo approfondito: "a pagamento: il costo te lo diciamo prima" (come /prezzi).
- Rivalutazione: intestazione "fasce della manovra (emendamento di dicembre)".
- Fondo nuovi nati: date portate al 20/12/2026; per il 4.67 scritto "non sappiamo ancora se sarà nel testo finale".
- Legge di bilancio: tolta dalle fonti la lettera i) (sanità) non usata nel testo; condoni: "Se a Roma hai ancora una domanda di condono aperta…".

## "Da verificare" chiusi da chi scrive
WebFetch non apre gli URL di documenti.camera.it (troppo lunghi). Il 20/12/2026 il testo è stato letto per intero con il browser integrato:
- emendamento del Governo 34.03 (Bollettino 16/12/2026): art. 51-bis commi 1-10 e lettere f), g), i) confermati come scritti;
- emendamento 4.67, lettera c): nuovo comma 4 dell'art. 58, lettera i-bis all'art. 14 c. 1 del D.Lgs. 117/2026 (versamenti fino a 1.000 euro di genitori, parenti entro il 3° grado e affini entro il 2°, fino ai 18 anni); chi l'ha presentato e se è approvato non risulta: il testo lo dice;
- emendamento dei relatori 119.050 (Bollettino 17/12/2026): art. 119-bis commi 1-3 come scritti;
- scheda A.C. 3174-bis (aggiornata 20/12/2026 alle 05:30): "In corso di esame in Commissione". Per questo nessun articolo dice che gli emendamenti sono approvati.

## Difetti vecchi segnalati (non corretti in questa PR)
Secondo Prenota in elenco ("in ufficio o in videochiamata") e FAQ in grassetto invece di `###` in legge di bilancio, rivalutazione e requisiti; "In breve" a 3 colonne nella guida alla legge di bilancio; frase "controllo dei requisiti gratuito" nei requisiti 2027 da allineare a /prezzi; telefoni ripetuti nel testo.

## Riscontri di stampa (solo conferma, non fonte)
Edotto 18/12/2026, Quotidiano.net 15/12/2026, Orizzonte Scuola 15/12/2026: stessi requisiti, date ed esclusioni.
