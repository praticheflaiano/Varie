# Tassonomia Contenuti - Categorie e Tag

## Categorie Principali

Ogni articolo appartiene a UNA categoria principale. La categoria determina la directory di destinazione in `content/`.

| Categoria | Directory | Descrizione | Keyword principali |
|---|---|---|---|
| Dichiarazione dei Redditi | `730-redditi/` | 730, precompilato, Modello Redditi PF, CU, detrazioni nel 730 | 730, dichiarazione redditi, precompilato, modello redditi |
| IVA | `iva/` | Dichiarazione IVA annuale, LIPE, regime forfettario IVA, esoneri | iva, dichiarazione iva, partita iva, lipe |
| ISEE e DSU | `isee-dsu/` | ISEE ordinario, universitario, minorenni, sociosanitario, DSU | isee, dsu, indicatore economico, isee online |
| Bonus Fiscali | `bonus-fiscali/` | Bonus casa, ecobonus, bonus mobili, bonus verde, altri incentivi fiscali | bonus, ristrutturazione, ecobonus, incentivi |
| Assegno Unico | `assegno-unico/` | Assegno Unico Universale: requisiti, importi, domanda, maggiorazioni | assegno unico, AUU, figli, famiglia |
| NASpI e Disoccupazione | `naspi-disoccupazione/` | NASpI, DIS-COLL, domanda disoccupazione, durata, importo | naspi, disoccupazione, indennita |
| Pensioni | `pensioni/` | Vecchiaia, anticipata, opzioni vigenti (verificare anno per anno), APE | pensione, previdenza, inps, contributi |
| Invalidita Civile | `invalidita-civile/` | Riconoscimento invalidita, percentuali, accompagnamento, Legge 104 | invalidita civile, 104, accompagnamento, disabilita |
| Successioni e Volture | `successioni-volture/` | Dichiarazione di successione, voltura catastale, imposte, eredita | successione, voltura, eredita, catasto |
| IMU e Tributi Locali | `imu-tributi-locali/` | IMU, TARI, esenzioni, calcolo, aliquote | imu, tari, tributi locali, tasse casa |
| RED/INVCIV/ACCAS | `red-invciv-accas/` | Modello RED, campagna INVCIV, ACCAS/PS, verifiche INPS | red, invciv, accas, verifica redditi |
| Detrazioni e Deduzioni | `detrazioni-deduzioni/` | Spese mediche, interessi mutuo, istruzione, familiari a carico | detrazioni, deduzioni, risparmio fiscale, spese |
| Lavoro Domestico | `lavoro-domestico/` | Assunzione colf/badanti, contributi INPS, contratto, TFR | colf, badanti, lavoro domestico, contributi |

Le 13 categorie sono ripetute anche nel codice (`sito/src/content.config.ts`, `sito/src/utils/categories.ts`, `INLINE_CTA` di `sito/scripts/sync-content.mjs`, `PAG_CATEGORIE` di `sito/src/data/pagamenti.ts`): una categoria nuova va aggiunta in tutti questi posti e qui.

## Tag

I tag sono trasversali alle categorie e permettono di collegare articoli correlati.

**Tag liberi (decisione del 28/11/2026)**: da 1 a 8 per articolo (limite dello schema in `sito/src/content.config.ts`), in minuscolo, scelti come le parole che la gente cerca. Non c'è una lista chiusa: gli elenchi qui sotto sono solo esempi di tag già usati spesso. Prima di inventare un tag nuovo, riusa quello già esistente con lo stesso significato (es. `pensione` e non `pensioni-inps`).

### Tag Tematici (esempi)
- `730` - Tutto cio che riguarda la dichiarazione dei redditi modello 730
- `isee` - Articoli sull'ISEE e la DSU
- `naspi` - Indennita di disoccupazione
- `pensione` - Tematiche pensionistiche
- `invalidita` - Invalidita civile e previdenziale
- `legge-104` - Agevolazioni Legge 104/1992
- `successione` - Eredita e successioni
- `imu` - Imposta municipale propria
- `bonus` - Bonus e agevolazioni fiscali
- `assegno-unico` - Assegno Unico Universale
- `detrazioni` - Detrazioni e deduzioni fiscali
- `colf-badanti` - Lavoro domestico

### Tag Funzionali (esempi)
- `scadenza` - Articoli legati a una scadenza specifica
- `guida` - Guide passo-passo
- `novita` - Novita normative e legislative
- `documenti` - Elenchi di documenti necessari
- `faq` - Domande frequenti
- `aggiornamento` - Aggiornamento di un articolo precedente
- `inps` - Pratiche che coinvolgono l'INPS
- `agenzia-entrate` - Pratiche che coinvolgono l'Agenzia delle Entrate

### Tag Audience (esempi)
- `dipendenti` - Per lavoratori dipendenti
- `pensionati` - Per pensionati
- `famiglie` - Per nuclei familiari con figli
- `disoccupati` - Per chi ha perso il lavoro
- `proprietari` - Per proprietari di immobili

## Uso dei tag

- Le vecchie regole rigide (2-6 tag, almeno un tematico e un funzionale) sono tolte il 28/11/2026: valgono solo i limiti dello schema (1-8).
- Il sito crea una pagina `/blog/tag/<tag>` per ogni tag; oggi tutte le pagine dei tag restano fuori dalla sitemap (`TAGS_IN_SITEMAP = false` in `sito/astro.config.mjs`) e quelle con meno di 3 articoli sono noindex.
- Articoli con tag in comune sono candidati per i link interni.

## Cross-Linking

Ogni articolo deve suggerire 2-3 articoli correlati. Per identificarli:
1. Cercare articoli nella stessa categoria
2. Cercare articoli con tag in comune
3. Cercare articoli che trattano prerequisiti o approfondimenti del tema (es. un articolo su "Assegno Unico" linka a "ISEE" perche l'ISEE e necessario per l'importo)
