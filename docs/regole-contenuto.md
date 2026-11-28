# Regole Contenuto - Centro Pratiche Flaiano

Riferimento dettagliato per chi scrive o aggiorna gli articoli del blog di praticheflaiano.it (CAF UNSIC / Patronato ENASC, Roma). Allineato alle decisioni del 28/11/2026.

- Le regole corte si caricano da sole quando lavori su `content/`: `.claude/rules/articoli.md`. La procedura passo per passo è nella skill `scrivi-articolo`.
- Modello da copiare: `content/naspi-disoccupazione/2026-11-26-dimissioni-online-senza-spid-come-fare.md`; modelli vuoti in `content/_templates/`.
- Dati dell'ufficio (indirizzo, telefoni, orari, zone, tessera, calendari): solo in `sito/src/consts.ts`. Prezzi: solo in `sito/src/pages/prezzi.astro`. Qui non si copiano.
- Le attività programmate leggono le sezioni 4-bis e 4-ter con questo nome: non rinominarle.

---

## 1. REGOLA ZERO: Nessuna Invenzione

Ogni articolo tratta materia fiscale o previdenziale. Un dato sbagliato può causare sanzioni, perdita di benefici o ricorsi per chi legge.

### Regole assolute
- **MAI inventare** date, importi, percentuali, scadenze, soglie di reddito, prezzi
- **MAI dare per scontato** che una norma o scadenza dell'anno precedente sia ancora valida
- **MAI citare** una legge, circolare o risoluzione senza averla letta sulla fonte ufficiale
- **MAI presentare come definitivo** un dato non confermato: scriverlo in chiaro ("in corso di definizione", "l'INPS non l'ha ancora comunicato, aggiorneremo la pagina")
- **MAI confondere** l'anno d'imposta con l'anno della dichiarazione

### Esempi concreti di errori da evitare
- ERRATO: "Nel 730/2026 si applica la nuova aliquota IRPEF al 33%"
  CORRETTO: "Il 730/2026 dichiara i redditi 2025, dove l'aliquota è ancora del 35%. La riduzione al 33% si applicherà nel 730/2027"
