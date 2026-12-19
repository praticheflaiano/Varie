---
paths:
  - "sito/src/pages/zone/**"
  - "sito/src/components/zone/**"
  - "sito/src/pages/{prezzi,tesseramento,contatti,chi-siamo,prenota,info,recensioni,faq,certificazioni}.astro"
  - "sito/src/pages/servizi/*.astro"
  - "sito/src/pages/{730,adi-sfl,assegno-unico,bonus-famiglia,caregiver,cartelle-rateizzazione,colf-badanti,contratti-affitto,cude,dimissioni-online,disability-card,imu-tari,invalidita-104,isee,luce-gas,naspi,pensioni,raccomandata-send,red-invciv,siisl,successioni}.astro"
  - "sito/src/fragments/*.html"
  - "sito/src/consts.ts"
  - "sito/src/data/{dacasa,recensioni}.ts"
  - "sito/src/components/seo/**"
  - "sito/src/components/ui/{DaCasa,ServiceLanding,ServiceBlock,GoogleReviews}.astro"
  - "sito/scripts/sync-content.mjs"
---
# SEO locale, pagine servizio e prezzi

Si carica quando lavori su: pagine zona, pagine servizio, `/prezzi`, `/tesseramento`, `/certificazioni`, frammenti HTML, `consts.ts`, dati strutturati, `sync-content.mjs`.

