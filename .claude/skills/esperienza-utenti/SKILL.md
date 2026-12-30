---
name: esperienza-utenti
description: Usa quando devi capire come le persone usano praticheflaiano.it (scorrimento, tempo, clic, contatti, Clarity) e migliorare le pagine di conseguenza - controllo settimanale del lunedì, approfondimento mensile con le registrazioni di Clarity (il 2 del mese), registro degli esperimenti, PR "miglioramenti della settimana".
---

# Esperienza degli utenti: misurare, migliorare, rimisurare

Sistema voluto da Antonio il 7/12/2026 ("imposta tutto per migliorare il sito capendo come lo usano gli utenti"). Piano, rapporti e registro degli esperimenti: documento del progetto claude.ai `claude/esperienza-utenti.md`. Codice delle misure: `sito/src/components/layout/Analytics.astro`; parole (`/_lettura/`, `/_clic/`, Clarity, `?ufficio=1`): `docs/glossario.md`.

## Fonti
| Fonte | Come si legge | Chi copre |
|---|---|---|
| Vercel Web Analytics, progetto `info-praticheflaiano` | Vercel MCP `aggregate_pageviews` (team `team_3d3wtSuFBvCDAPeG2qcEO8sx`), `by: ["requestPath"]`, limit 100 | tutti, senza cookie |
| Clarity, storico giornaliero | repository privato `praticheflaiano/statistiche-sito` (collegalo con `add_repo`), file `riassunto-7-giorni.md` e `python3 scripts/riassunto.py --giorni 7 --json` | chi accetta i cookie |
| Clarity, sito (registrazioni, mappe, Copilot, imbuti, citazioni AI) | browser integrato, https://clarity.microsoft.com/projects/view/zpdr6tzywk/ (account Google di Antonio già collegato; mai password) | chi accetta i cookie |
| Search Console | connettore Zernio, oppure browser integrato (skill `domande-persone`) o registro in `claude/seo-search-console.md` | tutti |
| Google Analytics 4 (ricerche interne senza risultati, modulo) | browser integrato, proprietà p394712765 | chi accetta i cookie |

