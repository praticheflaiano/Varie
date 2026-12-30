---
title: "Procedura: documenti online (visure catastali e ispezioni ipotecarie vendute dal sito)"
type: procedura
tags: [openapi, documenti-online, catasto, ghl, servizio-a-pagamento]
created: 2026-12-19
updated: 2026-12-30
---

# Documenti online (`/visure-catastali`)

Richiesta di Antonio del 19/12/2026: trasformare i documenti Openapi della pagina riservata in un servizio vendibile.
Il cliente compila un modulo, firma le dichiarazioni, paga sullo **store di GHL** (carte gestite da GHL) e il
documento arriva da solo, per email e dalla pagina dell'ordine.

## Stato: APERTO AL PUBBLICO dal 23/12/2026 (ok di Antonio)

- Due interruttori, tutti e due accesi: `DOCUMENTI_ATTIVO=1` sul progetto Vercel `praticheflaiano-sito` (gli ordini si
  accettano) e `PUBLIC_DOCUMENTI_ATTIVO=1` su `info-praticheflaiano` (pagine senza `noindex`, menu Servizi, piè di pagina,
  ricerca interna, sitemap, `/llms.txt`, collegamenti negli articoli). Online 22 documenti; Planimetria e Centrale Rischi
  si chiedono su WhatsApp.
- Per chiudere in fretta: togliere `DOCUMENTI_ATTIVO` e rifare il deploy delle funzioni; per nascondere le pagine togliere
  anche `PUBLIC_DOCUMENTI_ATTIVO` e rifare il deploy del sito. Una variabile cambiata vale solo dal deploy dopo.
- Come si è arrivati all'apertura (punti tutti chiusi, restano per memoria):
  1. ~~autorizzazione scritta di Openapi~~: Antonio, 21/12/2026: "per Openapi non servono altre autorizzazioni"
     (decisione sua, punto chiuso). Nota del 19/12 sul contratto, per memoria: autorizzazione alla consegna dei documenti ai clienti (CGC v.3.0 del 29/11/2024, art. 7.3:
     dati "ad uso esclusivo del Cliente", cessione a terzi solo con autorizzazione; violazione = risoluzione, art. 14.1).
     Il programma "Reseller Partner" di openapi.com è un listino dedicato in cambio di volumi garantiti, non
     l'autorizzazione. L'art. 11.4 dice anche che i documenti dei "Servizi Dati" non vanno prodotti in giudizio;
  2. prezzi: approvati da Antonio il 20/12/2026 e pubblicati il 21/12/2026 (sotto, "Prezzi");
  3. ok di Antonio sulle condizioni del servizio e sulla privacy, dopo un controllo fatto da Claude (Antonio, 21/12/2026,
     invece del legale) (condizioni in fondo a `/visure-catastali` e alle pagine documento): rimborso se il documento non arriva,
     nessun rimborso se la ricerca non trova nulla, recesso escluso (Codice del consumo art. 59 c.1 lett. o).
     Controllo di Claude fatto il 21/12/2026, 7 correzioni approvate da Antonio e messe nelle condizioni (versione
     `VERSIONE_CONDIZIONI` 2026-12-21) e in `/privacy`: dati dell'ente (`ENTE` in `sito/src/consts.ts`, anche nel piè di
     pagina e in `/note-legali`), enti giusti (niente anagrafi dei Comuni), GoHighLevel e trasferimento negli Stati Uniti,
     allegati via WhatsApp (Centrale dei rischi solo per sé o con delega), prezzi in ufficio diversi, reclami e foro del
     consumatore (art. 66-bis; la piattaforma ODR è chiusa dal 20/07/2025), ricevute conservate 10 anni. Ok finale di Antonio il 23/12/2026;
  4. token Openapi vero con credito in `OPENAPI_TOKEN` e `GHL_API_TOKEN` valido (vedi [[procedure/07-report-persona]]);
  5. in GHL il workflow sull'ordine che chiama il webhook (sotto): creato da Claude il 19/12/2026 come BOZZA
     "Documenti online - avviso pagamento al sito" (trigger Ordine inviato con il prodotto "Documenti online", webhook
     POST a `/api/documenti/pagamento`). Antonio deve sostituire il valore dell'intestazione `x-stima-token` (ora
     "INCOLLA-QUI-IL-CODICE-DELLA-STIMA") con quello dell'automazione "Stima pensione - avviso pagamento al sito" e
     pubblicarla. Claude non scrive codici segreti. Prodotto e link di pagamento ci sono già (19/12/2026):
     prodotto "Documento online" (nascosto dallo store; un prezzo per documento dal 20/12/2026),
     link di pagamento con il nome del documento (telefono obbligatorio, coupon ammessi, ritorno a
     `/visure-catastali/ordine`), già in `DOCUMENTI_LINK_PAGAMENTO` (produzione e anteprime). Se cambiano i prezzi
     cambiano anche prezzi e link in GHL e la variabile.

