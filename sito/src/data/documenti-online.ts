// Catalogo dei documenti online venduti dal sito (pagine /documenti-online e /documenti-online/<slug>).
// Richiesta di Antonio del 20/12/2026: una pagina con tutti i documenti e una pagina per ognuno, con spiegazione,
// esempio con dati inventati, prezzo e richiesta. Procedura e stato: vault/procedure/09-documenti-online.md.
// Qui solo i testi delle pagine: prezzi e campi del modulo arrivano dal server (sito/api/_documenti/ordini.py, PREZZI),
// gli identificativi in `ids` sono le voci di PREZZI. Una voce che il catalogo Openapi dell'account non ha non compare
// nel modulo; se nessuna voce della pagina è disponibile, il modulo lo dice.
// Esempi: SEMPRE dati inventati (nomi, codici, indirizzi), mai documenti veri di clienti.

import { PACCHETTI } from "./pacchetti-documenti";
import { PACCHETTI_ATTIVI } from "../consts";

export type Categoria = "pacchetti" | "casa" | "auto" | "imprese" | "debiti";

/** Grafica di ogni gruppo: icona lucide (astro-icon) e colori della palette del sito (contrasti verificati con axe). */
export type Tema = { icona: string; sfondo: string; inchiostro: string; tessera: string; simbolo: string };

export const CATEGORIE: Record<Categoria, { nome: string; frase: string; tema: Tema }> = {
  pacchetti: { nome: "Pacchetti", frase: "Più documenti insieme, con un solo ordine e un prezzo più basso.",
    tema: { icona: "lucide:package-check", sfondo: "#F8FFE3", inchiostro: "#14142B", tessera: "#D4FF4F", simbolo: "#14142B" } },
  casa: { nome: "Case e terreni", frase: "Catasto e Conservatoria: per successioni, compravendite, IMU e affitti.",
    tema: { icona: "lucide:house", sfondo: "#F1EEFF", inchiostro: "#14142B", tessera: "#5B3DF5", simbolo: "#FFFFFF" } },
  auto: { nome: "Auto e moto", frase: "Pubblico Registro Automobilistico e bollo: per targa o per persona.",
    tema: { icona: "lucide:car-front", sfondo: "#FFE3EC", inchiostro: "#14142B", tessera: "#DB2E6B", simbolo: "#FFFFFF" } },
  imprese: { nome: "Imprese", frase: "Registro delle imprese della Camera di Commercio: visure, certificati e bilanci.",
    tema: { icona: "lucide:briefcase", sfondo: "#F8FFE3", inchiostro: "#14142B", tessera: "#D4FF4F", simbolo: "#14142B" } },
  debiti: { nome: "Debiti e protesti", frase: "Cosa risulta a tuo nome: protesti e Centrale Rischi della Banca d'Italia.",
    tema: { icona: "lucide:scale", sfondo: "#F7F7FB", inchiostro: "#14142B", tessera: "#14142B", simbolo: "#D4FF4F" } },
};

export type Tempi = { tipo: "subito" | "minuti" | "ore" | "giorni"; breve: string; spiegazione: string; fonte: string };

export type DocumentoOnline = {
  slug: string;
  categoria: Categoria;
  /** Nome breve per card e titoli. */
  nome: string;
  /** Icona lucide del documento (astro-icon), es. "lucide:map". */
  icona: string;
  /** h1 della pagina. */
  titolo: string;
  /** Titolo per Google (fino a 60 caratteri). */
  seo: string;
  descrizione: string;
  /** Prima frase della pagina: cos'è e a cosa serve. */
  breve: string;
  contiene: string[];
  serve: string[];
  /** Dati da avere pronti prima di ordinare, uno per riga. */
  dati: string[];
  /** Tempi di consegna dal listino Openapi (pagina del prodotto in `fonte`, letta il 20/12/2026). "Ore lavorative" e
   *  "giorni lavorativi" non contano sabato, domenica e festivi. Ricontrollare quando cambia il listino. */
  tempi: Tempi;
  /** Il documento chiede allegati (documento d'identità, delega): il modulo del sito non li raccoglie ancora. */
  allegati?: boolean;
  chi: string;
  /** Come averlo da solo, gratis o allo sportello: lo diciamo sempre (niente abbonamenti, niente sorprese). */
  daSolo: string;
  /** Voci di PREZZI in sito/api/_documenti/ordini.py. */
  ids: string[];
  esempio: { ente: string; titolo: string; righe: [string, string][]; nota?: string };
  faq: { question: string; answer: string }[];
};

