# Mappa del codice del sito praticheflaiano.it

Generato da `node sito/scripts/mappa-codice.mjs` il 2026-12-31. Non modificare a mano: rigenerare.
Lo scopo è la prima frase del commento in testa a ogni file: per cambiarlo, cambiare il commento nel file.
Cercare un file: `node sito/scripts/mappa-codice.mjs <parola>`.

312 file, 5 senza descrizione.

## sito/src/
- `sito/src/consts.ts` — Single source of truth per dati ufficio Centro Pratiche Flaiano.
- `sito/src/content.config.ts` — Content Layer: gli articoli vivono in ../content/ (workflow editoriale invariato).
- `sito/src/env.d.ts` — Tipi delle variabili d'ambiente (import.meta.env) del sito; esempi in sito/.env.example.

## sito/src/components/blog/
- `sito/src/components/blog/ArticleCard.astro` — Card di un articolo (titolo h2; h3 se variant compact): elenchi del blog, home, articoli correlati.
- `sito/src/components/blog/ArticleMeta.astro` — Riga autore, date e tempo di lettura in testa ad articoli, calcolatori (ToolGuide) e guide NASpI.
- `sito/src/components/blog/AvvisamiWhatsApp.astro` — Riquadro "Avvisami": invito al canale WhatsApp ufficiale e alla pagina /scadenze.
- `sito/src/components/blog/BoxCollegati.astro` — Riquadro "Leggi anche" in fondo agli articoli elencati in ~/data/box-articoli.ts: guide collegate e pulsante Prenota.
- `sito/src/components/blog/Disclaimer.astro` — Riquadro "Avvertenze" (testo DISCLAIMER di consts.ts) in fondo ad articoli, calcolatori e guide.
- `sito/src/components/blog/LandingArticles.astro` — Articoli del blog collegati a una pagina servizio (per categoria).
- `sito/src/components/blog/PortaleNaspi.astro` — Guide e strumenti su NASpI e disoccupazione.
- `sito/src/components/blog/RelatedArticles.astro` — Sezione "Articoli correlati" (ArticleCard) in fondo ad articoli, calcolatori e guide NASpI.
- `sito/src/components/blog/ServizioCollegato.astro` — Riquadro "servizio collegato" nelle pagine .astro (negli articoli lo inserisce sync-content.mjs).
- `sito/src/components/blog/WhyFlaiano.astro` — Riquadro scuro "Vuoi che ce ne occupiamo noi?" in fondo ad articoli e guide: testo e pulsanti cambiano con la categoria.

## sito/src/components/contatti/
- `sito/src/components/contatti/EmbedMap.astro` — Riquadro mappa di /contatti: indirizzo e link a Google Maps (nessuna mappa incorporata).
- `sito/src/components/contatti/OpeningHours.astro` — Orari di apertura e prossime chiusure (HOURS, CLOSURES di consts.ts) nella pagina /contatti.