## Accensione: ordine dei passi (23/12/2026, Antonio ha caricato il credito)

Il 23/12/2026 Openapi rifiutava `OPENAPI_TOKEN` (401) su Catasto, DocuEngine e VisEngine, in produzione e in prova: il
credito non basta, serve un token nuovo. L'automazione GHL dell'avviso di pagamento risulta pubblicata.
1. Antonio, console Openapi: attivare Catasto, DocuEngine, VisEngine (e Risk, che serve alla pagina riservata) in
   produzione e creare un token di PRODUZIONE con i permessi di tutti e quattro, senza limite di IP (Vercel cambia
   indirizzo) e con un tetto di spesa. Claude non scrive né legge il token.
2. Antonio, Vercel `praticheflaiano-sito`: valore nuovo di `OPENAPI_TOKEN`; poi Claude fa il deploy.
3. `GET /api/documenti/ordine`: `accesso_openapi` ok per i tre servizi; `non_in_vendita` deve contenere solo Planimetria
   e Centrale Rischi (allegati, via WhatsApp). Altre voci lì dentro = identificativo assente dal catalogo dell'account o
   prezzo da rivedere.
4. Ok finale di Antonio su condizioni e privacy.
5. `DOCUMENTI_ATTIVO=1` e deploy delle funzioni, pagine ancora `noindex`: un ordine vero pagato da Antonio (visura
   catastale), dall'ordine all'email con il PDF.
6. `PUBLIC_DOCUMENTI_ATTIVO=1` su `info-praticheflaiano` e deploy: menu, ricerca, sitemap; poi IndexNow.
Passi 4-6 fatti il 23/12/2026 (ordine vero con coupon al 100%). Non ancora provati: un ordine pagato con carta e un ordine
vero di DocuEngine o VisEngine: seguire i primi che arrivano.
Fatto il 23/12/2026: token nuovo accettato dai tre servizi (passi 1-3). Il catalogo vero di DocuEngine usa codici
esadecimali: la corrispondenza con i nostri `IT-...` è in `DOCUENGINE_ID` di `ordini.py`, le etichette per il cliente in
`CAMPI_CLIENTE`. Le visure camerali chiedono numero REA e provincia della Camera di Commercio (non la partita IVA).
Il bilancio passa da una ricerca: se Openapi trova più bilanci, l'ordine va "da verificare" e si sceglie dalla pagina riservata.
La produzione di `praticheflaiano-sito` si crea a mano (`gitSource` del ramo, `target: production`): unione e variabili nuove
non bastano.
Dal 23/12/2026 un ordine non parte se Openapi rifiuta il token (`accesso_openapi`): nessuno paga un documento che non può
arrivare.

## Misure e assistenza (23/12/2026, richieste di Antonio)

- Pagine virtuali in Vercel Web Analytics (progetto `info-praticheflaiano`, tutti i visitatori, senza cookie), da leggere con
  `startswith(requestPath, '/_ordine/')`: `cerca-trovato|parziale|nessuno/<parole>`, `guida/<situazione>`,
  `dati-completi/<voce>`, `creato/<voce>`, `pagato/<documento>`, `scaricato/<documento>`. Le ricerche contano solo parole di
  documenti (`perStatistiche` in `ricerca-documenti.mjs`): tutto il resto diventa "altro". Pagato e scaricato si contano quando
  il cliente apre la pagina dell'ordine, anche con coupon al 100%: per gli incassi fanno fede i pagamenti di GHL.
- Con il consenso: Google Analytics e Clarity (`documento_pagato`, `documento_scaricato`) e tracciamento visite di GHL.
- Riquadro "Dietro c'è un ufficio": `AssistenzaUfficio.astro` su tutte le pagine dei documenti e sull'ordine (telefono, WhatsApp, orari
  e chiusure da `consts.ts`).