- ERRATO: "L'importo dell'Assegno Unico è di 199 euro" (importo dell'anno prima)
  CORRETTO: "Per il 2026 l'importo rivalutato è di X euro (Fonte: Circolare INPS n. Y del GG/MM/AAAA, con link)"
- ERRATO: "Quota 103 permette di andare in pensione a 62 anni"
  CORRETTO: verificare se Quota 103 è ancora in vigore nell'anno corrente prima di scrivere

### Cosa fare se non si verifica un dato
1. Cercarlo sulle fonti primarie ufficiali (sezione 7).
2. Se non si trova: non scriverlo, oppure scrivere in chiaro che non è ancora ufficiale. Mai segnaposto come "[DA VERIFICARE]" nel testo pubblicato.
3. Segnalarlo nel resoconto e aggiungere una riga in `docs/aggiornamenti-programmati.md` con la data in cui ricontrollare.
4. Se il revisore indipendente (`revisore-fatti`) non riesce a verificarlo: quel dato NON si pubblica.

---

## 2. Anno di Imposta vs Anno di Dichiarazione

Distinzione critica e fonte di errori frequenti:

| Modello | Periodo d'imposta | Anno presentazione |
|---|---|---|
| 730/2026 | redditi 2025 | tra aprile e settembre 2026 |
| 730/2027 | redditi 2026 | tra aprile e settembre 2027 |

Una norma che entra in vigore "dal 1 gennaio 2026" si applica ai redditi 2026, quindi nel **730/2027** (NON nel 730/2026).

**Verifica sempre**: "questa norma riguarda il periodo d'imposta [anno] o il modello dichiarativo [anno]?"

---

## 3. Stile e Tono

### Lingua
- Solo italiano.
- Sempre il **"tu"** (dal novembre 2026). Gli articoli vecchi in "Lei" si passano al "tu" quando vengono rivisti.
- Spiegare i termini tecnici tra parentesi al primo uso (es. "ISEE - Indicatore della Situazione Economica Equivalente").
- Niente anglicismi se esiste un equivalente italiano chiaro.

### Tono
- **Autorevole**: chi scrive conosce la materia
- **Empatico**: chi legge è una persona confusa dalla burocrazia
- **Rassicurante**: la pratica si può fare
- **MAI allarmistico**: "potrebbe costarti migliaia di euro" senza fonte è vietato
- **MAI promozionale aggressivo**: prima informare, poi proporre il servizio

### Formattazione
- Frasi brevi e dirette
- Paragrafi di 3-4 righe al massimo
- Elenchi puntati per documenti, requisiti, passaggi
- Tabelle per confronti o fasce di importi
- Grassetto per i termini chiave e per il dato della risposta in una riga

---

## 4. Struttura Articolo

### Frontmatter YAML obbligatorio

Lo schema che la build controlla è in `sito/src/content.config.ts`.

```yaml
---
title: "Titolo H1 con le parole che la gente cerca"          # max 120 caratteri
seo_title: "Titolo per Google"                               # max 60 caratteri (tetto 65)
slug: "slug-breve-con-keyword"                               # kebab-case, mai cambiarlo dopo la pubblicazione
date: AAAA-MM-GG
last_updated: AAAA-MM-GG                                     # >= date, uguale alla riga "Ultimo aggiornamento"
category: "una-delle-13-categorie"                           # = cartella di content/ (docs/topic-taxonomy.md)
tags: ["tag1", "tag2", "tag3"]                               # da 1 a 8, liberi, in minuscolo
meta_description: "120-155 caratteri con la risposta chiave e Roma"
author: "Redazione Centro Pratiche Flaiano"
sources:
  - "Fonte primaria con riferimento e link"
status: draft                                                # published solo dopo la revisione indipendente dei fatti
type: informativo                                            # informativo | scadenza | guida | novita
deadline: AAAA-MM-GG                                         # solo se c'è una scadenza vera
image: "/og/slug-breve-con-keyword.jpg"                      # python3 sito/scripts/genera-og-card.py <file.md>
image_alt: "Descrizione breve della copertina"
---
```

### Sezioni obbligatorie (nell'ordine del modello)
1. `# Titolo` (il layout lo stampa come h1; `sync-content.mjs` toglie quello del markdown)
2. Riga "**Ultimo aggiornamento: GG mese AAAA**"
3. Introduzione di 2-3 frasi, in "tu", con Roma
4. `## In breve` a tabella (sezione 4-bis, punto 2)
5. Subito sotto, il pulsante Prenota: `> [Prenota: …](/prenota): sottotitolo`
6. Corpo con h2 scritti come domande e risposta in una riga (sezione 4-ter)
7. `## Come ti aiuta il Centro Pratiche Flaiano a Roma`
8. `## Domande frequenti` (5-7 domande `### Domanda?`)
9. `## Articoli correlati` (2-3 link `/blog/<slug>`)

In fondo **niente** avvertenze, disclaimer o firma: li aggiunge il layout (sezione 8).

### Lunghezza
- **Obiettivo**: 1.000-1.600 parole
- Meno di 1.000: probabilmente mancano risposte che la gente cerca
- Più di 1.600: valutare di dividere in più articoli collegati tra loro (un articolo per intenzione di ricerca)

### Pulsanti e inviti (CTA)
- Nel testo al massimo **un pulsante Prenota**, subito dopo "In breve", più i pulsanti degli **strumenti pertinenti** (calcolatori, PDF). Il riquadro `.cta-inline`, "Vuoi che ce ne occupiamo noi?" e il Prenota delle Avvertenze li aggiunge il sito.
- Il pulsante è una citazione con UN solo link: `> [calcolo NASpI 2026](/calcolo-naspi): stima quanto prendi al mese.` (`sito/src/lib/remark-cta.mjs`).
- Testo dell'invito specifico per l'argomento, non generico. Esempi:
  - 730: "Prenota il tuo 730: controlliamo insieme tutte le detrazioni a cui hai diritto"
  - ISEE: "Rinnova l'ISEE senza pensieri: la DSU la inviamo noi all'INPS"
  - Successioni: "Prenota una consulenza per la successione: ti spieghiamo passo passo cosa fare"
  - IMU: "Non perdere la scadenza dell'IMU: l'F24 lo prepariamo noi"

---

## 4-bis. Struttura per Google e risposte AI (OBBLIGATORIA dal 15/11/2026)

Decisa con Antonio il 15/11/2026 dopo i dati di Search Console: gli articoli con molte impressioni in posizione 8-13 non prendevano clic. Vale per **ogni articolo nuovo o aggiornato** e, per quanto possibile, per le pagine servizio.

1. **Titolo con le parole che la gente cerca** (Search Console > Rendimento > Query): es. "ISEE 2027: quando farlo, anni di riferimento e documenti". `seo_title` max 60 caratteri (tetto 65), `meta_description` 120-155 con la risposta chiave e "Roma".
2. **Riquadro "## In breve"** subito sotto la riga "Ultimo aggiornamento" e l'introduzione: tabella a 2 colonne (`| | |`) con 4-7 righe che rispondono direttamente (quando, a chi spetta, quanto, come si chiede, cosa serve, da noi). Mai `### In breve` né `> **In breve**`. Subito dopo, il pulsante Prenota. Google e gli assistenti AI prendono le risposte da qui.
3. **Titoli delle sezioni a forma di domanda** dove possibile ("A che anno si riferisce l'ISEE 2027?").
4. **"## Domande frequenti" in fondo**, 5-7 domande come le cerca la gente, ognuna nel formato `### Domanda?` seguito dalla risposta breve. Il sito (`ArticleLayout.astro`) le trasforma da solo in dati strutturati FAQPage: dopo la build controllare che la pagina contenga "FAQPage".
5. **Dati non ancora ufficiali**: scriverlo in chiaro ("l'INPS non ha ancora comunicato…; aggiorneremo la pagina") invece di ometterlo o inventarlo.
6. **Link interni**: pagina servizio, /prenota (solo nel pulsante), articoli collegati; dalle pagine servizio (`related`) collegare l'articolo quando il tema è stagionale.
7. **Pagine servizio**: le domande vanno nell'elenco `faqs` della pagina (già trasformate in FAQPage); la prima schermata deve rispondere alla domanda principale.

## 4-ter. Domande reali e risposta in una riga (OBBLIGATORIA dal 26/11/2026)

Decisa con Antonio il 26/11/2026 dopo l'analisi di Search Console (3 mesi, 1.000 query): le pagine sono quasi tutte in posizione 6-11 con CTR vicino a zero sulle ricerche-domanda, perché Google risponde da solo (riquadri e AI). Per salire e farsi citare:

1. **Partire dai dati**: prima di scrivere o aggiornare, guardare in Search Console (Rendimento > Query, ultimi 3 mesi) le query della pagina o del tema. Le ricerche lunghe si trovano con il filtro regex `^(?:\S+\s+){5,}\S+$` (6 parole o più).
2. **Titolo SEO**: `seo_title` comincia con le parole della ricerca con più impressioni (es. "Cedolino pensione dicembre 2026: ..."). Mai cambiare lo slug di un articolo esistente.
3. **Un titoletto per ogni intenzione**: le varianti della stessa domanda ("quando si fa / quando fare / da quando si può fare l'ISEE 2027") diventano UN h2 o h3 scritto come la variante più cercata, con il punto interrogativo.
4. **Risposta in una riga**: la prima frase sotto ogni titoletto-domanda risponde da sola, in massimo ~30 parole, con il dato chiave in grassetto (data, importo, anno). Poi i dettagli. È la frase che Google e le AI citano.
5. **Ricerche di servizio** ("quanto costa ... al caf/patronato", "... vicino a me", "aperti adesso"): rispondere nelle domande frequenti con il prezzo SOLO se è in `sito/src/pages/prezzi.astro` (altrimenti preventivo su WhatsApp) e collegare la pagina servizio. Sono le ricerche che portano clienti.
6. **Ricerche stagionali ad alto volume** (es. "assegno unico dicembre 2026" 5.150 impressioni in 3 mesi, "inps cedolino pensione dicembre 2026" 4.212): aggiornare l'articolo appena esce il dato ufficiale del mese, con la data nel titolo e nella prima riga; preparare l'articolo del mese successivo prima che inizino le ricerche.
7. **Un articolo per intenzione**: niente doppioni; se due articoli si sovrappongono si rafforza quello con più impressioni e si collega l'altro. Prima di scrivere: `node sito/scripts/inventario.mjs <parola>`.
8. **Controllo mensile**: skill `domande-persone`.

## 5. SEO

### Parole chiave
- Parola chiave principale nel titolo, nel primo paragrafo e in almeno un h2, scritta come la cerca la gente (niente ripetizioni forzate)
- 2-3 varianti e ricerche lunghe dai dati di Search Console

### Meta description
- 120-155 caratteri
- Contiene la parola chiave principale e la risposta chiave
- Contiene "Roma" o "CAF Roma"

### Titoli
- Un solo h1 (lo stampa il layout dal `title`)
- Gerarchia h1 > h2 > h3 rispettata, senza salti

---

## 6. Geo-SEO Locale (OBBLIGATORIO)

Il blog deve posizionarsi per le ricerche locali su Roma e sulle zone servite (`ZONE_SERVITE` in `sito/src/consts.ts`).

### Regole obbligatorie per ogni articolo
- **"Roma"** almeno 2-3 volte nel testo (anche "a Roma", "nella Capitale")
- **Almeno una zona servita** di `ZONE_SERVITE`, di solito nella sezione "Come ti aiuta il Centro Pratiche Flaiano a Roma"
- **Meta description** con "Roma"
- **Titolo**: "Roma" se ci sta senza forzare

### Ricerche locali da coprire (esempi)
- "CAF Roma nord", "patronato Vigne Nuove", "730 Roma Municipio III", "ISEE Conca d'Oro", "CAF Porta di Roma", "patronato Tufello Montesacro"

### Dati strutturati
- Il sito genera da solo LocalBusiness (`JsonLdLocalBusiness`), Article e FAQPage: negli articoli non si scrive nessuno schema a mano.

### Contenuti iper-locali da preferire
- Aliquote IMU del Comune di Roma (non quelle generiche nazionali)
- TARI Roma con AMA come gestore
- Uffici INPS e Agenzia delle Entrate di zona

---

## 7. Fonti e Riferimenti Normativi

Regola unica (decisione del 28/11/2026): **un dato si pubblica solo con una fonte primaria ufficiale**, con link.

### Fonti primarie
- **Gazzetta Ufficiale** e normattiva.it: leggi, decreti-legge, decreti legislativi
  - Formato: "D.L. n. 48/2023, convertito con modificazioni dalla L. n. 85/2023"
- **INPS**: circolari, messaggi, pagine ufficiali di prestazioni e modulistica (inps.it)
  - Formato: "Circolare INPS n. 45 del 15/03/2026", "Messaggio INPS n. 1234 del GG/MM/AAAA"
- **Agenzia delle Entrate**: provvedimenti, risoluzioni, circolari, guide e FAQ ufficiali (agenziaentrate.gov.it)
  - Formato: "Risoluzione AdE n. 12/E del 10/02/2026"
- **Ministeri, Regione Lazio, Roma Capitale, Ispettorato del lavoro**: atti e pagine ufficiali

### Fonti secondarie
- Giornali, riviste e siti di informazione fiscale servono **solo a trovare** la fonte primaria; non si citano come fonte del dato.

### Fonti NON accettabili
- Altri blog o siti di informazione fiscale come fonte del dato
- Wikipedia, forum, social
- Frasi tipo "si sa che", "è risaputo che", "generalmente"

### Come leggere le fonti
- Se WebFetch rifiuta un sito, non si aggira.
- Una pagina ufficiale pubblica fatta in JavaScript (es. alcune pagine INPS) si può leggere con il browser integrato, oppure si usa il PDF della circolare o del messaggio.

### Linkare le fonti
Ogni riferimento normativo ha il **link cliccabile alla fonte ufficiale** nel campo `sources` (il sito le mostra in "Fonti normative") e, dove serve, nel testo.

---

## 8. Avvertenze (disclaimer)

Decisione del 28/11/2026: **negli articoli nuovi non si scrivono avvertenze, disclaimer o firma in fondo al markdown.** Le aggiunge `ArticleLayout.astro` con il riquadro "Avvertenze" (`Disclaimer.astro`, testo `DISCLAIMER` in `sito/src/consts.ts`, con la data di ultimo aggiornamento) e il riquadro "Vuoi che ce ne occupiamo noi?" (`WhyFlaiano.astro`).

Gli articoli vecchi che hanno ancora l'avvertenza scritta (doppia sulla pagina) restano così per ora: la pulizia è nella sezione "pulizie" di `docs/aggiornamenti-programmati.md`. Se si aggiorna uno di quegli articoli, si toglie l'avvertenza scritta.

---

## 9. Fiducia, Credenziali e Conversioni

### Credenziali da mostrare
Nella sezione "## Come ti aiuta il Centro Pratiche Flaiano a Roma":
- CAF **UNSIC** e Patronato **ENASC**
- Sede a Vigne Nuove, Roma (Municipio III), con le zone vicine di `ZONE_SERVITE`
- Cosa facciamo in concreto per quella pratica, e il link alla pagina servizio

### Cosa NON dire
- "Risparmia 800 euro" senza un caso documentato
- "Il 75% dei contribuenti..." senza fonte
- "Siamo i migliori..." (autoreferenziale)
- "Offerta limitata", conti alla rovescia, urgenze finte
- Nomi di concorrenti
- Prezzi o "gratis" che non sono in `sito/src/pages/prezzi.astro`

### Cosa dire invece
- "Il nostro CAF appone il visto di conformità ai sensi dell'art. 35 D.Lgs. 241/1997"
- "Siamo a Vigne Nuove, nel Municipio III, a due passi da Tufello e Porta di Roma"
- "Controlliamo con te tutte le detrazioni a cui hai diritto"

### Strategia conversioni
- **Valore gratuito prima della vendita**: ogni articolo dà informazioni complete e utili
- **Inviti specifici** per il servizio trattato, non generici
- **Prenotazione**: pulsante verso `/prenota` (mai link diretti ai calendari, che stanno in `BOOKING` di `sito/src/consts.ts`)
- **WhatsApp**: per il preventivo quando il prezzo non è pubblicato

### Testimonianze (facoltative)
- Solo con consenso scritto del cliente (GDPR)
- Formato: `> "Citazione" - Mario R., zona Roma, 2026 - Servizio: tipo pratica`
- Niente risultati specifici non verificabili

---

## 10. Collegamenti interni

### Formato dei link interni
Sempre **relativi**: `[Titolo](/blog/slug)` per gli articoli, `[ISEE](/isee)` per le pagine. (`sync-content.mjs` converte comunque i vecchi link assoluti `https://praticheflaiano.it/blog/...`.)

**MAI**:
- Percorsi del repository: `[X](/content/categoria/file.md)`
- Segnaposto: `[Titolo](link)`, `[LINK ARTICOLO]`, `[DA PUBBLICARE]`
- `info.praticheflaiano.it` o il vecchio portale domandedisoccupazione.it per guide già trasferite (usa `/naspi`, `/calcolo-naspi`, `/siisl`)

### Articoli correlati
Ogni articolo suggerisce 2-3 link interni in "## Articoli correlati". Per trovarli:
1. Stessa categoria
2. Tag in comune
3. Tema prerequisito o approfondimento (es. Assegno Unico → ISEE)

Trovare gli slug con `node sito/scripts/inventario.mjs <parola>`: un link a uno slug inesistente non ferma la build.

---

## 11. Privacy e Tematiche Sensibili

### Dati personali
- MAI nomi reali di clienti, nemmeno negli esempi
- MAI codici fiscali reali, nemmeno parziali
- Per gli esempi: "il signor Rossi", "la famiglia Bianchi" con dati palesemente inventati

### Tematiche sensibili
- **Invalidità civile**: linguaggio rispettoso, "persona con disabilità" e non "invalido"
- **Successioni**: tono empatico, mai burocratico (lutto recente possibile)
- **Disoccupazione/NASpI**: tono pratico e rassicurante (difficoltà economiche)
- **ISEE basso**: nessun giudizio, le agevolazioni sono diritti

---

## 12. Aggiornamento Contenuti

### Politica di aggiornamento
- Articoli con dati numerici (importi, scadenze): verificare e aggiornare quando esce il dato del nuovo anno
- Articoli con riferimenti normativi: aggiornare quando la norma cambia
- Articoli sempre validi: verificare ogni 12 mesi
- Articoli superati: aggiornarli (stesso slug) o chiuderli con un rimando 308 in `vault/riferimenti/vercel-produzione/vercel.json`
- Ogni scadenza o dato annuale nuovo: una riga in `docs/aggiornamenti-programmati.md` nello stesso commit

### Data ultimo aggiornamento
Visibile in due punti, sempre uguali:
1. Frontmatter: campo `last_updated`
2. Nel testo, sotto il titolo: "**Ultimo aggiornamento: GG mese AAAA**"

---

## 13. Pubblicazione e Report di Revisione

### Stato dell'articolo
- `status: draft` finché l'articolo non è stato ricontrollato: non va online.
- `status: published` solo dopo la **revisione indipendente dei fatti** (agente `revisore-fatti`, che non ha scritto il testo).
- Il vecchio flusso `draft → fact-checked → seo-optimized → ready → published` non si usa più (`ready` va comunque online come `published`).

### Report di revisione
I report dei nuovi controlli vanno in:
- `reviews/AAAA-MM-GG-fatti-<slug>.md` (fatti)
- `reviews/AAAA-MM-GG-seo-<slug>.md` (SEO)

I report vecchi con altri nomi restano come sono. NON inserire i report come commento HTML nell'articolo.

### Dopo la scrittura
- Copertina: `python3 sito/scripts/genera-og-card.py <file.md>`
- Voce in `sito/src/data/ricerca-sinonimi.ts`
- Inventario: `node sito/scripts/inventario.mjs`
- Pubblicazione: skill `pubblica-sito`