## sito/src/components/documenti/
- `sito/src/components/documenti/AssistenzaUfficio.astro` — "C'è un ufficio vero" (Antonio, 23/12/2026): i documenti online li eroga l'ufficio, per qualsiasi problema risponde una persona al telefono in orario di ufficio.
- `sito/src/components/documenti/ComeFunziona.astro` — Come funziona l'ordine di un documento online, in 4 passi con una barra che avanza (richiesta di Antonio del 20/12/2026: "chiaro, a scanso di equivoci, con qualche animazione").
- `sito/src/components/documenti/CondizioniDocumenti.astro` — Condizioni del servizio dei documenti online: uniche per /visure-catastali e /documenti-online/<slug>.
- `sito/src/components/documenti/CopertinaDocumento.astro` — Illustrazione della testata di /documenti-online/<slug> e /documenti-online: un foglio con i dati INVENTATI dell'esempio, appoggiato su una tessera del colore del gruppo, con il timbro "PDF" e l'adesivo dei tempi.
- `sito/src/components/documenti/DocumentiInVista.astro` — Riquadro "Documenti e visure online" (Antonio, 23/12/2026: "non trovo sul sito tasti o collegamenti"): home, /servizi e pagine servizio vicine.
- `sito/src/components/documenti/DocumentiOnline.svelte` — Documenti online (visure catastali, ispezioni ipotecarie): ordine e pagina dell'ordine.
- `sito/src/components/documenti/EsempioDocumento.astro` — Esempio di documento con dati INVENTATI per le pagine /documenti-online/<slug>: non è un fac-simile ufficiale.
- `sito/src/components/documenti/GuidaDocumenti.astro` — "Quale documento ti serve?": scegli la situazione, vedi i documenti giusti in ordine con prezzo e tempi.
- `sito/src/components/documenti/IconaDocumento.astro` — Tessera quadrata con l'icona di un documento o di un gruppo (colori del gruppo in CATEGORIE[...].tema).
- `sito/src/components/documenti/JsonLdDocumento.astro` — Dati strutturati di un documento online (Service con un'offerta per voce + Breadcrumb): prezzi da ordini.py, tempi e testi da documenti-online.ts.
- `sito/src/components/documenti/RicercaDocumenti.astro` — Barra di ricerca dei documenti online (Antonio, 23/12/2026): /documenti-online e /visure-catastali.
- `sito/src/components/documenti/RicercaDocumenti.svelte` — (senza descrizione)
- `sito/src/components/documenti/SceltaElenco.svelte` — Provincia, comune: si scrivono le prime lettere e si tocca il pulsante giusto.
- `sito/src/components/documenti/Scelte.svelte` — Domanda con pulsanti grandi (gruppo di radio): sostituisce i menu a tendina nel modulo dei documenti online.
- `sito/src/components/documenti/TempiDocumento.astro` — Etichetta con i tempi di consegna di un documento online (verde: subito o pochi minuti; arancio: ore; viola: giorni).

## sito/src/components/home/
- `sito/src/components/home/BookingCTA.astro` — Fascia finale "Prenota in 30 secondi" (calendario, WhatsApp, telefono): home, servizi, blog, FAQ.
- `sito/src/components/home/DomandeMomento.astro` — "Le domande del momento" (28/11/2026): le domande più cercate del mese con la risposta in una riga e il link all'articolo.
- `sito/src/components/home/OpenNow.astro` — Pill "aperti ora / chiusi" calcolata nel browser sull'ora di Roma (orari da consts).
- `sito/src/components/home/OrariBreve.astro` — Orari in una riga (e prossime chiusure), letti da HOURS e CLOSURES di consts.ts.

## sito/src/components/illustrations/
- `sito/src/components/illustrations/DocumentStack.astro` — Illustrazione SVG di una pila di documenti; nessun import al 28/11/2026 (codice morto).
- `sito/src/components/illustrations/FamilyShield.astro` — Illustrazione SVG di una famiglia con scudo; nessun import al 28/11/2026 (codice morto).
- `sito/src/components/illustrations/HeroBlob.astro` — Illustrazione SVG decorativa, usata solo dalla pagina 404.
- `sito/src/components/illustrations/Logo.astro` — Logo Centro Pratiche Flaiano - grafica "giovane" (nov 2026).
- `sito/src/components/illustrations/RomaSkyline.astro` — Illustrazione SVG del profilo di Roma, usata solo in /chi-siamo.
- `sito/src/components/illustrations/ZoneMap.astro` — Mappa SVG stilizzata Municipio III di Roma con punti per le zone servite.

## sito/src/components/layout/
- `sito/src/components/layout/Analytics.astro` — Statistiche: Google Analytics 4 con Consent Mode v2 e Microsoft Clarity (partono solo dopo "Accetta") + Vercel Web Analytics (senza cookie).
- `sito/src/components/layout/Breadcrumb.astro` — Briciole di pane visibili (Home > ...) con i dati BreadcrumbList (JsonLdBreadcrumb).
- `sito/src/components/layout/ClosureNotice.astro` — Avviso di chiusura: compare da solo nei giorni prima e durante la chiusura, poi sparisce (data di Roma, nel browser).
- `sito/src/components/layout/DomandeWhatsApp.astro` — Tre domande prima di aprire WhatsApp (31/12/2026, richiesta di Antonio: "arrivano messaggi troppo vaghi").
- `sito/src/components/layout/Footer.astro` — Piè di pagina di tutte le pagine: contatti, orari, colonne da LANDING (campo area) e categorie.
- `sito/src/components/layout/GinevraVoce.astro` — Ginevra, l'assistente AI di GHL (richiesta di Antonio del 14/12/2026).
- `sito/src/components/layout/MobileActionBar.astro` — Barra fissa in basso solo su smartphone: le tre azioni che portano un contatto.
- `sito/src/components/layout/MobileMenu.svelte` — Menu a tendina per telefono (isola Svelte, client:load in Navbar.astro), voci da NAV di consts.ts.
- `sito/src/components/layout/Navbar.astro` — Barra in alto di tutte le pagine (BaseLayout): logo, voci NAV di consts.ts, Prenota, menu mobile.
- `sito/src/components/layout/OfficeGallery.astro` — Foto reali dell'ufficio (dalla scheda Google, caricate dal titolare; ritocco luce e nitidezza il 23/11/2026).
- `sito/src/components/layout/PageAside.astro` — Colonna laterale delle pagine lunghe (articoli, calcolatori, guide NASpI) sugli schermi da 1200 px in su (27/11/2026).
- `sito/src/components/layout/WhatsAppFab.astro` — Pulsante WhatsApp flottante (BaseLayout; hideWhatsAppFab lo toglie; da 1200px sparisce con PageAside).

## sito/src/components/pensione/
- `sito/src/components/pensione/Attesa.svelte` — Riquadro di attesa della stima pensione: foglio "letto" da una riga luminosa, passi che si spuntano, tempo trascorso.
- `sito/src/components/pensione/StimaPensioneForm.svelte` — Questionario "Stima e Calcolo della pensione".

## sito/src/components/search/
- `sito/src/components/search/ricerca.ts` — Confronto tra quello che la persona scrive e le parole di `src/data/ricerca-sinonimi.ts`.
- `sito/src/components/search/SearchBox.astro` — Casella di ricerca: manda a /cerca?q=... (la ricerca vera gira lì, con l'indice Pagefind creato in build).

## sito/src/components/seo/
- `sito/src/components/seo/JsonLdArticle.astro` — Dati strutturati BlogPosting/NewsArticle degli articoli del blog (usato da ArticleLayout).
- `sito/src/components/seo/JsonLdBreadcrumb.astro` — Dati strutturati BreadcrumbList; usato solo da components/layout/Breadcrumb.astro.
- `sito/src/components/seo/JsonLdFaq.astro` — Dati strutturati FAQPage da una lista { question, answer }: layout, zone, situazioni, FAQ, home.
- `sito/src/components/seo/JsonLdLocalBusiness.astro` — Dati strutturati LocalBusiness dell'ufficio su ogni pagina (BaseLayout), tutti da consts.ts.
- `sito/src/components/seo/JsonLdService.astro` — JSON-LD Service + Breadcrumb per le pagine servizio-funnel.
- `sito/src/components/seo/SEO.astro` — Meta del <head> (title, description, canonical, Open Graph, robots); usato da BaseLayout.

## sito/src/components/situazioni/
- `sito/src/components/situazioni/SituazionePage.astro` — Pagina "per situazione di vita" (27/11/2026).

## sito/src/components/tools/
- `sito/src/components/tools/AltriCalcolatori.astro` — Riquadro "Altri calcolatori gratuiti" (27/11/2026) da mettere in fondo alle pagine, dopo il testo.
- `sito/src/components/tools/InvaliditaPercorso.svelte` — Calcolo della percentuale di invalidità a 3 passi (Malattie con la chat, Domande, Risultato) nello slot "tool" di /calcolo-percentuale-invalidita, montato con client:load.
- `sito/src/components/tools/ProssimoPasso.astro` — "Passo successivo" sotto un calcolatore (7/12/2026, piano conversioni approvato da Antonio): dopo il risultato chi ha fatto il calcolo trova subito Prenota e un WhatsApp con il messaggio già scritto …
- `sito/src/components/tools/RichiestaAssegnoUnico.astro` — "Chiedi la domanda online": quattro risposte che preparano il messaggio WhatsApp per la domanda di Assegno Unico a distanza (28/12/2026, ok di Antonio).
- `sito/src/components/tools/RichiestaInvalidita.astro` — "Fai domanda con noi": 4 domande che preparano il messaggio WhatsApp per una pratica di invalidità o 104 (23/12/2026, richiesta di Antonio: più persone che presentano la domanda di invalidità con noi).

## sito/src/components/ui/
- `sito/src/components/ui/Accordion.svelte` — Vecchie FAQ apribili in Svelte, sostituite da FaqList.astro (27/11/2026): nessun import, non usare.
- `sito/src/components/ui/Badge.astro` — Etichetta colorata (varianti neutral, brand, accent...); nessun import al 28/11/2026 (codice morto).
- `sito/src/components/ui/BannerPagamenti.astro` — Banner che porta a /pagamenti-inps (richiesta di Antonio del 26/11/2026).
- `sito/src/components/ui/Button.astro` — Pulsante o link con varianti e icona: usato in 404, /contatti, /zone e ZonaPage.
- `sito/src/components/ui/CalendarioPratica.astro` — Riquadro con il calendario GHL dentro una pagina di servizio (31/12/2026, richiesta di Antonio per la pratica caregiver: "metti il box per le prenotazioni").
- `sito/src/components/ui/Card.astro` — Contenitore a scheda generico; nessun import al 28/11/2026 (codice morto).
- `sito/src/components/ui/ChiusuraAcquisti.astro` — Riga vicino ai pulsanti di acquisto: durante una chiusura (CLOSURES) dice quando iniziamo a lavorare.
- `sito/src/components/ui/DaCasa.astro` — Blocco "Fallo da casa": uguale in tutte le pagine servizio, subito prima di "Come preferisci?".
- `sito/src/components/ui/FaqList.astro` — Domande frequenti come riquadri apribili <details> (27/11/2026): sostituisce Accordion.svelte.
- `sito/src/components/ui/GoogleReviews.astro` — Recensioni Google trascritte, con il link per verificarle sulla scheda.
- `sito/src/components/ui/PraticheFamiglia.astro` — "Serve anche una di queste pratiche?" (23/12/2026, ok di Antonio: spingere successioni, affitti, colf e invalidità).
- `sito/src/components/ui/SectionHeading.astro` — Titolo di sezione con occhiello e sottotitolo (h1/h2/h3): servizi, blog, zone, contatti, FAQ.
- `sito/src/components/ui/ServiceBlock.astro` — Card servizio nello stile "giovane": colori a rotazione, icona viola/lime, link al funnel giusto.
- `sito/src/components/ui/ServiceLanding.astro` — Pagina servizio nello stesso stile delle landing (ISEE, 730, NASpI...): usa le classi di /landing.css.
- `sito/src/components/ui/ShareBar.astro` — Pulsanti "Condividi": WhatsApp, Facebook, email, copia link e, sui telefoni, il menu di condivisione del sistema.
- `sito/src/components/ui/SiislOnline.astro` — Acquisto online del SIISL nella pagina /siisl (22/12/2026, ok di Antonio): passi, pagamento GHL, tessera, condizioni.
- `sito/src/components/ui/SuccessioniCalc.astro` — Calcolatore delle imposte di successione (successioni aperte dal 1/1/2025, autoliquidazione).
- `sito/src/components/ui/VerificaSuccessione.astro` — Verifica veloce "Ti serve la successione?" (22/12/2026): al massimo 6 domande, una per volta, poi esito, scadenza, documenti, spesa e messaggio WhatsApp già scritto.
- `sito/src/components/ui/VideoUfficiale.astro` — Video ufficiale di un ente pubblico (INPS, Agenzia Entrate-Riscossione, Roma Capitale), 19/12/2026.

## sito/src/components/zone/
- `sito/src/components/zone/ZonaPage.astro` — Struttura comune delle pagine "zona servita".

## sito/src/data/
- `sito/src/data/banche-isee.ts` — Guida "Saldo e giacenza media, banca per banca" (/saldo-giacenza-mutuo-isee), richiesta da Antonio il 23/12/2026.
- `sito/src/data/bonus.json` — Scopri cosa ti spetta - catalogo misure (Roma e Lazio)
- `sito/src/data/box-articoli.ts` — Riquadro "Leggi anche" in fondo a un articolo scelto (31/12/2026, richiesta di Antonio): 3 guide collegate e pulsante Prenota.
- `sito/src/data/calcolatori.ts` — Calcolatori e test gratuiti del sito (27/11/2026).
- `sito/src/data/dacasa.ts` — Dati del blocco "Fallo da casa" (componente ui/DaCasa.astro), 14/11/2026.
- `sito/src/data/date-pagine.json` — (senza descrizione)
- `sito/src/data/documenti-online.ts` — Catalogo dei documenti online venduti dal sito (pagine /documenti-online e /documenti-online/<slug>).
- `sito/src/data/domande-momento.ts` — "Le domande del momento" (28/11/2026): riquadro in home e in fondo a /pagamenti-inps (componente src/components/home/DomandeMomento.astro).
- `sito/src/data/guida-documenti.ts` — "Quale documento ti serve?" su /documenti-online: dalla situazione della persona ai documenti giusti, in ordine (Antonio, 22/12/2026: renderlo facile).
- `sito/src/data/invalidita-dm-1992.json` — (senza descrizione)
- `sito/src/data/invalidita-guida-dati.ts` — Percorso guidato di /calcolo-percentuale-invalidita (29/11/2026, richiesta di Antonio): parti del corpo (aree), condizioni con una domanda facile sulla gravità, nome semplice di ognuna delle 428 voci del DM 5/2/1992.
- `sito/src/data/invalidita-inps.ts` — Voci delle Linee guida INPS per l'accertamento degli stati invalidanti usate da /calcolo-percentuale-invalidita per le malattie che la tabella del DM Sanità 5/2/1992 non ha (pressione alta, artrosi, …
- `sito/src/data/invalidita-stati.ts` — Fatti verificati per il percorso guidato di /calcolo-percentuale-invalidita: cecità, sordità, minori, over 67, criteri del DM 94/2025 (diabete di tipo 2, autismo, sclerosi multipla), domanda a Roma, over 70, legge 104.
- `sito/src/data/pacchetti-documenti.ts` — Pacchetti di documenti online (Antonio, 30/12/2026): più documenti con un solo ordine e un solo prezzo.
- `sito/src/data/pagamenti.ts` — Banner "Prossimi pagamenti INPS" (home e articoli) e mese principale della pagina /pagamenti-inps.
- `sito/src/data/percorso-documenti.ts` — Percorso di scelta nel modulo dei documenti online (Antonio, 23/12/2026: pulsanti al posto dei menu a tendina, facile anche per chi non è del mestiere).
- `sito/src/data/prezzi-documenti.ts` — Prezzi dei documenti online (IVA compresa), letti alla build da sito/api/_documenti/ordini.py (PREZZI e NOMI): è la stessa fonte del modulo d'ordine e del controllo con GHL (controllo_prezzi_ghl), …
- `sito/src/data/recensioni.ts` — Recensioni lasciate dai clienti sulla scheda Google dell'ufficio, trascritte così come sono (controllo del 10/11/2026: 5,0 su 299 recensioni).
- `sito/src/data/ricerca-documenti.mjs` — Barra di ricerca dei documenti online (richiesta di Antonio del 23/12/2026): parole con cui le persone chiamano ogni documento.
- `sito/src/data/ricerca-sinonimi.ts` — Parole comuni → pagine del sito.
- `sito/src/data/richiesta-online.ts` — Scelte della pagina /richiesta ("Fallo online" della home e di /prenota).
- `sito/src/data/servizio-collegato.mjs` — Riquadro "servizio collegato" in alto negli articoli più letti (richiesta di Antonio del 17/12/2026).
- `sito/src/data/situazioni.ts` — Pagine "per situazione di vita" (27/11/2026): per chi non sa come si chiama la pratica ma sa cosa gli è successo.
- `sito/src/data/verifica-successione.ts` — Domande e regole della verifica "Ti serve la successione?" (componente ui/VerificaSuccessione.astro).
- `sito/src/data/volture-decesso.ts` — Voci della pagina /volture-dopo-decesso (23/12/2026).

## sito/src/fragments/
- `sito/src/fragments/730.html` — Frammento HTML grezzo incollato in `sito/src/consts.ts`, `sito/src/pages/730.astro`.
- `sito/src/fragments/assegno-unico.html` — Frammento HTML grezzo incollato in `sito/src/pages/assegno-unico.astro`.
- `sito/src/fragments/grazie.html` — Frammento HTML grezzo incollato in `sito/src/pages/grazie.astro`.
- `sito/src/fragments/invalidita-104.html` — Frammento HTML grezzo incollato in `sito/src/consts.ts`, `sito/src/pages/invalidita-104.astro`.
- `sito/src/fragments/isee.html` — Frammento HTML grezzo incollato in `sito/src/pages/isee.astro`.
- `sito/src/fragments/naspi.html` — Frammento HTML grezzo incollato in `sito/src/pages/naspi.astro`.
- `sito/src/fragments/successioni.html` — Frammento HTML grezzo incollato in `sito/src/consts.ts`.

## sito/src/layouts/
- `sito/src/layouts/ArticleLayout.astro` — Layout degli articoli del blog (/blog/<slug>): indice, FAQPage dal markdown, colonna PageAside.
- `sito/src/layouts/BaseLayout.astro` — Layout base di ogni pagina: head SEO e LocalBusiness, Navbar, <main> indicizzato da Pagefind, Footer.
- `sito/src/layouts/NaspiGuideLayout.astro` — Pagine guida su NASpI e disoccupazione (arrivate dal portale domandedisoccupazione.it).
- `sito/src/layouts/ToolGuideLayout.astro` — Pagine strumento (calcolatori) impaginate come gli articoli del blog: stessi elementi di ArticleLayout e NaspiGuideLayout (copertina, autore, date, tempo di lettura, "In breve" con pulsante Prenota …

## sito/src/lib/
- `sito/src/lib/adi.ts` — Calcolo dell'Assegno di inclusione (ADI): valori e regole in vigore nel 2026 (verificati il 27/11/2026).
- `sito/src/lib/contributo-caregiver.ts` — Profilo di caregiver familiare e contributo economico (pagina /calcolo-contributo-caregiver, 23/12/2026, richiesta di Antonio: "è stata approvata la legge sui caregiver, produci tutto il necessario").
- `sito/src/lib/costo-colf.ts` — Costo di colf, badanti e baby sitter 2026 (lavoro domestico).
- `sito/src/lib/invalidita-benefici.ts` — Cosa spetta in base alla percentuale di invalidità civile (adulti in età da lavoro), usato da /calcolo-percentuale-invalidita.
- `sito/src/lib/invalidita-chat.ts` — Chat di /calcolo-percentuale-invalidita (29/11/2026): la persona racconta le sue malattie, la funzione api/trova-invalidita (repo domande-disoccupazione-web, chiave OpenRouter già lì) propone codici …
- `sito/src/lib/invalidita-guida.ts` — Percorso guidato di /calcolo-percentuale-invalidita: aree, condizioni, nomi semplici, ricerca e "cosa portare".
- `sito/src/lib/invalidita-percorso.ts` — Logica del percorso a passi di /calcolo-percentuale-invalidita (Malattie, Domande, Risultato), senza interfaccia.
- `sito/src/lib/invalidita.ts` — Stima della percentuale di invalidità civile con la tabella del DM Sanità 5 febbraio 1992 (pagina /calcolo-percentuale-invalidita).
- `sito/src/lib/pensione-casalinghe.ts` — Pensione del Fondo casalinghe e casalinghi dell'INPS (27/12/2026, richiesta di Antonio).
- `sito/src/lib/ravvedimento.ts` — Ravvedimento operoso per omesso o tardivo versamento di IMU, TARI e altri tributi senza dichiarazione periodica (pagina /calcolo-ravvedimento-operoso, 21/12/2026; richiesta di Antonio: "tutti i calcolatori che servono").
- `sito/src/lib/rehype-a11y.mjs` — Accessibilita degli articoli (regola del 24/11/2026): vale per tutto il markdown.
- `sito/src/lib/rehype-faq.mjs` — Domande frequenti degli articoli come riquadri apribili (richiesta di Antonio del 26/11/2026).
- `sito/src/lib/remark-cta.mjs` — Trasforma in un grande pulsante i rimandi a calcolatori e documenti scaricabili.
- `sito/src/lib/somma-aggiuntiva.ts` — Stima della somma aggiuntiva (somma non imponibile) su NASpI, disoccupazione agricola e cassa integrazione (pagina /calcolo-somma-aggiuntiva-naspi, 21/12/2026; richiesta di Antonio: "tutti i calcolatori che servono").
- `sito/src/lib/tfr-colf.ts` — TFR di colf, badanti e baby sitter (lavoro domestico).
- `sito/src/lib/video-ufficiale.mjs` — Video ufficiali di enti pubblici (INPS, Agenzia Entrate-Riscossione, Roma Capitale) nel riquadro di YouTube.

## sito/src/naspi/
- `sito/src/naspi/AnticipoNaspi.tsx` — Calcolatore anticipo NASpI (grafica rifatta il 26/11/2026 per la pagina impaginata come gli articoli: ToolGuideLayout).
- `sito/src/naspi/calculations.ts` — Calcoli NASpI e anticipo NASpI.
- `sito/src/naspi/constants.ts` — Parametri NASpI 2026.
- `sito/src/naspi/ConversionCTA.tsx` — Riquadro "Vuoi che ci pensiamo noi?" del calcolatore NASpI (telefono e WhatsApp scritti qui).
- `sito/src/naspi/FondoGaranziaCheck.tsx` — Verifica Fondo di garanzia INPS (TFR e ultime mensilità) nella guida /naspi/fondo-garanzia-tfr.
- `sito/src/naspi/geminiService.ts` — Lettura dei documenti: /api/analyze-document (Mistral OCR per i PDF, Claude Sonnet per trascrivere, conti fatti dal codice).
- `sito/src/naspi/LegalDisclaimer.tsx` — Avvertenze del calcolatore NASpI con la data LAST_UPDATED di constants.ts (usato da NaspiCalculator).
- `sito/src/naspi/NaspiCalculator.tsx` — Calcolatore NASpI (grafica rifatta il 26/11/2026 per la pagina impaginata come gli articoli: ToolGuideLayout).
- `sito/src/naspi/ScadenzeNaspi.tsx` — Scadenze della domanda NASpI e decorrenza dalla data di cessazione: /naspi e /naspi/domanda.
- `sito/src/naspi/types.ts` — Tipi ed enum condivisi dagli strumenti NASpI (motivo della cessazione, modalità, dati del calcolo).

## sito/src/pages/
- `sito/src/pages/404.astro` — Pagina 404 (noindex) con casella di ricerca e link alle pagine principali.
- `sito/src/pages/730.astro` — Pagina servizio 730: frammento HTML con sostituzioni controllate (la build si ferma se il testo cambia).
- `sito/src/pages/adi-sfl.astro` — Pagina servizio ADI e SFL (ServiceLanding): domanda a Roma Vigne Nuove.
- `sito/src/pages/anticipo-naspi.astro` — Anticipo NASpI (pagina arrivata dal portale domandedisoccupazione.it il 25/11/2026; dal 26/11/2026 impaginata come gli articoli con ToolGuideLayout, calcolo ricontrollato).
- `sito/src/pages/assegno-unico.astro` — Pagina servizio Assegno Unico: frammento HTML con sostituzioni controllate, DaCasa, FAQPage.
- `sito/src/pages/assegno-vedovanza.astro` — Assegno di vedovanza: ANF su pensione ai superstiti da lavoro dipendente per il vedovo/la vedova inabile.
- `sito/src/pages/bonus-famiglia.astro` — Pagina servizio bonus nido, bonus nuovi nati e maternità (ServiceLanding).
- `sito/src/pages/calcolatori.astro` — /calcolatori - Tutti gli strumenti gratuiti del sito in una pagina (27/11/2026).
- `sito/src/pages/calcolo-assegno-inclusione.astro` — Calcolo dell'importo dell'Assegno di inclusione (ADI) (27/11/2026, richiesta di Antonio).
- `sito/src/pages/calcolo-assegno-unico.astro` — Calcolo Assegno Unico 2026.
- `sito/src/pages/calcolo-bollo-auto.astro` — Calcolo bollo auto Lazio: esenzioni + importo.
- `sito/src/pages/calcolo-congedo-parentale.astro` — Calcolo congedo parentale.
- `sito/src/pages/calcolo-contributo-caregiver.astro` — Contributo caregiver 2027: verifica del profilo e del massimo del contributo (23/12/2026, richiesta di Antonio dopo il voto definitivo del Senato).
- `sito/src/pages/calcolo-costo-colf-badante.astro` — Calcolatore del costo di colf, badanti e baby sitter 2026 (25/11/2026).
- `sito/src/pages/calcolo-imposte-successione.astro` — Calcolatore imposte di successione (SuccessioniCalc), impaginazione da calcolatori-larghi.css.
- `sito/src/pages/calcolo-maternita-congedi.astro` — Calcolo maternità e congedi: calendario completo (maternità all'80%, paternità al 100%, congedo parentale all'80% e al 30%).
- `sito/src/pages/calcolo-naspi.astro` — Calcolo NASpI (strumento arrivato dal portale domandedisoccupazione.it il 25/11/2026; dal 26/11/2026 impaginato come gli articoli con ToolGuideLayout e logica ricontrollata).
- `sito/src/pages/calcolo-pensione-casalinghe.astro` — Calcolo della pensione del Fondo casalinghe INPS (27/12/2026, richiesta di Antonio: "capire i requisiti e quanto spetta").
- `sito/src/pages/calcolo-percentuale-invalidita.astro` — Calcolo (stima) della percentuale di invalidità civile con la tabella del DM Sanità 5 febbraio 1992 (29/11/2026, richiesta di Antonio).
- `sito/src/pages/calcolo-ravvedimento-operoso.astro` — Calcolo del ravvedimento operoso per IMU, TARI e altri tributi senza dichiarazione periodica (21/12/2026, strategia dei calcolatori approvata da Antonio).
- `sito/src/pages/calcolo-somma-aggiuntiva-naspi.astro` — Calcolo della somma aggiuntiva (somma non imponibile) su NASpI, disoccupazione agricola e cassa integrazione (21/12/2026, strategia dei calcolatori approvata da Antonio: oltre 3.000 impressioni in 90 …
- `sito/src/pages/calcolo-tfr-colf-badanti.astro` — Calcolatore del TFR di colf, badanti e baby sitter (26/11/2026).
- `sito/src/pages/caregiver.astro` — Caregiver familiare: cosa spetta, distinto per livello (Stato/INPS, fisco, Regione Lazio, Roma Capitale).
- `sito/src/pages/cartelle-rateizzazione.astro` — Pagina servizio cartelle esattoriali e rateizzazione (ServiceLanding).
- `sito/src/pages/cerca.astro` — Ricerca interna.
- `sito/src/pages/certificazioni.astro` — Richiesta certificazioni INPS: stesso indirizzo (/certificazioni) e stesso sondaggio GHL della pagina che stava su praticheflaiano.it ("RICHIESTE CERTIFICAZIONI sondaggio").
- `sito/src/pages/chi-siamo.astro` — Pagina /chi-siamo: chi siamo, credenziali CAF e patronato (ORG_CREDENTIALS), foto dell'ufficio.
- `sito/src/pages/colf-badanti.astro` — Pagina servizio colf e badanti (ServiceLanding), esempi di costo da lib/costo-colf.ts.
- `sito/src/pages/contatti.astro` — Pagina /contatti: indirizzo, orari (OpeningHours), mappa (EmbedMap) e foto dell'ufficio.
- `sito/src/pages/contratti-affitto.astro` — Pagina servizio registrazione dei contratti d'affitto (ServiceLanding).
- `sito/src/pages/cookie.astro` — Cookie policy (testo legale, data in updatedAt).
- `sito/src/pages/cosa-portare.astro` — /cosa-portare - Documenti da portare per ogni pratica.
- `sito/src/pages/cude.astro` — CUDE - Contrassegno Unificato Disabili Europeo, a Roma.
- `sito/src/pages/dimissioni-online.astro` — Pagina servizio dimissioni online (ServiceLanding, DaCasa) con FAQ da Search Console.
- `sito/src/pages/disability-card.astro` — Carta europea della disabilità (Disability Card).
- `sito/src/pages/faq.astro` — Domande frequenti generali (FaqList e FAQPage) con colonna PageAside (classi .pl).
- `sito/src/pages/grazie.astro` — Pagina di ringraziamento dopo i moduli (noindex): corpo nel frammento grazie.html.
- `sito/src/pages/imu-tari.astro` — Pagina servizio IMU e TARI a Roma (ServiceLanding).
- `sito/src/pages/index.astro` — Home: ricerca, situazioni, calcolatori, servizi, domande del momento, articoli, recensioni, FAQ.
- `sito/src/pages/info.astro` — Biglietto da visita digitale: e la pagina dei QR stampati (prima su GHL a praticheflaiano.it/info).
- `sito/src/pages/invalidita-104.astro` — Pagina servizio invalidità civile e 104: frammento HTML grezzo e FAQPage scritta a mano.
- `sito/src/pages/isee.astro` — Pagina servizio ISEE: frammento isee.html con sezioni aggiunte e FAQ (build ferma se il testo cambia).
- `sito/src/pages/llms.txt.ts` — llms.txt - https://llmstxt.org/ Indice in markdown del sito per facilitare l'indicizzazione da parte degli LLM.
- `sito/src/pages/luce-gas.astro` — Pagina servizio luce e gas: controllo delle bollette in ufficio (ServiceLanding).
- `sito/src/pages/mandato.astro` — Compilazione del mandato di patronato: stesso sondaggio GHL "Compilazione Mandato" della pagina che stava su praticheflaiano.it/termini_e_condizioni-mandato.
- `sito/src/pages/naspi.astro` — Pagina servizio NASpI: frammento diviso su <!--STRUMENTO--> (ScadenzeNaspi), modulo GHL, FAQPage.
- `sito/src/pages/note-legali.astro` — Note legali (dati dell'associazione da ORG_CREDENTIALS di consts.ts).
- `sito/src/pages/pagamenti-inps.astro` — Pagina fissa "Pagamenti INPS": l'URL resta /pagamenti-inps, cambia solo il mese.
- `sito/src/pages/pensioni.astro` — Pagina servizio patronato pensioni (ServiceLanding).
- `sito/src/pages/prenota-isee.astro` — Prenotazione ISEE 2027 con il calendario dentro la pagina (21/12/2026, piano "prenotazioni ISEE" di Antonio, solo organico).
- `sito/src/pages/prenota.astro` — Pagina /prenota (rifatta il 26/12/2026, ok di Antonio dopo la prova da telefono): prima si sceglie la pratica, poi il calendario giusto si apre dentro la pagina.
- `sito/src/pages/prezzi.astro` — /prezzi - Prezzi delle pratiche (27/11/2026, aggiornato il 28/11/2026).
- `sito/src/pages/privacy.astro` — Privacy policy (testo legale).
- `sito/src/pages/quale-isee.astro` — Strumento interattivo "Quale ISEE ti serve": domande a scelta, risultato con tipo di ISEE, spiegazione, documenti e contatti.
- `sito/src/pages/raccomandata-send.astro` — Pagina servizio ritiro raccomandate SEND (ServiceLanding).
- `sito/src/pages/recensioni.astro` — Pagina /recensioni: le recensioni Google trascritte (GoogleReviews).
- `sito/src/pages/red-invciv.astro` — Pagina servizio RED, ICRIC, ICLAV e ACC.AS/PS (ServiceLanding).
- `sito/src/pages/richiesta.astro` — "Fallo online" (noindex): prima la scelta della pratica, poi il modulo generico solo per ciò che non ha un percorso suo.
- `sito/src/pages/rss.xml.ts` — Feed RSS del blog (/rss.xml) dagli articoli visibili.
- `sito/src/pages/saldo-giacenza-mutuo-isee.astro` — Guida per l'ISEE: saldo, giacenza media e mutuo residuo banca per banca, con riquadri apribili (<details>) e ricerca.
- `sito/src/pages/scadenze.astro` — Scadenze del mese.
- `sito/src/pages/siisl.astro` — SIISL per chi prende NASpI o DIS-COLL.
- `sito/src/pages/stima-pensione.astro` — Servizio a pagamento "Stima e Calcolo della pensione".
- `sito/src/pages/successioni.astro` — Pagina servizio successioni (ServiceLanding, SuccessioniCalc, DaCasa).
- `sito/src/pages/tesseramento.astro` — Pagina /tesseramento: tessera associativa, vantaggi pubblicati e domande frequenti.
- `sito/src/pages/visure-catastali.astro` — Documenti online: visure catastali e ispezioni ipotecarie ordinate e pagate dal sito (checkout GHL), richieste in automatico a Openapi (API Catasto).
- `sito/src/pages/volture-dopo-decesso.astro` — Vademecum "Volture dopo un decesso" (Antonio, 23/12/2026): cosa cambiare di nome, chi lo fa, entro quando, cosa portare.

## sito/src/pages/blog/
- `sito/src/pages/blog/[slug].astro` — Pagina di ogni articolo del blog: percorsi dagli articoli visibili, impaginazione ArticleLayout.
- `sito/src/pages/blog/index.astro` — Indice del blog (/blog): articolo in evidenza, elenco degli altri e categorie attive.

## sito/src/pages/blog/categoria/
- `sito/src/pages/blog/categoria/[category].astro` — Elenco degli articoli di una categoria; noindex e fuori sitemap sotto 3 articoli.

## sito/src/pages/blog/tag/
- `sito/src/pages/blog/tag/[tag].astro` — Elenco degli articoli di un tag; noindex sotto 3 articoli, sempre fuori dalla sitemap.

## sito/src/pages/data/
- `sito/src/pages/data/invalidita-malattie.json.ts` — Elenco delle malattie del percorso di /calcolo-percentuale-invalidita con parole comuni e livelli di gravità, senza percentuali (23/12/2026).
- `sito/src/pages/data/invalidita-voci.json.ts` — Elenco delle voci del DM 5/2/1992 con nome semplice e parole comuni, senza percentuali (29/11/2026).

## sito/src/pages/documenti-online/
- `sito/src/pages/documenti-online/[slug].astro` — /documenti-online/<slug>: pagina di un documento (cos'è, a cosa serve, esempio con dati inventati, richiesta e pagamento).
- `sito/src/pages/documenti-online/index.astro` — /documenti-online: tutti i documenti che si chiedono online (richiesta di Antonio del 20/12/2026).

## sito/src/pages/naspi/
- `sito/src/pages/naspi/did.astro` — DID online e NASpI (26/11/2026).
- `sito/src/pages/naspi/dis-coll.astro` — DIS-COLL, disoccupazione dei collaboratori (8/12/2026, chiesta da Antonio insieme al lavoro SEO su NASpI e anticipo).
- `sito/src/pages/naspi/domanda.astro` — Guida arrivata dal portale domandedisoccupazione.it il 25/11/2026 (stesso testo, verificato quel giorno sulle fonti in fondo).
- `sito/src/pages/naspi/fondo-garanzia-tfr.astro` — Guida arrivata dal portale domandedisoccupazione.it il 25/11/2026 (stesso testo, verificato quel giorno sulle fonti in fondo).
- `sito/src/pages/naspi/nuovo-lavoro.astro` — Nuovo lavoro durante la NASpI (26/11/2026).
- `sito/src/pages/naspi/pagamento.astro` — Quando arriva la NASpI e come controllare il pagamento (26/11/2026).
- `sito/src/pages/naspi/ricorso.astro` — Ricorso contro un provvedimento INPS sulla NASpI (25/11/2026).
- `sito/src/pages/naspi/sospensione.astro` — NASpI sospesa, decaduta o revocata (26/11/2026).

## sito/src/pages/riservata/
- `sito/src/pages/riservata/report-persona.astro` — Pagina riservata al titolare: richiesta di documenti a Openapi (Report Persona dell'API Risk e tutto il catalogo DocuEngine, letto da Openapi con prezzi e tempi), elenco delle richieste, download dei …

## sito/src/pages/servizi/
- `sito/src/pages/servizi/caf.astro` — Pagina /servizi/caf: servizi CAF (ServiceBlock) con domande frequenti.
- `sito/src/pages/servizi/index.astro` — Pagina /servizi: tutti i servizi divisi in CAF, patronato e servizi vari.
- `sito/src/pages/servizi/patronato.astro` — Pagina /servizi/patronato: servizi patronato (ServiceBlock), guide NASpI e domande frequenti.
- `sito/src/pages/servizi/servizi-vari.astro` — Pagina /servizi/servizi-vari: PEC, utenze, certificati, assicurazioni (ServiceBlock).

## sito/src/pages/siisl/
- `sito/src/pages/siisl/pagato.astro` — Pagina a cui torna chi ha pagato il SIISL online (link di pagamento GHL, noindex): cosa mandare su WhatsApp.

## sito/src/pages/situazioni/
- `sito/src/pages/situazioni/[slug].astro` — Una pagina per ogni situazione di vita (dati in src/data/situazioni.ts).
- `sito/src/pages/situazioni/index.astro` — Indice delle pagine "per situazione di vita" (27/11/2026): per chi non sa come si chiama la pratica ma sa cosa gli è successo.

## sito/src/pages/stima-pensione/
- `sito/src/pages/stima-pensione/pratica.astro` — Pagina della pratica di una stima: stato dopo il pagamento, conferma e avvio del calcolo, scarico del prospetto.
- `sito/src/pages/stima-pensione/recupera.astro` — Recupero del prospetto di una stima tramite il codice del QR (nell'ancora dell'indirizzo, così non finisce nei log del server) e la data di nascita.
- `sito/src/pages/stima-pensione/ufficio.astro` — Pagina riservata all'ufficio per una pratica della stima pensione: stato, motivi della verifica, prospetto, sblocco.

## sito/src/pages/visure-catastali/
- `sito/src/pages/visure-catastali/ordine.astro` — Pagina dell'ordine dei documenti online: stato, pagamento e download del PDF.

## sito/src/pages/zone/
- `sito/src/pages/zone/caf-patronato-bufalotta-porta-di-roma.astro` — Pagina zona Bufalotta e Porta di Roma (ZonaPage): trasporti, uffici vicini, FAQ.
- `sito/src/pages/zone/caf-patronato-fidene-serpentara-nuovo-salario.astro` — Pagina zona Fidene, Serpentara e Nuovo Salario (ZonaPage): trasporti, uffici vicini, FAQ.
- `sito/src/pages/zone/caf-patronato-labaro.astro` — Pagina zona Labaro (ZonaPage).
- `sito/src/pages/zone/caf-patronato-talenti-montesacro.astro` — Pagina zona Talenti e Montesacro (ZonaPage): trasporti, uffici vicini, FAQ.
- `sito/src/pages/zone/caf-patronato-tufello-conca-oro.astro` — Pagina zona Tufello e Conca d'Oro (ZonaPage): trasporti, uffici vicini, FAQ.
- `sito/src/pages/zone/caf-patronato-vigne-nuove.astro` — Pagina zona Vigne Nuove (ZonaPage), dove sta l'ufficio: trasporti, uffici vicini, FAQ.
- `sito/src/pages/zone/index.astro` — Indice delle zone servite nel Municipio III (/zone).

## sito/src/scripts/
- `sito/src/scripts/bonus-engine.js` — Motore "Cosa ti spetta": filtra le misure di src/data/bonus.json in base alle risposte.

## sito/src/styles/
- `sito/src/styles/calcolatori-larghi.css` — Calcolatori con impaginazione propria (27/11/2026): /calcolo-assegno-unico, /calcolo-bollo-auto, /calcolo-congedo-parentale, /calcolo-imposte-successione, /calcolo-maternita-congedi, /assegno-vedovanza.
- `sito/src/styles/global.css` — Stile globale: Tailwind v4, colori e font (Inter, Bricolage), articoli, .nz NASpI, SCHERMI LARGHI.

## sito/src/utils/
- `sito/src/utils/articles.ts` — Articoli della collezione: visibili per stato (ready/published), correlati, tag, percorso /blog/<slug>.
- `sito/src/utils/categories.ts` — Mapping delle 13 categorie ufficiali -> metadati di presentazione.
- `sito/src/utils/date.ts` — Helpers di formattazione date in italiano.
- `sito/src/utils/estrattoInps.ts` — Lettura dell'estratto conto contributivo INPS (PDF) lato browser: pdf.js estrae i frammenti di testo con la loro posizione e estrattoModel.ts li ricompone in righe e colonne (lettura diretta).
- `sito/src/utils/orari.ts` — Orari e chiusure in forma di frase, letti da HOURS e CLOSURES di consts.ts (mai scritti a mano).
- `sito/src/utils/reading-time.ts` — Stima il tempo di lettura in minuti (200 parole/min, italiano medio).

## sito/api/_documenti/
- `sito/api/_documenti/ordini.py` — Documenti online venduti dal sito: pagine /documenti-online (tutti) e /visure-catastali (Catasto e Conservatoria).
- `sito/api/_documenti/test_ordini.py` — Prove dei documenti online (/visure-catastali) con Openapi e GHL finti e archivio su cartella.

## sito/api/_lib/
- `sito/api/_lib/estrattoModel.ts` — Modello dati e regole pure per l'estratto conto contributivo INPS.

## sito/api/_pensione/
- `sito/api/_pensione/alternative.py` — Riga del confronto tra le alternative, uguale per il prospetto PDF e per la pagina della pratica.
- `sito/api/_pensione/archivio.py` — Archivio riservato delle stime (prospetto PDF, documenti caricati e dati della pratica).
- `sito/api/_pensione/conteggi_pensione.py` — Motore conteggi pensionistici - Centro Pratiche Flaiano (Patronato ENASC 102) Deterministico: stesso input JSON + stessa versione parametri = stesso output.
- `sito/api/_pensione/crm.py` — Collegamento con il CRM GoHighLevel: ogni pratica della stima pensione diventa un contatto, una opportunità nella pipeline "Calcolo Pensione", note con la storia della pratica e compiti per l'ufficio …
- `sito/api/_pensione/estratto_inps.py` — Lettura DIRETTA dell'estratto conto previdenziale INPS in PDF (senza OCR e senza modelli).
- `sito/api/_pensione/pratiche.py` — Pratiche della "Stima e Calcolo della pensione": registrazione prima del pagamento, prezzo, stati, avvio dell'elaborazione dopo il pagamento.
- `sito/api/_pensione/prospetto_pdf.py` — Prospetto PDF della Stima e Calcolo della pensione, con QR di recupero.
- `sito/api/_pensione/README.md` — Motore conteggi pensionistici
- `sito/api/_pensione/test_estratto.py` — Prova della lettura diretta dell'estratto (estratto_inps.py) su un estratto FINTO con la stessa impaginazione di quello vero: pagina ruotata di 90°, una cella per frammento di testo, intestazione …
- `sito/api/_pensione/test_pratiche.py` — Prova del flusso delle pratiche senza servizi esterni: archivio in una cartella temporanea, calcolo sostituito da una funzione finta.
- `sito/api/_pensione/test_regole.py` — Prove delle regole verificate nella revisione dell'11/11/2026 (motore, preparazione dei dati, lettura dell'estratto).
- `sito/api/_pensione/test_regressione.atteso.json` — (senza descrizione)
- `sito/api/_pensione/test_regressione.input.json` — (senza descrizione)
- `sito/api/_pensione/test_regressione.py` — Test di regressione del motore: stesso input + stessi parametri = stesso risultato.

## sito/api/_report/
- `sito/api/_report/report.py` — Documenti Openapi richiesti dall'ufficio dalla pagina riservata /riservata/report-persona.
- `sito/api/_report/test_report.py` — Prove del Report Persona con Openapi e GHL finti (un piccolo server locale) e archivio su cartella.

## sito/api/_sms/
- `sito/api/_sms/sms.py` — SMS veri con Openapi (sms.openapi.com) per le campagne delle scadenze, chiamati dai workflow di GHL.
- `sito/api/_sms/test_sms.py` — Prove degli SMS con Openapi e GHL finti.

## sito/api/documenti/
- `sito/api/documenti/ordine.py` — Documenti online - funzione pubblica della pagina /visure-catastali (vedi _documenti/ordini.py).
- `sito/api/documenti/pagamento.py` — Documenti online - avviso di pagamento da GHL (azione "Webhook" del workflow che parte dall'ordine dei prodotti "Documenti online").

## sito/api/ginevra/
- `sito/api/ginevra/cliente.py` — Ginevra (assistente AI di GHL, chat e voce): "è già nostro cliente?".

## sito/api/report/
- `sito/api/report/avviso.py` — Report Persona - avvisi e manutenzione, senza accesso dell'utente.
- `sito/api/report/persona.py` — Documenti Openapi - funzione della pagina riservata /riservata/report-persona (uso interno dell'ufficio).

## sito/api/sms/
- `sito/api/sms/invia.py` — POST /api/sms/invia con intestazione x-sms-chiave: lo chiama il workflow GHL di una campagna, un contatto per volta (i gruppi di 20 li fa l'azione Drip di GHL).

## sito/api/stima/
- `sito/api/stima/elabora.py` — Stima e Calcolo della pensione - elaborazione DOPO il pagamento.
- `sito/api/stima/invia.py` — Stima e Calcolo della pensione - invio del questionario PRIMA del pagamento.
- `sito/api/stima/leggi-estratto.ts` — PRELETTURA dell'estratto conto contributivo INPS (prima del pagamento), via OpenRouter.
- `sito/api/stima/pagamento.py` — Stima e Calcolo della pensione - avviso di pagamento da GHL (azione "Webhook" di un workflow che parte dall'ordine del prodotto).
- `sito/api/stima/pratica.py` — Stima e Calcolo della pensione - stato della pratica e avvio del calcolo.
- `sito/api/stima/prospetto.py` — Recupero del prospetto PDF di una stima: servono il codice della pratica (dal QR) e la data di nascita.

## sito/scripts/
- `sito/scripts/controllo-conoscenza.mjs` — Controllo della conoscenza scritta (regola di Antonio del 28/11/2026): segnala riferimenti a file che non esistono più, CLAUDE.md troppo lungo e regole per cartella i cui `paths` non trovano nessun file.
- `sito/scripts/controllo-invalidita-inps.py` — Controlla che ogni voce di sito/src/data/invalidita-inps.ts corrisponda alla riga delle Linee guida INPS (vault/riferimenti/linee-guida-inps-invalidita/testo.txt): pagina, codice ICD-9, minimo e …
- `sito/scripts/date-pagine.mjs` — Date vere di ultima modifica delle pagine, per il lastmod della sitemap (astro.config.mjs).
- `sito/scripts/esperienza.py` — Tabella "esperienza degli utenti" per pagina (skill esperienza-utenti).
- `sito/scripts/genera-og-card.py` — Genera le immagini OG 1200x630 degli articoli con lo stesso stile delle schede già pubblicate (fondo viola o blu notte, etichetta categoria verde lime, badge rosa del tipo, titolo bianco).
- `sito/scripts/generate-og-via-openrouter.py` — Genera immagini OG (Open Graph) per gli articoli del blog via OpenRouter + Google Gemini 2.5 Flash Image (Nano Banana).
- `sito/scripts/generate-team-hero.py` — Genera l'illustrazione editoriale del team CAF Centro Pratiche Flaiano per la sezione hero della home (4 persone in ufficio).
- `sito/scripts/inventario.mjs` — Inventario del sito: tutte le pagine (sito/src/pages), i calcolatori (src/data/calcolatori.ts) e gli articoli online del blog (content/<categoria>/*.md con status published o ready) con titolo e data di aggiornamento.
- `sito/scripts/mappa-codice.mjs` — Mappa del codice: una riga "percorso — scopo" per ogni file di sito/src, sito/api, sito/scripts e scripts/, raggruppata per cartella.
- `sito/scripts/pdf-tabella-invalidita.py` — Genera public/guide/tabella-percentuali-invalidita-civile-dm-1992.pdf dalle voci del DM 1992; si rilancia dalla radice del repo: python3 sito/scripts/pdf-tabella-invalidita.py
- `sito/scripts/sync-content.mjs` — Mirror dei contenuti markdown da ../content -> .content-mirror
- `sito/scripts/tabella-invalidita.py` — Tabella delle percentuali di invalidità civile (DM Sanità 5 febbraio 1992, GU n. 47 del 26/02/1992, S.O. n. 43) → sito/src/data/invalidita-dm-1992.json, usato da /calcolo-percentuale-invalidita.

## sito/scripts/controlli/
- `sito/scripts/controlli/_comune.mjs` — Parti comuni degli script di controllo `axe.mjs` e `larghezza.mjs`: Playwright del sistema, indirizzo di base, elenco delle pagine.
- `sito/scripts/controlli/axe.mjs` — Controllo di accessibilità con axe-core sulle pagine indicate, a 390 e 1366 px di larghezza.
- `sito/scripts/controlli/larghezza.mjs` — Misura della larghezza del contenuto e dello scorrimento orizzontale delle pagine indicate, a 390, 1366 e 1920 px.
- `sito/scripts/controlli/ricerca-documenti.mjs` — Prove della barra di ricerca dei documenti online: node scripts/controlli/ricerca-documenti.mjs (da sito/).

## scripts/
- `scripts/factcheck-via-openrouter.py` — Fact-check fallback via OpenRouter / DeepSeek V4 Pro.
- `scripts/social-img.js` — Immagine social 1080x1350 da un JSON (pill, title, items, out) con Playwright (font in scripts/fonts): node scripts/social-img.js f.json Solo viola #5B3DF5 e bianco, senza foto né loghi di enti (Antonio, 31/12/2026).