## Email di attesa (testi approvati da Antonio il 23/12/2026)

Codice: sezione "email di attesa" di `sito/api/_documenti/ordini.py`. Una volta sola per ordine e tipo (blocco in `documenti/avvisi/`).

| Email | Quando |
|---|---|
| Richiesta partita, con il giorno previsto e la conferma sul recesso | subito dopo il pagamento, solo documenti con tempi in ore o giorni lavorativi |
| A che punto è | a metà attesa, solo da 3 giorni lavorativi in su |
| In ritardo, più un compito all'ufficio | dal giorno dopo quello previsto (documenti immediati: un giorno lavorativo) |
| Ordine salvato ma non pagato | una volta, tra 2 e 48 ore, solo sull'ordine più recente del cliente; mai se c'è un pagamento da abbinare |

- Giorno previsto = giorni lavorativi di `TEMPI` contati dal pagamento, senza sabati, domeniche e feste nazionali.
- Solo email. WhatsApp no: per scrivere per primi serve un modello approvato. Tranne la prima, partono tra le 8 e le 20.
- Queste funzioni non salvano mai l'ordine: un salvataggio con dati vecchi cancellerebbe un pagamento appena arrivato.
- Giro di ogni ora: `GET /api/report/avviso?giro=ordini`, chiamato dalla GitHub Action `giro-documenti.yml` del repository privato
  `statistiche-sito` (il piano Vercel permette un cron al giorno). Se si ferma resta il cron di Vercel delle 08:17 UTC: le email
  partono una volta al giorno.
- L'email "c'è un problema" e gli ordini dei bilanci restano invariati durante la chiusura 24/12-10/01 (Antonio, 23/12/2026).

## Barra di ricerca (23/12/2026, richiesta di Antonio)

In cima a `/documenti-online` e `/visure-catastali`: `RicercaDocumenti.astro` + `.svelte`. Le parole che portano a ogni
documento stanno in `sito/src/data/ricerca-documenti.mjs` (una riga per voce di `PREZZI`; la build si ferma se ne manca una).
Il risultato apre `/documenti-online/<slug>?doc=<voce>&tipo=storica#richiedi` con documento e tipo di visura già scelti.
Dopo ogni modifica: `node scripts/controlli/ricerca-documenti.mjs` da `sito/`.

## Percorso con i pulsanti (23/12/2026, richiesta di Antonio)

- Niente menu a tendina: domande con pulsanti grandi (`Scelte.svelte`), provincia e comune si scrivono e si toccano
  (`SceltaElenco.svelte`). Domande e voci di `PREZZI` a cui portano: `sito/src/data/percorso-documenti.ts` (la build si
  ferma se un caso resta scoperto). Le parole semplici per i campi del server sono in `ETICHETTE`, `DOMANDE`, `OPZIONI` di
  `DocumentiOnline.svelte`: cambiano solo i testi, mai chiavi e codici.
- Google e assistenti AI: dati strutturati (`JsonLdDocumento.astro`, FAQ, elenco) e sezione di `/llms.txt`, che compare
  con `PUBLIC_DOCUMENTI_ATTIVO=1`.
- Prova vera del 23/12/2026 (visura storica, coupon al 100%): dal pagamento al PDF circa 50 secondi.
- Email dell'ordine diversa da quella principale del contatto GHL (trovato dal telefono): il link arrivava all'altra e la
  pagina non si apriva. Ora l'email parte verso quella dell'ordine e la pagina accetta tutte e due.

## Pacchetti (30/12/2026, ok di Antonio su contenuti e prezzi)

Più documenti con un ordine, una firma e un pagamento. Prezzi, nomi e documenti compresi: `PREZZI_PACCHETTI`, `NOMI_PACCHETTI` e
`PARTI_PACCHETTI` di `sito/api/_documenti/ordini.py` (il sito li legge da lì). Testi delle pagine: `sito/src/data/pacchetti-documenti.ts`.
- Eredità: quello che il cliente ha pagato si toglie dal prezzo della successione se la fa l'ufficio (Antonio, 30/12/2026). La nota
  nel contatto GHL lo ricorda.
- I campi uguali si chiedono una volta (`_voce_pacchetto`); etichette diverse dal documento singolo in `CAMPI_PACCHETTO`.
- Dopo il pagamento parte una richiesta per documento (`_avvia_parti`). Ogni parte è segnata "avviata" prima della chiamata: se la
  funzione si ferma, non si ripaga. L'ordine è pronto, con una sola email, quando ci sono tutti; quelli già arrivati si scaricano prima.