## Controllo settimanale (lunedì)
1. Leggi `claude/esperienza-utenti.md` (rapporti precedenti ed esperimenti aperti).
2. Settimana = lunedì-domenica appena finiti (since lunedì 00:00Z, until domenica 23:59Z). Salva in una cartella di lavoro le risposte di Vercel così come arrivano:
   - `visite.json`: senza filtro (togli tu le righe che iniziano con `/_`);
   - `lettura.json`: filtro `startswith(requestPath, '/_lettura/')`;
   - `clic.json`: filtro `startswith(requestPath, '/_clic/')`;
   - `contatti.json`: filtro `startswith(requestPath, '/_contatto/')`;
   - `clarity.json`: dal repository `statistiche-sito`, `python3 scripts/riassunto.py --giorni 7 --json` (se l'archivio è vuoto o la raccolta è ferma, dillo nel rapporto).
3. `python3 sito/scripts/esperienza.py <cartella>`: tabella delle 25 pagine più visitate con i segnali (soglie in `SOGLIE`, da calibrare dopo 4 settimane di dati; scrivi nel rapporto se le cambi).
4. Esperimenti con 14 giorni o più: confronta il numero di partenza con quello di ora; esito "tenuto" (diventa regola: aggiorna la rule o la skill giusta), "annullato" (riporta la modifica nella PR della settimana) o "da rimisurare".
4-bis. **Prenotazioni e provenienza**: nel GHL MCP (`get-calendar-events` per i calendari di `BOOKING` in `sito/src/consts.ts`) gli appuntamenti con `dateAdded` nella settimana e `createdBy.source` = `booking_widget`; per ognuno `get-contact` e leggi `attributionSource.utmContent` (pagina del clic) e `utmTerm` (pagina d'ingresso e origine, dal 19/12/2026). Tabella pagina d'ingresso → prenotazioni nel documento del progetto, mai nomi dei clienti nel repo.
5. Scegli 3-5 miglioramenti **piccoli** (tipo A) sulle pagine con più visitatori e segnali, e falli in un ramo `claude/esperienza-AAAA-MM-GG` con UNA PR "Miglioramenti della settimana" (skill `pubblica-sito`). Ogni voce della PR: pagina, segnale, modifica, numero da rimisurare.
6. Aggiungi in cima a `claude/esperienza-utenti.md`: data, tabella del punto 3 ridotta alle pagine con segnali, esiti degli esperimenti, nuovi esperimenti (data, pagina, ipotesi, numero di partenza, data della rimisura), proposte grandi (tipo B) per Antonio.
7. Messaggio ad Antonio: 4-6 righe (cosa va meglio o peggio, cosa cambia la PR con il link, decisioni che servono a lui).

### Tipi di modifica
| Tipo | Esempi | Come |
|---|---|---|
| A, piccola | risposta in una riga o pulsante Prenota più in alto; titoletto più chiaro; tabella "In breve" più corta; elemento che la gente clicca trasformato in link o pulsante; link rotto o errore JavaScript corretto; impaginazione da telefono; FAQ in più con una domanda reale | nella PR della settimana, senza chiedere prima (l'unione della PR è l'approvazione di Antonio) |
| B, grande | pagina o articolo nuovo; menu, home o percorso di prenotazione; prezzi; testi legali; spostare o togliere sezioni intere; cambiare uno slug (mai) | solo come proposta nel rapporto, si fa dopo l'ok di Antonio |
Ogni modifica rispetta le regole di sempre (`CLAUDE.md`): zero invenzioni, prezzi solo da `/prezzi`, accessibilità con axe, niente urgenze finte.

### Come leggere i segnali
- **Pochi arrivano a metà** (articoli e guide): la risposta deve stare nelle prime righe (paragrafo "**Domanda?** risposta" e "In breve"); il pulsante Prenota subito dopo "In breve".
- **Molti escono subito** (sotto 15 s): titolo e prima riga non corrispondono alla ricerca da cui arrivano (confronta con le query di Search Console della pagina) oppure la risposta è già tutta nella prima riga (normale per le date di pagamento: guarda anche i contatti).
- **Pochi contatti** su pagine molto visitate: manca un invito chiaro legato al servizio (cosa facciamo noi per quel problema) o il pulsante è sotto la piega del telefono.
- **Click di rabbia o click morti** (Clarity): guarda nella mappa dei clic quale elemento; spesso è un testo in grassetto o una riga di tabella che sembra un link.
- **Ritorni immediati**: la pagina non risponde a quello che prometteva il titolo su Google.
- **Telefono peggio del computer**: tabelle larghe, blocchi lunghi prima della risposta, pulsanti piccoli.

## Approfondimento mensile (il 2 di ogni mese, serve il computer di Antonio acceso)
Nel browser integrato, progetto Clarity `zpdr6tzywk`, ultimi 30 giorni:
1. **Mappe** (clic e scorrimento, su telefono) delle 10 pagine più visitate: dove si fermano, cosa cliccano che non è un link.
2. **Registrazioni**: 10-15, filtrate per click di rabbia, ritorno immediato, uso del calcolatore e contatto (tag `tipo_pagina`, `arrivo`, eventi `click_prenota`, `click_whatsapp`, `uso_calcolatore`). Annota per ognuna in una riga cosa è successo (mai dati personali: il testo dei campi è mascherato, non trascrivere nulla che identifichi la persona).
3. **Copilot**: chiedi un riassunto delle sessioni con problemi e delle pagine con più abbandoni.
4. **Imbuto** articolo → /prenota → `click_prenota` e **eventi intelligenti**: andamento del mese.
5. **Visibilità AI**: citazioni del sito nelle risposte di Copilot e degli altri assistenti, se il pannello è attivo.
6. **GA4**: ricerche interne senza risultati del mese (evento `search_no_results`): diventano voci di `sito/src/data/ricerca-sinonimi.ts` o articoli (skill `domande-persone`).
7. Scrivi nel documento del progetto la lista del mese (A da fare subito, B da proporre). Se il browser non risponde, rimanda l'approfondimento alla settimana dopo e dillo ad Antonio.

## Trappole
- `/_lettura/` e `/_clic/` sono a campione (1 pagina su 4, `CAMPIONE` in `Analytics.astro` e in `sito/scripts/esperienza.py`): con poche visite una pagina può non avere dati; servono almeno 40 letture per giudicare.
- Clarity vede solo chi accetta i cookie: confronta sempre con Vercel (tutti) prima di decidere.
- Le visite dell'ufficio non contano se i dispositivi hanno aperto `https://praticheflaiano.it/?ufficio=1`.
- L'API di Clarity dà solo gli ultimi 3 giorni e 10 richieste al giorno: lo storico esiste solo grazie alla raccolta giornaliera in `statistiche-sito` (4 richieste alle 04:17 UTC). Non chiamarla a mano più di 6 volte al giorno.
- Il repository `statistiche-sito` è privato: i suoi numeri non vanno copiati nel repository pubblico `Varie` (nel documento del progetto sì).
