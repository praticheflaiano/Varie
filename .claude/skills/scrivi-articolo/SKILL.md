---
name: scrivi-articolo
description: Usa quando devi scrivere un articolo nuovo per il blog di praticheflaiano.it o aggiornare uno esistente (novità INPS o Agenzia Entrate, scadenze, guide, risposte a domande di Search Console), dalla scelta del tema fino alla revisione indipendente dei fatti e alla pubblicazione.
---

# Scrivere o aggiornare un articolo del blog

Le regole di forma (frontmatter, struttura, pulsanti, trappole di `sync-content.mjs`) stanno in `.claude/rules/articoli.md`, che si carica da sola quando apri un file in `content/`: leggila prima di scrivere. Riferimento lungo: `docs/regole-contenuto.md` sezioni 4-bis e 4-ter. Modello da copiare: `content/naspi-disoccupazione/2026-11-26-dimissioni-online-senza-spid-come-fare.md`.

## 1. Il tema esiste già?
```bash
node sito/scripts/inventario.mjs <parola>        # pagine, calcolatori, articoli online
grep -ril "<parola>" content/ sito/src/pages/     # anche bozze e testi delle pagine
```
- Un articolo o una pagina copre già la stessa ricerca: **aggiorna quello** (sezione 6), niente doppioni.
- Due articoli si sovrappongono: rafforza quello con più impressioni e collega l'altro.
- Mai dire "manca" senza questo controllo (regola di Antonio del 28/11/2026).

## 2. Cosa cerca la gente
Se hai Search Console: query del tema negli ultimi 3 mesi (skill `domande-persone`). La ricerca con più impressioni dà l'inizio di `seo_title`; le varianti della stessa domanda diventano UN titoletto; le domande lunghe vanno nelle FAQ.

## 3. Fonti (prima di scrivere)
- Solo fonti primarie ufficiali, con numero e data dell'atto: Gazzetta Ufficiale, normattiva.it, inps.it (circolari e messaggi), agenziaentrate.gov.it, lavoro.gov.it, regione.lazio.it, comune.roma.it, ministeri. Giornali e blog fiscali servono solo a trovare l'atto.
- WebFetch rifiuta un sito: non aggirarlo (niente curl, cache, copie). Pagina ufficiale fatta in JavaScript: PDF della circolare/messaggio oppure browser integrato.
- Annota per ogni dato: valore, atto, URL. Mai importi di un anno per l'anno dopo; 730/2027 = redditi 2026.
- Dato non ancora uscito: si scrive che non è ancora ufficiale ("aggiorneremo la pagina") e si mette una riga in `docs/aggiornamenti-programmati.md`.
- Prezzi: solo quelli di `sito/src/pages/prezzi.astro`; altrimenti "ti diciamo il costo prima / preventivo su WhatsApp". Contatti, orari e zone: solo da `sito/src/consts.ts`.

## 4. Scrivere
1. File `content/<categoria>/AAAA-MM-GG-<slug>.md` (categoria = una cartella di `content/`), con `status: draft` finché la revisione non è fatta.
2. Struttura come il modello (dettagli nella rule): Ultimo aggiornamento, `## In breve` a tabella, un Prenota subito sotto, h2-domanda con risposta in una riga, `## Come ti aiuta il Centro Pratiche Flaiano a Roma`, `## Domande frequenti` con `### Domanda?`, `## Articoli correlati`. Niente avvertenze in fondo: le mette il layout.
3. "tu", frasi corte, 1.000-1.600 parole, Roma 2-3 volte e una zona di `ZONE_SERVITE`.
4. Calcolatori e PDF solo come pulsante (citazione con un solo link). Link interni relativi (`/blog/<slug>`, `/isee`…) verso pagine che esistono (controlla con l'inventario).
5. Non usare i modelli in `content/_templates/` se sono ancora in "Lei": copia il modello indicato sopra.
6. Mai inventare citazioni, recensioni o casi di clienti; mai nominare concorrenti; niente urgenze finte.

## 5. Dopo la scrittura
1. Copertina: `python3 sito/scripts/genera-og-card.py content/<categoria>/<file>.md` → controlla che esista `sito/public/og/<slug>.jpg` (serve Pillow).
2. Ricerca interna: voce in `sito/src/data/ricerca-sinonimi.ts` (parole comuni minuscole senza accenti → `/blog/<slug>`), prima della voce generica `/calcolatori` che resta in fondo.
3. Scadenze o importi annuali nell'articolo: riga in `docs/aggiornamenti-programmati.md` (quando controllare, cosa cambia, file, fonte).
4. Tema "del momento" (molto cercato questo mese): valuta una voce in `sito/src/data/domande-momento.ts` (skill `domande-persone`).

## 6. Aggiornare un articolo esistente
- Mai cambiare `slug`. `title`/`seo_title` solo con un motivo dai dati di Search Console.
- Cambi di contenuto veri: `last_updated` e la riga "**Ultimo aggiornamento: …**" con la data di oggi; correzioni di virgole no.
- Dati superati (date passate, importi nuovi): correggi con la fonte nuova in `sources`; togli la riga fatta da `docs/aggiornamenti-programmati.md` e aggiungi quella del giro successivo.
- Se l'articolo ha ancora l'avvertenza in fondo al markdown (doppia con quella del layout), toglila mentre lo tocchi.

## 7. Revisione indipendente dei fatti (obbligatoria)
1. Lancia l'agente `revisore-fatti` (non ha scritto il testo, sola lettura) con: percorso del file, elenco dei dati con le fonti che hai usato, data di oggi.
2. Salva il suo report in `reviews/AAAA-MM-GG-fatti-<slug>.md` (lo scrive chi lo chiama: l'agente non scrive file).
3. Correggi ogni ERRORE e ogni ATTENZIONE; i DA VERIFICARE si tolgono dal testo o si verificano (pagina in JavaScript: browser integrato).
4. Verdetto PUBBLICABILE (o con correzioni fatte): `status: published`. NON PUBBLICARE: resta `draft` e lo dici ad Antonio.

## 8. Controllo finale e pubblicazione
- Build e controlli della skill `pubblica-sito` (`npm run build` in `sito/`, `npm run axe -- /blog/<slug>`); nella pagina generata c'è "FAQPage" (`grep -c FAQPage sito/dist/blog/<slug>/index.html`).
- Checklist veloce: seo_title ≤60, meta 120-155 con "Roma", un solo Prenota nel testo, nessun prezzo fuori da /prezzi, nessun link a `info.praticheflaiano.it`, link interni esistenti, fonti con URL.
- Poi PR, unione di Antonio, deploy, IndexNow e Search Console: skill `pubblica-sito`.
- Più articoli insieme con agenti in parallelo: skill `squadra-agenti`, modello `.claude/skills/squadra-agenti/modelli/articoli-nuovi.md`.
- Post social sull'articolo: skill `post-social` (Facebook e Instagram solo dopo l'ok di Antonio).