## Prezzi (decisione del 28/11/2026)
- Fonte unica: `sito/src/pages/prezzi.astro`, solo prezzi pubblicati e confermati da Antonio. Nei file di conoscenza nessun elenco di prezzi, solo il rimando a /prezzi.
- Un prezzo cambia: prima trovalo ovunque con `grep -rn "N €\|N euro" sito/src sito/scripts content` (N = prezzo vecchio, anche quello con la tessera), poi cambialo in tutti i posti. Posti tipici (prova del 28/11/2026 sull'Assegno Unico): `/prezzi` (voce, commento in testa, FAQ); pagina servizio (`title`, `description`, stringa `ld` della FAQPage, `offers` di `JsonLdService`); frammento HTML, compresi i risparmi scritti a mano ("Conviene: -4 €"); `sito/src/data/dacasa.ts`; `sito/src/data/bonus.json` (`prezzo_testo`); `INLINE_CTA` di `sito/scripts/sync-content.mjs`; `tag` di `LANDING` in `sito/src/consts.ts`; tag della home in `sito/src/pages/index.astro`; tabella di `sito/src/pages/tesseramento.astro`; calcolatori e articoli che citano il servizio.
- Fuori dal sito (8/12/2026, chiesto da Antonio): prodotti della scheda Google in Merchant Center (account 5300448592: Assegno Unico, successione, stima pensione, Disability Card, SIISL, dimissioni online, certificato invalidità e 104, 730, ISEE), più l'inventario locale (file "inventario-locale-praticheflaiano.txt", codice negozio della scheda, stesso prezzo). Se cambia un prezzo, aggiornalo anche lì: nel prodotto e nel file (le colonne sono store_code, id, availability, price; il file va ricaricato). Servizi gratis = prezzo 0.
- Alcune pagine `.astro` cercano frasi del loro frammento alla lettera e fermano la build se non le trovano (es. `assegno-unico.astro`, `throw new Error`): se cambi quelle frasi nel frammento, cambiale anche nella pagina.
- Nei titoli e nei tag "da N €" = il prezzo più basso (con la tessera), come oggi; il testo della pagina dice sempre anche il prezzo pieno. Se cambia solo il prezzo in ufficio, chiedi ad Antonio se cambia anche quello online.
- Eccezione (Antonio, 29/11/2026): il prezzo della DSU rifatta resta solo come è scritto su /isee e non va in /prezzi.
- Senza un prezzo pubblicato: "ti diciamo il costo prima" o preventivo su WhatsApp. Mai "gratis" se /prezzi non lo dice. Usa la formula esatta di /prezzi (es. successione "tutto compreso", mai "a partire da").
- Tessera: si pubblicizza solo l'annuale (`TESSERAMENTO` in `sito/src/consts.ts`); la semestrale no (decisione 19/11/2026). La tessera dà sconti su alcune pratiche, non rende tutto gratis.

## Servizi a distanza (decisione di Antonio, 29/11/2026)
- Anche a distanza, da tutta Italia: NASpI e anticipo NASpI, successioni, contratti di colf e badanti, dichiarazione dei redditi (730 e Redditi), IMU, TARI e avvisi AMA, pensioni, invalidità civile e 104, contratti d'affitto (registrazione, cedolare secca), Assegno Unico (online), dimissioni online, SIISL (aggiunti da Antonio il 29/11/2026). Asseverazione dei contratti a canone concordato: solo per case a Roma (Antonio, 29/11/2026), anche a distanza ma mai "da tutta Italia".
- Solo in ufficio: ISEE (non conviene farlo a distanza; confermato da Antonio il 7/12/2026: mai "videochiamata", per casi particolari in cui la persona non può venire si scrive "scrivici e vediamo insieme come fare"; ribadito il 17/12/2026: in periodo ne fanno tantissimi in ufficio, l'ISEE online è tempo perso, non spingerlo mai), RED. /prenota lo dice sotto "In videochiamata". Per servizi non in elenco chiedere ad Antonio prima di scrivere "a distanza". Cartelle e rateizzazioni: solo in ufficio (Antonio, 19/12/2026: tolta da /prezzi la frase "a distanza in videochiamata da tutta Italia" vicino alle cartelle).
- Dove si vede: riquadro in fondo ad articoli e guide (`sito/src/components/blog/WhyFlaiano.astro`, per categoria; per gli articoli NASpI con "dimissioni" nello slug il riquadro delle dimissioni online; mai per colf e badanti, che non usano le dimissioni online), `INLINE_CTA` di `sito/scripts/sync-content.mjs`, riquadro "servizio collegato" di `sito/src/data/servizio-collegato.mjs` (per gli articoli ISEE e bonus solo il canale WhatsApp, mai la richiesta a distanza), occhiello delle pagine servizio, `area="italia"` di `JsonLdService`.

## SEO locale (dal 27/11/2026)
- Le prenotazioni arrivano soprattutto dalle ricerche di zona ("caf vicino a me", "caf vigne nuove", "caf roma"): curare per prime le pagine zona, la home e le pagine servizio.
- Zone, indirizzo e coordinate: solo `ZONE_SERVITE` e `CONTACT` di `sito/src/consts.ts`, mai copie.
- Pagine zona (`sito/src/components/zone/ZonaPage.astro`): "Domande frequenti" con FAQPage = domande della zona (prop `faqs`, solo fatti già scritti nella pagina) + `FAQ_COMUNI` (orari, sabato chiuso, appuntamento, ISEE, telefono).
- Pagine servizio: le domande vanno nell'elenco `faqs` della pagina; la prima schermata risponde alla domanda principale. Tre schemi: frammento HTML (730, isee, assegno-unico, invalidita-104, naspi), `ServiceLanding.astro` (16 pagine), `/servizi/*` con `ServiceBlock.astro`.
- FAQPage scritta a mano nella stringa `ld` di `naspi.astro`, `invalidita-104.astro`, `assegno-unico.astro`: se cambi le FAQ del frammento cambia anche `ld` (`isee.astro` le genera tutte e due da `faqs`).
- `SEO.astro` mette `max-image-preview:large, max-snippet:-1, max-video-preview:-1` sulle pagine indicizzabili (le noindex hanno solo `noindex, follow`). Copertine in `sito/public/og/` sempre 1200x630.
- Recensioni Google: "oltre 300" (`REVIEWS` in `sito/src/consts.ts`, aggiornato a mano), mai il numero esatto.
- `/certificazioni`: indirizzo e modulo restano uguali; la società esterna non si nomina.
- Assistenti AI (AI Mode di Google, Gemini, ChatGPT), 10/12/2026: per le domande generiche ("un buon CAF dove fare l'ISEE 2027") scelgono dalle schede Google vicine; se la zona è nominata citano anche il sito. Risposte brevi in `sito/src/pages/llms.txt.ts` (sezione "Domande frequenti dei clienti") e FAQ "Dove..." in /isee e nelle pagine zona: stessi fatti di /prezzi e `consts.ts`, mai "a distanza" per l'ISEE (`soloUfficio` in `JsonLdService`). Registro dei test delle domande: documento del progetto `claude/ai-locale-domande.md`.
- ISEE di zona (Antonio, 18/12/2026: "chi cerca un CAF per l'ISEE nella mia zona deve trovare me"). Search Console, 19/11-16/12/2026: quasi nessuno scrive "caf isee" più il quartiere (24 impressioni in tutto); cercano "caf" più la zona ("caf vigne nuove" 166 impressioni, "caf nuovo salario" 83, "caf fidene" 63, "caf conca d'oro" 62, "caf colle salario" 61, "caf talenti" 38) e la pagina `/isee` aveva 233 impressioni, 2 clic, posizione 10,5. Quindi: `/isee` ha titolo e prima schermata con "CAF", "Roma Nord" e "Vigne Nuove", le FAQ di zona e i link alle 5 pagine zona (`ZONE_LINK`); nelle pagine zona la domanda sull'ISEE di `FAQ_COMUNI` nomina la zona e porta a `/isee`. Niente pagine "ISEE + quartiere" (sarebbero pagine doppione) e niente articoli "caf isee vicino a me": l'intenzione è già di `/isee` e delle pagine zona. Il resto si gioca sulla scheda Google (servizi, post, recensioni che nominano l'ISEE).
- ISEE corrente (Antonio, 19/12/2026): stesso calendario ISEE 2027 (`PcX3eqVyShnXdizbkN1G`); lo facciamo solo se l'ISEE ordinario è stato fatto da noi, altrimenti si presenta con lo SPID del cittadino. Nei testi: "scrivici su WhatsApp prima di prenotare, ti spieghiamo come funziona" (articolo ISEE corrente e FAQ di /isee). Titolo di /isee "CAF per l'ISEE a Roma Nord: gratis a Vigne Nuove" approvato da Antonio il 19/12/2026.
- Presenza locale (Antonio, 19/12/2026): ogni pagina servizio dice il luogo nella prima schermata (riga "In ufficio a Roma Vigne Nuove, indirizzo, telefono" in `ServiceLanding.astro` e, per i frammenti, in `invalidita-104.astro` e `assegno-unico.astro`, letta da `CONTACT`); la home e le pagine zona si linkano tra loro; le parole "caf <quartiere>" stanno in `ricerca-sinonimi.ts`. Copertine di pagina `public/og/p-<percorso>.jpg`: per `/zone`, le 5 pagine zona, `/prezzi`, `/anticipo-naspi`, `/stima-pensione` fatte con `genera-og-card.py` (slug `p-...`, etichetta personalizzata).
- Pagine zona e orari (19/12/2026, Search Console 90 giorni: "caf nuovo salario" 95 impressioni 0 clic, "caf colle salario" ~120, "caf vigne nuove" 375, "caf aperto adesso/sabato" decine): la pagina Fidene-Serpentara-Nuovo Salario ha una sezione h2 per quartiere ("CAF a Nuovo Salario"...) e FAQ "C'è un CAF a Colle Salario?" (prop `quartieri` di `ZonaPage.astro`; risposta onesta: l'ufficio è a Vigne Nuove, stesso Municipio III; niente pagine doppione). Orari e chiusure nelle FAQ e in cima (pillola `OpenNow` + riga `OrariBreve` in home, /contatti, pagine zona) sono letti da `HOURS`/`CLOSURES` con `sito/src/utils/orari.ts`, mai scritti a mano.
- Labaro (Antonio, 19/12/2026): zona servita anche se nel Municipio XV; pagina /zone/caf-patronato-labaro centrata su successioni e colf (anche a distanza); niente linee bus non verificate. `ZonaPage` ha la prop `altroMunicipio` per le zone fuori dal III; in `ZONE_SERVITE` il campo `municipio`.

## Dati dell'ufficio
- Email: `consts.ts` usa l'indirizzo del dominio, gli articoli escono con la casella Gmail dell'ufficio (`sync-content.mjs`): arrivano tutte e due.
- Contatti scritti fuori da `consts.ts` (da allineare se cambiano): `sito/src/naspi/ConversionCTA.tsx`, frammenti HTML (`sync-content.mjs` dal 17/12/2026 legge WhatsApp e canale da `consts.ts`).
- Calendari in `BOOKING`: `arcanisRemote` ("da remoto", usato da `BookingCTA.astro`, `/prenota` e `/contatti`) è attivo (verificato il 15/12/2026: si apre con il modulo dei dati, poi gli orari). Se torna 404, si prenota via WhatsApp.
