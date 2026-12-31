---
paths:
  - "content/**/*.md"
  - "sito/src/lib/*.mjs"
  - "sito/scripts/sync-content.mjs"
  - "sito/src/content.config.ts"
  - "sito/src/layouts/ArticleLayout.astro"
  - "sito/src/utils/{articles,categories}.ts"
  - "sito/src/pages/blog/**"
---
# Articoli del blog

Si carica quando lavori su: articoli e modelli in `content/`, `sync-content.mjs`, plugin markdown di `sito/src/lib/`, `ArticleLayout.astro`, pagine `/blog`.

Procedura completa: skill `scrivi-articolo`. Riferimento lungo: `docs/regole-contenuto.md` (sezioni 4-bis e 4-ter).
Modello da copiare: `content/naspi-disoccupazione/2026-11-26-dimissioni-online-senza-spid-come-fare.md`; modelli vuoti in `content/_templates/`.

## Prima di scrivere
- `node sito/scripts/inventario.mjs <parola>`: se il tema c'è già (articolo o pagina) aggiorna quello invece di crearne uno nuovo. Un articolo per intenzione di ricerca.
- Parti dalle query di Search Console del tema (skill `domande-persone`).
- Fonti (decisione 28/11/2026): un dato si pubblica solo con una fonte primaria ufficiale (Gazzetta Ufficiale, norme, circolari e messaggi INPS, provvedimenti e risoluzioni AdE, ministeri, Regione, Comune), con link in `sources`. Giornali e blog fiscali servono solo a trovare la fonte primaria.
- Se WebFetch rifiuta un sito, non aggirarlo. Una pagina ufficiale pubblica fatta in JavaScript si può leggere con il browser integrato (oppure usa il PDF della circolare o del messaggio).
- Mai importi o scadenze di un anno per l'anno dopo; anno d'imposta ≠ anno della dichiarazione (730/2027 = redditi 2026). Dato non ancora ufficiale: scrivilo in chiaro ("l'INPS non l'ha ancora comunicato, aggiorneremo la pagina").
- Ogni scadenza o dato annuale nuovo: riga in `docs/aggiornamenti-programmati.md` nello stesso commit.