const DOCUMENTI_SINGOLI: DocumentoOnline[] = [
  {
    slug: "visura-catastale",
    categoria: "casa",
    nome: "Visura catastale",
    icona: "lucide:file-search",
    titolo: "Visura catastale online",
    seo: "Visura catastale online: per immobile o per persona",
    descrizione: "Visura catastale attuale o storica, per immobile o per codice fiscale: la chiedi online e ricevi il PDF del Catasto per email. Centro Pratiche Flaiano, Roma.",
    breve: "La visura catastale è il documento del Catasto con i dati di un immobile: categoria, classe, rendita e intestatari con le quote. Puoi chiederla per un singolo immobile o per tutti gli immobili di una persona in una provincia.",
    contiene: ["dati catastali: comune, foglio, particella e subalterno", "categoria, classe, consistenza, superficie e rendita", "intestatari con il codice fiscale e le quote", "con la storica: tutti i passaggi nel tempo"],
    serve: ["successione", "compravendita o donazione", "calcolo dell'IMU", "contratto d'affitto", "ISEE e pratiche con i dati della casa"],
    dati: ["Per un immobile: provincia, comune, foglio, particella e, se c'è, subalterno (li trovi nel rogito, nel contratto o in una vecchia visura)", "Per tutti gli immobili di una persona: il suo codice fiscale e la provincia", "Se vuoi la visura attuale o storica"],
    tempi: { tipo: "minuti", breve: "Pronto in pochi minuti", spiegazione: "Il Catasto risponde in pochi minuti: di solito il PDF ti arriva per email poco dopo il pagamento.", fonte: "https://openapi.it/prodotti/visura-catastale-immobile" },
    chi: "Chiunque abbia un interesse lecito, per esempio un erede, chi compra o chi affitta.",
    daSolo: "Sì, ed è gratis: dal 1° gennaio 2025 con SPID o CIE la scarichi dall'area riservata del sito dell'Agenzia delle Entrate, sia per i tuoi immobili sia per quelli di altri (esclusi Trento e Bolzano). Allo sportello è gratis per i tuoi immobili; per quelli di altri si pagano 3 euro.",
    ids: ["catasto-visura-immobile", "catasto-visura-soggetto"],
    esempio: {
      ente: "Agenzia delle Entrate · Catasto fabbricati",
      titolo: "Visura per immobile",
      righe: [["Comune", "ROMA"], ["Foglio · Particella · Sub", "123 · 456 · 7"], ["Categoria · Classe", "A/2 · 3"], ["Consistenza", "5 vani"], ["Rendita", "€ 774,69"], ["Intestato a", "ROSSI MARIO (proprietà 1/1)"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Che differenza c'è tra visura attuale e storica?", answer: "L'attuale mostra la situazione di oggi. La storica mostra anche tutti i passaggi precedenti: cambi di intestatari, variazioni di categoria e rendita." },
      { question: "Non conosco foglio e particella: cosa faccio?", answer: "Scegli la visura per persona: basta il codice fiscale dell'intestatario e la provincia. Se non sai nemmeno la provincia, parti dalla <a href=\"/documenti-online/ricerca-immobili\">ricerca immobili</a>." },
      { question: "Se non risulta nulla?", answer: "Ricevi comunque un PDF con l'esito della ricerca. È una risposta del Catasto e il prezzo non si rimborsa: controlla bene i dati prima di pagare." },
    ],
  },
  {
    slug: "ricerca-immobili",
    categoria: "casa",
    nome: "Ricerca immobili di una persona",
    icona: "lucide:map-pin-house",
    titolo: "Ricerca immobili intestati a una persona",
    seo: "Ricerca immobili per codice fiscale: dove e quanti",
    descrizione: "Scopri quali immobili risultano a un codice fiscale, in una provincia o in tutta Italia: utile per successioni e controlli. Centro Pratiche Flaiano, Roma.",
    breve: "La ricerca dice quali fabbricati e terreni risultano intestati a un codice fiscale. Quella nazionale dice in quali province e comuni d'Italia, quella provinciale dà l'elenco degli immobili in una provincia.",
    contiene: ["nazionale: province e comuni dove la persona ha immobili, e quanti", "provinciale: elenco di fabbricati e terreni con categoria, rendita e quota"],
    serve: ["successione: sapere cosa c'è da dichiarare", "controllare a chi è intestato cosa", "preparare la visura catastale giusta"],
    dati: ["Codice fiscale (o partita IVA) della persona", "Per la ricerca provinciale: la provincia", "Se cerchi fabbricati, terreni o tutti e due"],
    tempi: { tipo: "minuti", breve: "Pronto in pochi minuti", spiegazione: "La risposta del Catasto arriva in pochi minuti: di solito il PDF ti arriva per email poco dopo il pagamento.", fonte: "https://openapi.it/prodotti/ricerca-nazionale-immobili" },
    chi: "Chi ha un interesse lecito, per esempio gli eredi per la successione.",
    daSolo: "Sì, ed è gratis: con SPID o CIE, nell'area riservata del sito dell'Agenzia delle Entrate, trovi i tuoi immobili e puoi chiedere la visura attuale anche per un'altra persona.",
    ids: ["catasto-ricerca-nazionale", "catasto-ricerca-persona"],
    esempio: {
      ente: "Catasto · ricerca nazionale",
      titolo: "Immobili per soggetto",
      righe: [["Codice fiscale", "RSSMRA50A01H501U"], ["ROMA (RM)", "2 fabbricati"], ["FROSINONE (FR)", "1 terreno"], ["Totale", "3 immobili"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Quale scelgo, nazionale o provinciale?", answer: "Se non sai dove sono gli immobili, parti dalla nazionale. Se sai la provincia, la provinciale dà subito l'elenco con i dati." },
      { question: "La ricerca dà il documento ufficiale?", answer: "Dà un PDF con l'elenco dei risultati. Il documento ufficiale di ogni immobile è la <a href=\"/documenti-online/visura-catastale\">visura catastale</a>." },
    ],
  },
  {
    slug: "planimetria-catastale",
    categoria: "casa",
    nome: "Planimetria catastale",
    icona: "lucide:layout-dashboard",
    titolo: "Planimetria catastale online",
    seo: "Planimetria catastale online: chi può chiederla",
    descrizione: "Planimetria catastale dell'appartamento o del locale, in PDF: per compravendita, affitto e lavori. Solo per intestatari o con delega. Centro Pratiche Flaiano, Roma.",
    breve: "La planimetria catastale è il disegno dell'appartamento, del box o del negozio depositato al Catasto. La può chiedere solo chi ne è intestatario o chi ha la sua delega.",
    contiene: ["disegno dell'unità con stanze, balconi e accessori", "scala, piano e dati catastali dell'immobile"],
    serve: ["compravendita: nel rogito si dichiara che la planimetria corrisponde alla casa", "affitto e attestato di prestazione energetica", "lavori e pratiche edilizie"],
    dati: ["Dati catastali dell'immobile: provincia, comune, foglio, particella e subalterno", "Nome e codice fiscale dell'intestatario (per una società: anche quelli del legale rappresentante)", "Copia del documento d'identità dell'intestatario, fronte e retro", "Delega firmata dall'intestatario, se non sei tu"],
    tempi: { tipo: "ore", breve: "Entro 24 ore lavorative", spiegazione: "La planimetria non è immediata: arriva entro 24 ore lavorative, cioè senza contare sabato, domenica e festivi.", fonte: "https://openapi.it/prodotti/planimetria-catastale-italia" },
    chi: "Solo l'intestatario o chi ha la sua delega scritta: lo dichiari quando firmi la richiesta.",
    daSolo: "L'intestatario può consultarla gratis nell'area riservata del sito dell'Agenzia delle Entrate, con SPID o CIE, se la planimetria è in formato digitale; altrimenti si chiede all'Ufficio provinciale-Territorio.",
    allegati: true,
    ids: ["IT-planimetria-catastale"],
    esempio: {
      ente: "Catasto fabbricati",
      titolo: "Planimetria di unità immobiliare",
      righe: [["Comune", "ROMA"], ["Foglio · Particella · Sub", "123 · 456 · 7"], ["Piano", "3"], ["Scala", "1:200"]],
      nota: "Esempio con dati inventati: il documento vero contiene il disegno.",
    },
    faq: [
      { question: "Posso chiedere la planimetria della casa di un'altra persona?", answer: "No, senza la sua delega no. Se ti serve per una <a href=\"/successioni\">successione</a>, ne parliamo in ufficio." },
      { question: "Planimetria ed elaborato planimetrico sono la stessa cosa?", answer: "No. La planimetria è il disegno di una singola unità. L'<a href=\"/documenti-online/elaborato-planimetrico\">elaborato planimetrico</a> mostra come è diviso l'intero edificio." },
    ],
  },
  {
    slug: "estratto-di-mappa",
    categoria: "casa",
    nome: "Estratto di mappa",
    icona: "lucide:land-plot",
    titolo: "Estratto di mappa catastale online",
    seo: "Estratto di mappa catastale online in PDF",
    descrizione: "Estratto di mappa catastale di un terreno o di un fabbricato, in PDF: per frazionamenti, lavori e compravendite. Centro Pratiche Flaiano, Roma.",
    breve: "L'estratto di mappa è un pezzo della mappa del Catasto con la particella che ti interessa e quelle intorno: mostra forma e confini del terreno o del lotto.",
    contiene: ["la porzione di mappa con la particella", "foglio e numeri delle particelle confinanti"],
    serve: ["frazionamenti e accatastamenti", "pratiche edilizie", "compravendita di terreni"],
    dati: ["Provincia e comune", "Foglio e particella (e la sezione, se il comune ne ha)"],
    tempi: { tipo: "subito", breve: "Pronto in pochi secondi", spiegazione: "Il Catasto rilascia l'estratto di mappa in pochi secondi: il PDF ti arriva per email subito dopo il pagamento.", fonte: "https://openapi.it/prodotti/estratto-mappa-catastale" },
    chi: "Chi ha un interesse lecito.",
    daSolo: "Con SPID o CIE la mappa di una particella si vede gratis nell'area riservata del sito dell'Agenzia delle Entrate, anche per terreni di altri. Se a un tecnico serve proprio l'estratto di mappa, chiedigli in che formato.",
    ids: ["catasto-estratto-mappa"],
    esempio: {
      ente: "Catasto terreni",
      titolo: "Estratto di mappa",
      righe: [["Comune", "ROMA"], ["Foglio", "123"], ["Particella", "456"], ["Confinanti", "455 · 457 · 512"]],
      nota: "Esempio con dati inventati: il documento vero contiene la mappa.",
    },
    faq: [
      { question: "Serve per un tecnico?", answer: "Spesso sì: geometri e architetti lo usano per frazionamenti e pratiche edilizie. Chiedigli se gli serve proprio l'estratto di mappa." },
    ],
  },
  {
    slug: "elaborato-planimetrico",
    categoria: "casa",
    nome: "Elaborato planimetrico",
    icona: "lucide:building-2",
    titolo: "Elaborato planimetrico online",
    seo: "Elaborato planimetrico online: parti comuni e subalterni",
    descrizione: "Elaborato planimetrico dell'edificio con subalterni e parti comuni, in PDF: utile per condominio, successioni e compravendite. Centro Pratiche Flaiano, Roma.",
    breve: "L'elaborato planimetrico mostra come è diviso un edificio: quali sono gli appartamenti, i box, le cantine e le parti comuni, ognuno con il suo subalterno.",
    contiene: ["piante dei piani con la divisione in subalterni", "elenco dei subalterni e delle parti comuni"],
    serve: ["capire il subalterno giusto di un appartamento o di un box", "condominio e parti comuni", "successioni e compravendite"],
    dati: ["Provincia e comune", "Foglio e particella dell'edificio (e la sezione, se il comune ne ha)"],
    tempi: { tipo: "subito", breve: "Pronto in pochi secondi", spiegazione: "Il Catasto rilascia l'elaborato in pochi secondi: il PDF ti arriva per email subito dopo il pagamento.", fonte: "https://openapi.it/prodotti/elaborato-planimetrico-italia" },
    chi: "Chi ha un interesse lecito.",
    daSolo: "Di solito lo chiede al Catasto un tecnico di fiducia (geometra, architetto o ingegnere) con i servizi riservati ai professionisti.",
    ids: ["catasto-elaborato-planimetrico"],
    esempio: {
      ente: "Catasto fabbricati",
      titolo: "Elaborato planimetrico",
      righe: [["Comune", "ROMA"], ["Foglio · Particella", "123 · 456"], ["Sub 1", "Androne e scale (comune)"], ["Sub 7", "Abitazione, piano 3"], ["Sub 15", "Box, piano S1"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Non tutti gli edifici ce l'hanno?", answer: "Esatto: c'è solo se è stato depositato al Catasto. Se non c'è, ricevi l'esito della ricerca." },
    ],
  },
  {
    slug: "ispezione-ipotecaria",
    categoria: "casa",
    nome: "Ispezione ipotecaria",
    icona: "lucide:scale",
    titolo: "Ispezione ipotecaria online",
    seo: "Ispezione ipotecaria online: ipoteche e pignoramenti",
    descrizione: "Ispezione ipotecaria per persona o per immobile: ipoteche, pignoramenti, compravendite e successioni registrate in Conservatoria. Centro Pratiche Flaiano, Roma.",
    breve: "L'ispezione ipotecaria dice quali atti sono registrati in Conservatoria su una persona o su un immobile: compravendite, successioni, donazioni, ipoteche e pignoramenti.",
    contiene: ["elenco delle formalità: trascrizioni, iscrizioni e annotazioni", "notaio, data e repertorio di ogni atto", "con il dettaglio della nota: i dati principali di un atto (tipo, parti, immobili, notaio)"],
    serve: ["prima di comprare casa: ipoteche o pignoramenti", "successione: trovare l'atto di provenienza", "controllare la situazione di un immobile"],
    dati: ["Per persona: codice fiscale e conservatoria (per esempio ROMA 1)", "Per immobile: conservatoria e dati catastali", "Per la nazionale: solo il codice fiscale", "Per il dettaglio di una nota: conservatoria, anno, registro e numero (li trovi nell'ispezione)"],
    tempi: { tipo: "minuti", breve: "Pronto in pochi minuti", spiegazione: "La Conservatoria risponde in pochi minuti: di solito il PDF ti arriva per email poco dopo il pagamento.", fonte: "https://openapi.it/prodotti/visura-ipotecaria-soggetto-italia" },
    chi: "Chi ha un interesse lecito.",
    daSolo: "Per gli immobili di cui sei titolare puoi farla gratis nell'area riservata del sito dell'Agenzia delle Entrate, con SPID o CIE. Per gli altri c'è lo stesso servizio online, a pagamento con pagoPA, oppure lo sportello dell'Agenzia (servizio di pubblicità immobiliare).",
    ids: ["catasto-ipoteche-soggetto", "catasto-ipoteche-immobile", "catasto-ipoteche-nazionale", "catasto-nota"],
    esempio: {
      ente: "Agenzia delle Entrate · Servizio di pubblicità immobiliare",
      titolo: "Elenco sintetico delle formalità",
      righe: [["Conservatoria", "ROMA 1"], ["2008 · Trascrizione", "Compravendita · Notaio Bianchi"], ["2008 · Iscrizione", "Ipoteca volontaria (mutuo)"], ["2023 · Annotazione", "Cancellazione dell'ipoteca"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Quale ispezione scelgo?", answer: "Se non sai in quale conservatoria cercare, parti dalla nazionale. Poi l'ispezione per persona o per immobile dà l'elenco degli atti. Il dettaglio della nota dà i dati principali di un singolo atto." },
      { question: "Mi dà la copia dell'atto del notaio?", answer: "No: dà gli estremi dell'atto (notaio, data, repertorio). Con quelli si chiede la copia al notaio o all'archivio notarile." },
    ],
  },
  {
    slug: "visura-pra",
    categoria: "auto",
    nome: "Visura PRA per targa",
    icona: "lucide:car-front",
    titolo: "Visura PRA per targa online",
    seo: "Visura PRA per targa online: proprietario e gravami",
    descrizione: "Visura PRA per targa: dati del veicolo, intestatario, fermi amministrativi e ipoteche. Utile prima di comprare un'auto usata. Centro Pratiche Flaiano, Roma.",
    breve: "La visura PRA dice cosa risulta al Pubblico Registro Automobilistico su un'auto o una moto: dati del veicolo, intestatario ed eventuali fermi amministrativi o ipoteche.",
    contiene: ["dati del veicolo", "intestatario attuale", "fermi amministrativi, ipoteche e altri gravami"],
    serve: ["prima di comprare un'auto usata", "controllare un fermo amministrativo", "pratiche con un veicolo ereditato"],
    dati: ["Targa", "Tipo di veicolo (auto, moto, autocarro…)"],
    tempi: { tipo: "ore", breve: "Entro 24 ore lavorative", spiegazione: "La visura PRA non è immediata: arriva entro 24 ore lavorative, cioè senza contare sabato, domenica e festivi.", fonte: "https://openapi.it/prodotti/visura-targa-pra-italia" },
    chi: "Chi ha un interesse lecito, per esempio chi sta comprando il veicolo.",
    daSolo: "Puoi chiederla anche da solo sul sito dell'ACI (servizio Visurenet), con SPID o CIE, pagando con pagoPA. Per sapere solo se c'è un fermo o un vincolo, l'ACI ha anche una verifica gratuita.",
    ids: ["IT-visura-targa-pra"],
    esempio: {
      ente: "Pubblico Registro Automobilistico",
      titolo: "Visura per targa",
      righe: [["Targa", "AB123CD"], ["Veicolo", "Autovettura, benzina"], ["Intestatario", "ROSSI MARIO"], ["Gravami", "Nessuno"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Mi dice se l'auto ha un fermo?", answer: "Sì: i fermi amministrativi iscritti al PRA compaiono tra i gravami." },
      { question: "Mi dice se il bollo è pagato?", answer: "No: per il bollo c'è la <a href=\"/documenti-online/visura-bolli-auto\">visura bolli</a>." },
    ],
  },
  {
    slug: "visura-bolli-auto",
    categoria: "auto",
    nome: "Visura bolli auto",
    icona: "lucide:receipt",
    titolo: "Visura bolli auto online",
    seo: "Visura bolli auto online: pagamenti e arretrati",
    descrizione: "Visura dei bolli di un veicolo: quali anni risultano pagati e quali no. Utile per auto usate e veicoli ereditati. Centro Pratiche Flaiano, Roma.",
    breve: "La visura bolli dice quali tasse automobilistiche risultano pagate per un veicolo e quali no.",
    contiene: ["anni di bollo pagati", "anni per cui non risulta un pagamento (può dipendere anche da un'esenzione)"],
    serve: ["prima di comprare un'auto usata", "veicolo ereditato", "controllare un avviso di pagamento"],
    dati: ["Targa", "Tipo di veicolo: autoveicolo, motoveicolo, autocarro o rimorchio", "Regione di residenza del proprietario"],
    tempi: { tipo: "giorni", breve: "Entro 3 giorni lavorativi", spiegazione: "La visura bolli non è immediata: arriva entro 3 giorni lavorativi, cioè senza contare sabato, domenica e festivi.", fonte: "https://openapi.it/prodotti/visura-bolli-italia" },
    chi: "Chi ha un interesse lecito.",
    daSolo: "Puoi controllare i pagamenti anche da solo con l'app ACI Space, con SPID o CIE.",
    ids: ["IT-visura-bolli"],
    esempio: {
      ente: "Tassa automobilistica",
      titolo: "Situazione dei pagamenti",
      righe: [["Targa", "AB123CD"], ["2024", "Pagato"], ["2025", "Pagato"], ["2026", "Non risulta"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Il bollo 2027 è gratis per la mia auto?", answer: "Dipende: per il 2027 è esente un solo veicolo per persona fisica, a benzina o gasolio (anche ibrido), fino a 80 kW e assicurato (art. 2 del decreto-legge 162/2026, convertito dalla legge 209/2026). Leggi la nostra <a href=\"/blog/bollo-auto-2027-esenzione-80-kw-legge-209-2026\">guida al bollo auto 2027</a>." },
    ],
  },
  {
    slug: "visura-camerale",
    categoria: "imprese",
    nome: "Visura camerale",
    icona: "lucide:store",
    titolo: "Visura camerale online",
    seo: "Visura camerale online: ordinaria e storica",
    descrizione: "Visura camerale ordinaria o storica di ditte individuali e società, in PDF dal Registro delle imprese. Centro Pratiche Flaiano, Roma.",
    breve: "La visura camerale riassume i dati di un'impresa iscritta al Registro delle imprese: sede, attività, titolare o soci, amministratori e stato dell'impresa. La storica riporta anche le modifiche nel tempo.",
    contiene: ["denominazione, sede e partita IVA", "attività e codice ATECO", "titolare, soci e cariche", "stato: attiva, cessata, in liquidazione"],
    serve: ["contratti, bandi e gare", "verificare un fornitore o un cliente", "pratiche bancarie e finanziamenti"],
    dati: ["Numero REA dell'impresa e provincia della Camera di Commercio (li trovi su una vecchia visura; se non li hai, scrivici su WhatsApp)", "Il tipo di impresa: ditta individuale, società di persone (snc, sas) o società di capitali (srl, spa)", "Se vuoi la visura ordinaria o storica"],
    tempi: { tipo: "subito", breve: "Pronta in pochi secondi", spiegazione: "Il Registro delle imprese risponde in pochi secondi: il PDF ti arriva per email subito dopo il pagamento.", fonte: "https://openapi.it/prodotti/visura-camerale-ditta-individuale-italia" },
    chi: "Chiunque: i dati del Registro delle imprese sono pubblici.",
    daSolo: "L'imprenditore può scaricare gratis quella della sua impresa dal cassetto digitale delle Camere di Commercio, con SPID o CIE.",
    ids: ["IT-visura-ordinaria-impresa-individuale", "IT-visura-ordinaria-societa-persone", "IT-visura-ordinaria-societa-capitale", "IT-visura-storica-impresa-individuale", "IT-visura-storica-societa-persone", "IT-visura-storica-societa-capitale"],
    esempio: {
      ente: "Registro delle imprese",
      titolo: "Visura ordinaria",
      righe: [["Denominazione", "ROSSI MARIO"], ["Forma", "Impresa individuale"], ["Sede", "ROMA"], ["Attività", "Commercio al dettaglio"], ["Stato", "Attiva"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Ordinaria o storica?", answer: "L'ordinaria mostra la situazione di oggi. La storica aggiunge le modifiche nel tempo: cambi di sede, di soci, di amministratori." },
      { question: "Come scelgo il tipo di impresa?", answer: "Ditta individuale, società di persone (snc, sas) o società di capitali (srl, spa): il prezzo cambia secondo il tipo." },
    ],
  },
  {
    slug: "veicoli-intestati",
    categoria: "auto",
    nome: "Veicoli intestati a una persona",
    icona: "lucide:car",
    titolo: "Veicoli intestati a una persona: visura PRA nominativa",
    seo: "Veicoli intestati a una persona: visura PRA online",
    descrizione: "Elenco dei veicoli intestati a un codice fiscale o a una partita IVA, dal PRA: utile per la successione. Centro Pratiche Flaiano, Roma.",
    breve: "La visura dei proprietari PRA dice quali auto, moto e rimorchi risultano intestati a una persona o a un'impresa al Pubblico Registro Automobilistico.",
    contiene: ["elenco dei veicoli intestati: auto, moto e rimorchi", "per ogni veicolo: tipo, marca, targa, data di immatricolazione e di acquisto", "stato del veicolo ed eventuali provvedimenti (per esempio un fermo)", "dati completi fino a 20 veicoli: oltre, solo targa e tipo"],
    serve: ["successione: sapere quali veicoli c'erano", "controllare cosa risulta a tuo nome", "pratiche di sovraindebitamento e verifiche patrimoniali"],
    dati: ["Per una persona: nome, cognome e codice fiscale", "Per un'impresa: denominazione e partita IVA"],
    tempi: { tipo: "giorni", breve: "Entro 5 giorni lavorativi", spiegazione: "La visura non è immediata: arriva entro 5 giorni lavorativi, cioè senza contare sabato, domenica e festivi.", fonte: "https://openapi.it/prodotti/visura-proprietari-pra-italia" },
    chi: "La persona per i veicoli intestati a sé, o chi ne ha titolo, per esempio un erede per la successione.",
    daSolo: "Puoi chiederla anche da solo all'ufficio PRA della tua provincia, per PEC o email, con il modulo firmato, un documento d'identità e il pagamento con pagoPA: per i veicoli intestati oggi costa 6 € più 6 € per ogni targa trovata, e arriva in 3-5 giorni.",
    ids: ["ve-89031e957e9cebc4f6e64948f2353727"],
    esempio: {
      ente: "Pubblico Registro Automobilistico",
      titolo: "Veicoli intestati",
      righe: [["Codice fiscale", "RSSMRA50A01H501U"], ["AB123CD", "Autovettura, immatricolata 2015"], ["EF456GH", "Motociclo, immatricolato 2019"], ["Totale", "2 veicoli"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Ci sono anche i ciclomotori?", answer: "No: non ci sono ciclomotori, veicoli agricoli e alcune targhe più vecchie del 1993, perché non sono nell'archivio informatico del PRA." },
      { question: "Mi dice anche se c'è un fermo su un'auto?", answer: "Per ogni veicolo indica lo stato e gli eventuali provvedimenti. Per vedere tutti i gravami di un'auto c'è la <a href=\"/documenti-online/visura-pra\">visura PRA per targa</a>." },
    ],
  },
  {
    slug: "visura-protesti",
    categoria: "debiti",
    nome: "Visura protesti",
    icona: "lucide:file-warning",
    titolo: "Visura protesti online",
    seo: "Visura protesti online: sei protestato?",
    descrizione: "Controlla se a un codice fiscale risultano protesti di assegni o cambiali, in tutta Italia. PDF per email. Centro Pratiche Flaiano, Roma.",
    breve: "La visura protesti dice se a un codice fiscale risultano protesti di assegni o cambiali nel Registro informatico dei protesti delle Camere di Commercio.",
    contiene: ["se risultano protesti a quel codice fiscale", "per ogni protesto, i dati registrati"],
    serve: ["sapere se sei protestato prima di chiedere un prestito o un mutuo", "pratiche di sovraindebitamento", "controllare un cliente o un inquilino"],
    dati: ["Codice fiscale della persona (la ricerca per nome e cognome non c'è)"],
    tempi: { tipo: "subito", breve: "Pronta in pochi secondi", spiegazione: "La risposta arriva in pochi secondi: il PDF ti arriva per email subito dopo il pagamento.", fonte: "https://openapi.it/prodotti/visura-protesti-persona-italia" },
    chi: "Chiunque: il Registro dei protesti è pubblico.",
    daSolo: "Puoi chiederla anche allo sportello protesti di una Camera di Commercio: la rilasciano a chiunque, con un piccolo diritto di segreteria.",
    ids: ["IT-visura-protesti-persona"],
    esempio: {
      ente: "Registro informatico dei protesti",
      titolo: "Visura protesti",
      righe: [["Codice fiscale", "RSSMRA50A01H501U"], ["Esito", "Nessun protesto"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Se non risulta nulla?", answer: "Ricevi comunque il PDF con l'esito \"nessun protesto\": è la risposta che serve per esempio alla banca. Il prezzo non si rimborsa." },
      { question: "Dice anche se ho debiti con le banche?", answer: "No: i protesti riguardano assegni e cambiali. I debiti con banche e finanziarie sono nella <a href=\"/documenti-online/centrale-rischi\">Centrale Rischi</a>." },
    ],
  },
  {
    slug: "centrale-rischi",
    categoria: "debiti",
    nome: "Centrale Rischi Banca d'Italia",
    icona: "lucide:landmark",
    titolo: "Visura Centrale Rischi della Banca d'Italia",
    seo: "Centrale Rischi Banca d'Italia: la tua posizione",
    descrizione: "La tua posizione nella Centrale Rischi della Banca d'Italia: prestiti, mutui, carte e ritardi segnalati da banche e finanziarie. Centro Pratiche Flaiano, Roma.",
    breve: "La Centrale Rischi della Banca d'Italia raccoglie i debiti che hai con banche e società finanziarie: prestiti, mutui, fidi, carte di credito, garanzie e i ritardi nei pagamenti.",
    contiene: ["prestiti, mutui, fidi e carte di credito segnalati da banche e finanziarie", "garanzie che hai dato o ricevuto", "eventuali insoluti e ritardi"],
    serve: ["capire perché una banca ti ha negato un prestito", "pratiche di sovraindebitamento", "controllare che le segnalazioni siano giuste"],
    dati: ["Nome, cognome e codice fiscale", "Email", "Copia del documento d'identità e della tessera sanitaria", "Il modulo di richiesta firmato (e la delega, se non è per te)"],
    tempi: { tipo: "giorni", breve: "Da 15 a 30 giorni lavorativi", spiegazione: "La risposta la dà la Banca d'Italia e non è immediata: servono da 15 a 30 giorni lavorativi, cioè senza contare sabato, domenica e festivi.", fonte: "https://openapi.it/prodotti/visura-rischi-banca-italia-persona" },
    allegati: true,
    chi: "Solo la persona interessata, o chi ha la sua delega.",
    daSolo: "Puoi chiederla da solo GRATIS alla Banca d'Italia: sul portale Servizi online (con SPID, CIE o CNS, oppure senza, mandando la copia di un documento) o alla filiale, con il modulo. Di solito rispondono entro 30 giorni. Se vuoi farlo da solo, ti conviene.",
    ids: ["ve-526b6c8415936433f5a217d2bf7d2a72"],
    esempio: {
      ente: "Banca d'Italia · Centrale dei Rischi",
      titolo: "Posizione della persona",
      righe: [["Intestato a", "ROSSI MARIO"], ["Rischi a scadenza", "Mutuo · € 85.000"], ["Rischi a revoca", "Carta di credito · € 1.500"], ["Sconfinamenti", "Nessuno"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Perché la chiedete voi se è gratis?", answer: "Te lo diciamo chiaro: dalla Banca d'Italia è gratis. Il servizio serve a chi preferisce non fare da solo la richiesta e i moduli." },
      { question: "È la stessa cosa del CRIF?", answer: "No: la Centrale Rischi è della Banca d'Italia. Il CRIF è un sistema privato di informazioni creditizie, con regole sue." },
    ],
  },
  {
    slug: "certificato-camerale",
    categoria: "imprese",
    nome: "Certificato camerale",
    icona: "lucide:badge-check",
    titolo: "Certificato camerale di iscrizione online",
    seo: "Certificato camerale online: iscrizione al Registro",
    descrizione: "Certificato di iscrizione al Registro delle imprese della Camera di Commercio, in PDF: vale 6 mesi nei rapporti tra privati. Centro Pratiche Flaiano, Roma.",
    breve: "Il certificato camerale attesta l'iscrizione di un'impresa al Registro delle imprese della Camera di Commercio, con i suoi dati principali. A differenza della visura ha valore di certificato.",
    contiene: ["numero e data di iscrizione al Registro delle imprese", "denominazione, forma giuridica, sede e partita IVA", "attività, capitale sociale, soci e amministratori"],
    serve: ["contratti e rapporti con banche, clienti o fornitori privati", "pratiche che chiedono un certificato e non una visura"],
    dati: ["Codice fiscale o partita IVA dell'impresa"],
    tempi: { tipo: "ore", breve: "Entro 4 ore lavorative", spiegazione: "Il certificato non è immediato: arriva entro 4 ore lavorative, cioè senza contare sabato, domenica e festivi.", fonte: "https://openapi.it/prodotti/certificati-camerali-italia" },
    chi: "Chiunque: i dati del Registro delle imprese sono pubblici.",
    daSolo: "Puoi chiederlo anche alla Camera di Commercio, allo sportello o online su registroimprese.it, pagando i diritti di segreteria e il bollo.",
    ids: ["IT-certificato-di-iscrizione"],
    esempio: {
      ente: "Registro delle imprese",
      titolo: "Certificato di iscrizione",
      righe: [["Denominazione", "ROSSI MARIO SRL"], ["Forma", "Società a responsabilità limitata"], ["Sede", "ROMA"], ["Iscritta dal", "12/03/2015"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "Posso darlo a un ufficio pubblico?", answer: "No: per legge gli uffici pubblici non possono chiedere né accettare certificati; con loro vale l'autocertificazione. Il certificato serve nei rapporti tra privati." },
      { question: "Quanto vale?", answer: "Sei mesi dalla data di rilascio." },
      { question: "Certificato o visura?", answer: "Se ti basta conoscere i dati dell'impresa, costa meno la <a href=\"/documenti-online/visura-camerale\">visura camerale</a>." },
    ],
  },
  {
    slug: "bilancio-impresa",
    categoria: "imprese",
    nome: "Bilancio di un'impresa",
    icona: "lucide:chart-column",
    titolo: "Bilancio di un'impresa online",
    seo: "Bilancio di una società online: copia dal Registro",
    descrizione: "Copia del bilancio depositato da una società alla Camera di Commercio, con il formato XBRL e il verbale dell'assemblea. Centro Pratiche Flaiano, Roma.",
    breve: "È la copia del bilancio che la società ha depositato al Registro delle imprese della Camera di Commercio: online ricevi l'ultimo disponibile.",
    contiene: ["bilancio di esercizio depositato", "lo stesso bilancio in formato XBRL", "verbale dell'assemblea dei soci"],
    serve: ["valutare un cliente, un fornitore o un socio", "bandi, gare e pratiche bancarie", "cause e recupero crediti"],
    dati: ["Codice fiscale o partita IVA della società", "Ricevi l'ultimo bilancio depositato: per un altro anno scrivici su WhatsApp"],
    tempi: { tipo: "minuti", breve: "Pronto in circa 15 minuti", spiegazione: "La copia arriva di solito in circa 15 minuti dal pagamento, per email.", fonte: "https://openapi.it/prodotti/bilancio-imprese-italiane" },
    chi: "Chiunque: i bilanci depositati al Registro delle imprese sono pubblici.",
    daSolo: "Puoi chiederlo anche online su registroimprese.it, pagando i diritti di segreteria.",
    ids: ["IT-bilancio-ottico"],
    esempio: {
      ente: "Registro delle imprese",
      titolo: "Bilancio di esercizio",
      righe: [["Società", "ROSSI MARIO SRL"], ["Esercizio", "2025"], ["Ricavi", "€ 320.000"], ["Utile", "€ 18.500"]],
      nota: "Esempio con dati inventati.",
    },
    faq: [
      { question: "C'è il bilancio di una ditta individuale?", answer: "No: le ditte individuali e le società di persone (snc, sas) di solito non depositano il bilancio. Lo depositano le società di capitali, come srl e spa." },
      { question: "Posso avere un anno vecchio?", answer: "Sì: scrivici su WhatsApp prima di ordinare e dicci l'anno che ti serve. Con l'ordine online ricevi l'ultimo depositato." },
    ],
  },
];

/** Catalogo in vendita: i pacchetti (pacchetti-documenti.ts) solo quando sono accesi. */
export const DOCUMENTI_ONLINE: DocumentoOnline[] = [...DOCUMENTI_SINGOLI, ...(PACCHETTI_ATTIVI ? PACCHETTI : [])];

export function documentoDaSlug(slug: string) {
  return DOCUMENTI_ONLINE.find((d) => d.slug === slug);
}