- Un documento con un problema: ordine "da verificare", compito all'ufficio. L'ordine continua a essere seguito: se l'ufficio sceglie il
  risultato dalla pagina riservata (capita con il bilancio), si chiude da solo. Rimborso: prezzo da solo del documento mancante, tutto se
  non arriva niente (condizioni, versione 2026-12-30).
- ACCENSIONE, in quest'ordine: (1) prezzi GHL nel prodotto "Documento online": creati il 30/12/2026; (2) tre link di pagamento
  dall'interfaccia di GHL (telefono obbligatorio, ritorno a `/visure-catastali/ordine`, come gli altri); (3) aggiungerli a
  `DOCUMENTI_LINK_PAGAMENTO` con chiavi `pacchetto-eredita`, `pacchetto-casa-sicura`, `pacchetto-impresa` e deploy di
  `praticheflaiano-sito`: senza il SUO link in produzione un pacchetto non si ordina (`pacchetto_aperto`); (4) `PUBLIC_PACCHETTI_ATTIVI=1`
  su `info-praticheflaiano` e deploy: pagine, catalogo, /prezzi, ricerca, sitemap, llms.txt e riquadro in /successioni; (5) un ordine
  vero pagato con carta da Antonio, poi IndexNow.

## Catalogo completo `/documenti-online` (20/12/2026)

Richiesta di Antonio del 20/12/2026: una pagina con tutti i documenti (`/documenti-online`) e una pagina per documento
(`/documenti-online/<slug>`: cos'è, a cosa serve, esempio con dati INVENTATI, richiesta e pagamento, "puoi averlo da solo?",
FAQ, condizioni). Testi in `sito/src/data/documenti-online.ts`; il modulo è lo stesso `DocumentiOnline.svelte` con la
prop `documenti` (solo le voci della pagina). `/visure-catastali` resta (indirizzo intoccabile) con le sole voci "casa".
Condizioni uniche in `sito/src/components/documenti/CondizioniDocumenti.astro` (versione `VERSIONE_CONDIZIONI`).
- Documenti aggiunti (DocuEngine, catalogo letto da Openapi): planimetria catastale, visura PRA per targa, visura bolli,
  visura camerale ordinaria e storica (ditta individuale, società di persone, società di capitali). Identificativi in
  `PREZZI` presi dal listino pubblico DocuEngine (`IT-...`): da verificare sul catalogo dell'account quando c'è il token
  vero (una voce assente non compare nel modulo).