## Frontmatter (schema in `sito/src/content.config.ts`: se sbagli la build si ferma)
- File `content/<categoria>/AAAA-MM-GG-<slug>.md`; la categoria è una delle 13 cartelle di `content/`.
- `title` ≤120 caratteri. `seo_title` ≤60 (tetto 65 dello schema), inizia con le parole della ricerca con più impressioni. `meta_description` 120-155 con "Roma".
- `slug` in kebab-case. Mai cambiare lo slug, `title` o `seo_title` di un articolo esistente senza un motivo dai dati di Search Console (lo slug mai).
- `last_updated` ≥ `date` e uguale alla riga "**Ultimo aggiornamento: …**" sotto il titolo.
- `tags`: da 1 a 8, liberi, in minuscolo (nessuna lista chiusa).
- `type`: `informativo`, `scadenza`, `guida` o `novita`. `deadline` solo con una scadenza vera (dopo la data l'articolo scende in fondo agli elenchi).
- `image: "/og/<slug>.jpg"` e `image_alt`; copertina con `python3 sito/scripts/genera-og-card.py <file.md>` (1200x630 in `sito/public/og/`).
- `status: published` solo dopo la revisione indipendente dei fatti (agente `revisore-fatti`). `draft` resta fuori dal sito; `ready` va già online.

## Struttura (come il modello)
1. `# Titolo`, riga **Ultimo aggiornamento**, introduzione di 2-3 frasi in "tu" con Roma.
2. Facoltativo negli articoli più cercati: paragrafo "**Domanda?** risposta in una riga" prima di "In breve".
3. `## In breve`: tabella a 2 colonne (`| | |`), 4-7 righe di risposte dirette. Mai `### In breve` né `> **In breve**`.
4. Subito sotto: un pulsante Prenota, es. `> [Prenota: …](/prenota): nel nostro ufficio a Roma Vigne Nuove.` ("o a distanza" solo per i servizi dell'elenco in `.claude/rules/seo-locale-prezzi.md`; mai "videochiamata" per ISEE e RED). È l'unico Prenota nel testo: se ce n'è uno più in basso, spostalo qui (controllo del 7/12/2026: mancava in maternità, congedo parentale e bando assegni di frequenza). Il 20/12/2026 (ok di Antonio) tolti da 50 articoli il secondo Prenota e gli elenchi di telefono e WhatsApp (li mette il layout) e messe con `###` le FAQ in grassetto di 30 articoli; da allora `sync-content.mjs` avvisa nella build se un articolo pubblicato ha più o meno di un Prenota o FAQ in grassetto.
5. Sezioni h2 scritte come domande; la prima frase sotto ognuna risponde da sola (≤30 parole, dato chiave in grassetto).
5-bis. Articoli più letti (17/12/2026, richiesta di Antonio): subito dopo "In breve" `sync-content.mjs` inserisce il riquadro "servizio collegato" (servizi utili a chi legge, pulsante WhatsApp o canale). Articoli e testi in `PAGINE` e `GRUPPI` di `sito/src/data/servizio-collegato.mjs`; `categoria: false` toglie il riquadro di categoria (`INLINE_CTA`) quando non c'entra; con il canale il layout non ripete `AvvisamiWhatsApp` in fondo. Pagine `.astro`: `<ServizioCollegato />`. Serve "## In breve" seguito da un'altra sezione (se manca la build avvisa). Nessun prezzo nel riquadro. Documenti online (Antonio, 24/12/2026: "collega il servizio a tutti gli articoli inerenti"): 26 articoli in `DOCUMENTI` dello stesso file, con `t` = domanda legata all'argomento; ogni articolo nuovo su casa, catasto, IMU, successioni, auto, protesti o imprese va aggiunto lì. Anche l'ISEE (Antonio, 24/12/2026: per chi ha immobili servono i dati catastali): link alla visura in /isee, /prenota-isee, /cosa-portare, /saldo-giacenza-mutuo-isee e negli articoli con l'elenco dei documenti; la guida ISEE 2027 si collega dopo la rimisura del 4/1/2027.
5-ter. Riquadro "Leggi anche" con 3 guide e Prenota in fondo a un articolo scelto, senza toccare il testo (31/12/2026, richiesta di Antonio): voce in `sito/src/data/box-articoli.ts`.
6. Nel testo solo i pulsanti degli strumenti pertinenti (calcolatori, PDF): nessun altro Prenota. Riquadro CTA, "Vuoi che ce ne occupiamo noi?" e Avvertenze li aggiunge il layout.
7. `## Come ti aiuta il Centro Pratiche Flaiano a Roma`: cosa facciamo, zona, link alla pagina servizio. Per i servizi che si fanno anche a distanza (elenco in `.claude/rules/seo-locale-prezzi.md`) scrivilo: "a Roma Vigne Nuove o a distanza da tutta Italia".
8. `## Domande frequenti`: 5-7 domande, ognuna `### Domanda?` seguita dalla risposta breve.
9. `## Articoli correlati`: 2-3 link `/blog/<slug>`.
10. In fondo niente avvertenze, disclaimer o firma: li mette `ArticleLayout.astro` (`Disclaimer.astro`, `WhyFlaiano.astro`). Dal 29/11/2026 nessun articolo ha più l'avvertenza scritta nel markdown (tolta da 79 articoli, decisione di Antonio): non rimetterla.
- 1.000-1.600 parole; "Roma" 2-3 volte e almeno una zona di `ZONE_SERVITE` (`sito/src/consts.ts`); prezzi solo se sono in `sito/src/pages/prezzi.astro`.

## Pulsanti e link
- Pulsante = citazione con UN solo link: `> [calcolatore del bollo auto](/calcolo-bollo-auto): sottotitolo`. Con due link resta una citazione normale.
- `sito/src/lib/remark-cta.mjs` (regex `TOOL` e `BOOK`) fa pulsanti per `/calcolo-*`, `/calcolatore*`, `/assegno-vedovanza`, file `.pdf`, `/anticipo-naspi`, `/naspi/domanda`, `/naspi/fondo-garanzia-tfr`, `/prenota`, `/prenota-isee`, `link.arcanis.it/widget/(booking|group)/…`. Non per `/quale-isee`, `/stima-pensione`, `/calcolatori`: lì resta un link (per un pulsante aggiungi l'indirizzo alla regex). Dal 30/11/2026 il pulsante accetta anche i parametri: `/calcolo-percentuale-invalidita?malattia=<id>` apre il calcolo con la malattia già aggiunta (`<id>` = id di `CONDIZIONI` in `sito/src/data/invalidita-guida-dati.ts`).
- Prenotazioni: usa `/prenota`; i link `link.arcanis.it` stanno solo in `BOOKING` di `sito/src/consts.ts`. Eccezione (Antonio, 18/12/2026; pagina propria dal 21/12/2026): negli articoli ISEE il pulsante Prenota va a `/prenota-isee`, senza parametri (la provenienza la aggiunge la pagina).
- Link interni relativi: `/blog/<slug>`, `/isee`, `/naspi`… Mai `/content/…md`, mai `info.praticheflaiano.it`, mai il portale domandedisoccupazione.it per guide già trasferite (usa `/naspi`, `/calcolo-naspi`, `/siisl`).

## Dopo
- Voce in `sito/src/data/ricerca-sinonimi.ts` (parole comuni → `/blog/<slug>`), prima della voce generica /calcolatori che resta in fondo.
- `node sito/scripts/inventario.mjs` nello stesso commit.
- Report della revisione: `reviews/AAAA-MM-GG-fatti-<slug>.md` e `reviews/AAAA-MM-GG-seo-<slug>.md` (i report vecchi non si rinominano). Mai report come commento HTML nell'articolo.
- Dopo la build la pagina dell'articolo contiene "FAQPage".

## Trappole della pipeline
- Schede degli articoli (`ArticleCard.astro`): immagine con `alt=""` e senza link suo, così il titolo è solo `title` (31/12/2026). La descrizione `image_alt` resta sulla pagina dell'articolo.
- `sync-content.mjs` (primo passo di `npm run build`) copia `content/` nella cartella `.content-mirror` di `sito/` e: toglie i commenti HTML e il `# Titolo` (l'h1 lo stampa il layout), riscrive `https://praticheflaiano.it/blog/` in `/blog/`, toglie le righe con `[DA PUBBLICARE`, cambia l'email del dominio nella casella Gmail dell'ufficio (arrivano entrambe), inserisce il riquadro `.cta-inline` di `INLINE_CTA` (scelto per categoria, contiene prezzi) prima del 3° h2.
- Se la cartella `.content-mirror` esiste, `npm run dev` legge quella: dopo aver cambiato un articolo `npm run sync-content` (in `sito/`).
- Dopo una modifica a `remark-cta.mjs`, `rehype-a11y.mjs` o `rehype-faq.mjs`: `rm -rf sito/node_modules/.astro` prima della build.
- Le FAQ le leggono due parser (`rehype-faq.mjs` per i riquadri `<details class="faq-item">`, la regex di `ArticleLayout.astro` per FAQPage): solo `### Domanda?` o `**Domanda?**` sotto `## Domande frequenti` o `## FAQ`.
- `rehype-a11y.mjs` sistema caselle `- [ ]`, tabelle scorrevoli e intestazioni vuote: non serve farlo a mano.
- Le 13 categorie sono ripetute in `content.config.ts`, `utils/categories.ts`, `INLINE_CTA` di `sync-content.mjs`, `PAG_CATEGORIE` di `data/pagamenti.ts`, cartelle di `content/` e `docs/topic-taxonomy.md`: una categoria nuova va in tutti.
- Con `SHOW_DRAFTS=true` (anteprime) si vedono anche i `draft`. Indice "In questa guida" automatico con almeno 4 h2.