- 21/12/2026, decisione di Antonio: **fuori i certificati del Comune** (residenza e stato di famiglia, con e senza bollo:
  "noi non li rilasciamo, gestiamo solo quello che si fa direttamente con Openapi") e **dentro tutti i documenti utili che
  Openapi fa da sé**, con la stessa regola di prezzo: certificato camerale (`IT-certificato-di-iscrizione`), bilancio di
  un'impresa (`IT-bilancio-ottico`), visura protesti (`IT-visura-protesti-persona`), veicoli intestati a una persona
  (VisEngine, Visura Proprietari PRA) e Centrale Rischi Banca d'Italia (VisEngine, chiede documento, tessera sanitaria e
  modulo firmato: `allegati: true`, via WhatsApp; la pagina dice che dalla Banca d'Italia è gratis). Nuovo gruppo
  "Debiti e protesti" (`CATEGORIE.debiti`). Le voci VisEngine si chiamano `ve-<hash>` (hash dalle pagine prodotto di
  openapi.it, da verificare sul catalogo dell'account); la Visura Proprietari PRA ha categoria "Patronato" ed è
  ammessa con `AMMESSE_VISENGINE` in `sito/api/_report/report.py`. Le pagine dei certificati sono state tolte (erano
  `noindex`, mai pubblicate né collegate).
- Fuori per scelta: report sulle persone (privacy), pratiche CAF e Patronato che Openapi rivende (730, ISEE, NASpI,
  estratto contributivo, contratti d'affitto...), certificati del Comune (vedi sopra), copia dell'atto di compravendita
  (non nel listino pubblico: cercarla nel catalogo dell'account).
- Una voce non si vende se chiede allegati o se il prezzo non copre più 1,3 volte il costo Openapi con IVA
  (`vendibile` in `ordini.py`: protegge da un aumento del listino).
- Collegamenti che compaiono da soli con `PUBLIC_DOCUMENTI_ATTIVO=1`: voce in `/servizi/servizi-vari`, voci della ricerca interna (`VOCI_DOCUMENTI` in `sito/src/data/ricerca-sinonimi.ts`), sitemap, voce del menu Servizi e del piè di pagina (21/12/2026). Copertine `public/og/p-documenti-online*.jpg`. Privacy aggiornata (tutti gli enti). Home: da decidere con Antonio all'accensione.
- Prezzi approvati da Antonio il 20/12/2026 (quelli di `PREZZI`). Ricevuta con il nome del documento (richiesta di
  Antonio, 20/12/2026): in GHL la riga dell'ordine è "<prodotto> - <prezzo>", quindi il prodotto si chiama "Documento
  online" e c'è UN prezzo e UN link di pagamento per ogni voce di `PREZZI`, con il nome del documento (23 link: anche
  visura catastale, ispezione ipotecaria e ricerca immobili separate per persona e per immobile/provincia, su richiesta
  di Antonio del 20/12/2026). `DOCUMENTI_LINK_PAGAMENTO` ha come chiavi le voci di `PREZZI`
  (`link_pagamento(centesimi, ident)`), più i centesimi come riserva. Un documento nuovo = prezzo + link in GHL + voce nella
  variabile. 21/12/2026: creati in GHL prezzi e link dei 5 documenti nuovi e messi nella variabile (24 voci, tutte
  rispondono 200); tolti da GHL i 4 prezzi e i 4 link dei certificati del Comune (ok di Antonio). All'accensione resta
  solo l'ok di Antonio su condizioni e privacy.
- Tempi di consegna (richiesta di Antonio del 20/12/2026: "deve essere chiaro quanto ci vuole"): campo `tempi` di ogni
  documento in `documenti-online.ts`, presi dalla pagina prodotto di openapi.it (link in `fonte`, letta il 20/12/2026);
  per il modulo e la pagina dell'ordine gli stessi testi sono in `TEMPI` di `ordini.py` (il catalogo DocuEngine dice solo
  subito/differita). Ogni pagina mostra l'etichetta dei tempi (`TempiDocumento.astro`), i 4 passi animati
  (`ComeFunziona.astro`, ferma con prefers-reduced-motion) e "Cosa ti serve per ordinarlo" (campo `dati`, lista).
  Ricontrollare i tempi quando cambia il listino.
- Grafica (20/12/2026, Antonio: "la pagina è basica, servono grafiche e icone come il resto del sito"): testata a tutta
  larghezza con evidenziatore lime e illustrazione del documento (`CopertinaDocumento.astro`, dati inventati
  dell'`esempio`, decorativa), fascia scura dei vantaggi, schede colorate con icone; icone lucide per documento
  (campo `icona`) e per gruppo (`CATEGORIE[...].tema`, con i colori), tessere in `IconaDocumento.astro`.
- Planimetria: Openapi chiede documento d'identità dell'intestatario e delega come allegati; il modulo non li raccoglie
  (`vendibile` esclude le voci con file), quindi la pagina manda a WhatsApp (`allegati: true`). Lo stesso vale per la
  Centrale Rischi.

## Facilità d'uso e articoli (22/12/2026, richiesta di Antonio: "facile e che converta al meglio", più una serie di articoli)

- "Quale documento ti serve?" in cima a `/documenti-online`: 8 situazioni e per ognuna i documenti in ordine. Testi in
  `sito/src/data/guida-documenti.ts`, componente `sito/src/components/documenti/GuidaDocumenti.astro`; ogni situazione ha
  il suo indirizzo, per esempio `/documenti-online#per-successione`. Un documento nuovo va messo anche qui.
- Pagina del documento: modulo subito sotto la testata, con i dati da avere pronti; i documenti con allegati
  (`allegati: true`) mostrano il pulsante WhatsApp con il messaggio già scritto al posto del modulo.
- Modulo: codice fiscale e partita IVA controllati prima di pagare (carattere di controllo, come `cf_valido` sul server);
  il pulsante di conferma è sempre attivo e dice cosa manca.
- Misura senza cookie (pagine virtuali Vercel): `/_ordine/guida/<situazione>`, `/_ordine/dati-completi/<voce>`,
  `/_ordine/creato/<voce>`. Si leggono con il filtro `startswith(requestPath, '/_ordine/')`.
- Articoli della serie: elenco in `DOCUMENTI` di `sito/src/data/servizio-collegato.mjs`. A servizio spento il riquadro
  invita solo su WhatsApp; con `PUBLIC_DOCUMENTI_ATTIVO=1`, alla build dopo, compaiono da soli i link ai documenti (anche
  in due articoli già online, `extra: true`). Nel testo degli articoli niente link né prezzi dei documenti online.

## Come funziona

1. **Ordine** (`crea`): documento scelto tra le voci Catasto di `report.VOCI_CATASTO`, dati controllati con la stessa
   `report.prepara` della pagina riservata (provincia, comune e sezione dagli elenchi del Catasto), dati del cliente,
   4 dichiarazioni (interesse lecito, esecuzione immediata e perdita del recesso, condizioni, privacy) e **firma** =
   nome e cognome scritti uguali ai dati (firma elettronica semplice, con data, ora e impronta dell'IP).
   Stato `attesa_pagamento`; contatto GHL creato o aggiornato (tag `documenti-online`) con una nota.
2. **Pagamento**: link GHL del prezzo; il workflow GHL chiama `POST /api/documenti/pagamento` (progetto
   `praticheflaiano-sito`) con intestazione `x-documenti-token` (= `DOCUMENTI_TOKEN`, se manca vale `STIMA_PENSIONE_TOKEN`)
   e corpo con email e telefono del contatto. Abbinamento: stessa email, poi stesso telefono, poi l'unico ordine in
   attesa da meno di 3 ore; altrimenti il pagamento resta "aperto" e il cliente lo collega dalla pagina dell'ordine.
   Sulle anteprime e in locale, senza link di pagamento, c'è "Simula il pagamento".
   Copia di prova per Antonio (19/12/2026): ramo `claude/prova-documenti-2026-12-19` del progetto `praticheflaiano-sito`,
   con `DOCUMENTI_LINK_PAGAMENTO={}` solo per quel ramo (pagamento simulato) e `OPENAPI_PROVA=1` sulle anteprime.
   Anteprime e produzione usano lo stesso archivio: gli ordini di prova (`"prova": true`) la produzione non li lavora,
   non li conta nello stato e non li abbina ai pagamenti veri (`di_questo_ambiente` in `ordini.py`), e viceversa.
3. **Richiesta a Openapi**: parte subito dopo il pagamento, una volta sola (file di blocco), con `report.richiedi`
   (finalità `cliente-sito`): la richiesta compare anche nella pagina riservata, collegata al contatto del cliente.
4. **Consegna**: quando il documento è pronto (subito, all'avviso di Openapi, a ogni apertura della pagina dell'ordine o
   con il cron giornaliero di `avviso.py`) il PDF va nel campo "Documenti Openapi" del contatto e il cliente riceve
   l'email con il link `/visure-catastali/ordine#o=<codice>` (si apre con l'email dell'ordine).
5. **Problemi dopo il pagamento** (Openapi rifiuta, credito finito, risultati da scegliere): stato `da_verificare`,
   compito nel CRM per l'ufficio, assegnato come dice la procedura 06 (`GHL_ASSEGNA_COMPITI`) ("se non si può fare: rimborso dal pagamento GHL") ed email al cliente.

## Quando GHL non risponde (dal 19/12/2026)
Le note, i compiti e le email che non partono restano nell'ordine e vengono ripetuti da soli (vedi
[[lessons/2026-12-ghl-token-rifiutato]]). Stato del servizio: `GET /api/documenti/ordine` sul progetto
`praticheflaiano-sito` (GHL ok/rifiutato/irraggiungibile, ordini da verificare o fermi, scritture CRM in attesa),
controllato ogni mattina da un'attività programmata di Claude. In GHL l'API delle automazioni è attiva
(Impostazioni > Laboratori > "Workflows API & MCP", accesa da Claude il 19/12/2026 con l'ok di Antonio).

## Dove sta il codice

| Cosa | File |
|---|---|
| Logica, prezzi, stati | `sito/api/_documenti/ordini.py` |
| Funzione pubblica della pagina | `sito/api/documenti/ordine.py` |
| Avviso di pagamento GHL | `sito/api/documenti/pagamento.py` |
| Avanzamento con l'avviso di Openapi e il cron | `sito/api/report/avviso.py` |
| Pagine | `sito/src/pages/visure-catastali.astro`, `sito/src/pages/visure-catastali/ordine.astro` |
| Modulo | `sito/src/components/documenti/DocumentiOnline.svelte` |
| Catalogo, tempi, dati che servono | `sito/src/data/documenti-online.ts`, `sito/src/components/documenti/` |
| Prove | `python3 -m pytest sito/api/_documenti/test_ordini.py` (Openapi e GHL finti) |

Archivio: `documenti/ordini/`, `documenti/attesa/`, `documenti/aperti/`, `documenti/blocchi/`; i PDF stanno con la
richiesta (`report/file/<richiesta>/`), 12 mesi.

## Prezzi

Pubblicati da subito (Antonio, 21/12/2026: "fatti bene, chiaro il riferimento al prezzo"; "se vedono un prezzo e poi sul
CRM c'è un altro è un problema"). Fonte unica: `PREZZI` (centesimi IVA compresa) e `NOMI` di `sito/api/_documenti/ordini.py`.
- Il sito li legge alla build da lì (`sito/src/data/prezzi-documenti.ts`, che ferma la build se il formato cambia o se un
  documento non ha prezzo): testata e sezione "Quanto costa" di ogni `/documenti-online/<slug>`, schede di
  `/documenti-online`, sezione "Documenti e visure online" di `/prezzi` (con "sta per partire" finché il servizio è spento).
  Il modulo li riceve dal server: è lo stesso numero.
- GHL: nel prodotto "Documento online" c'è un prezzo per voce con nome = `NOMI[voce]` e lo stesso importo.
  `controllo_prezzi_ghl()` li confronta (ricordato 10 minuti); il risultato è in `prezzi_ghl` di `GET /api/documenti/ordine`
  (controllo del mattino) e un ordine di una voce con prezzo diverso o mancante in GHL non parte. Se GHL non risponde gli
  ordini non si fermano.
- Cambiare un prezzo: `PREZZI` in `ordini.py`, poi lo stesso importo sul prezzo GHL con quel nome (il link di pagamento
  usa il prezzo, non va rifatto); merge, deploy dei due progetti Vercel e `prezzi_ghl` = ok.
- Prezzi in ufficio (Antonio, 21/12/2026): i prezzi di `PREZZI` valgono solo per la richiesta online fatta e pagata dal
  cliente. Chi viene in ufficio a farla fare paga i prezzi di `UFFICIO` in `ordini.py` (con la tessera, senza la tessera);
  le voci senza riga in `UFFICIO` (elaborato planimetrico, visura PRA per targa, visura bolli, visure camerali) in ufficio
  hanno "costi di segreteria, ti diciamo il costo prima". Il sito li mostra sotto il prezzo della testata, nel listino
  "Quanto costa" e in /prezzi. In GHL sono altri due prezzi dello stesso prodotto "Documento online", con nome
  `nome_ufficio()` ("<nome> - in ufficio, con tessera" / "senza tessera"); `controllo_prezzi_ghl()` li confronta in
  `prezzi_ghl.ufficio` senza bloccare gli ordini online. Al 21/12/2026: 54 prezzi nel prodotto (24 online + 30 in ufficio).

Proposta del 19/12/2026 con la regola di Antonio (minimo 10 €, ricarico a scalare): costo Openapi con IVA fino a 3 €
→ 10 €; 3-10 € ×3; 10-20 € ×2,2; 20-40 € ×1,7; oltre 40 € ×1,5, arrotondato all'euro (`prezzo_da_regola`, provata nei
test contro `PREZZI`). Il 19/12/2026 il listino Catasto dava le ricerche immobili a 0,60 € + IVA (nel codice della pagina
riservata 0,30 €): ricontrollare il listino prima di accendere.

## Non ancora verificato

- Avviso di pagamento da un workflow GHL vero (forma del corpo) e link di pagamento con email già compilata.
- Richieste Catasto vere (solo Openapi finto). Il 19/12/2026 sull'anteprima della PR #200 il token in `OPENAPI_TOKEN` riceveva 401 dal Catasto di prova (`/territorio`): token di prova scaduto o senza i permessi Catasto. L'elenco delle province arrivava dalla copia in archivio; i comuni no, quindi il modulo passa al campo libero.
