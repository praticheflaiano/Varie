/**
 * Percorso guidato di /calcolo-percentuale-invalidita (29/11/2026, richiesta di Antonio): parti del corpo (aree),
 * condizioni con una domanda facile sulla gravità, nome semplice di ognuna delle 428 voci del DM 5/2/1992.
 * Le percentuali NON stanno qui: vengono solo da src/data/invalidita-dm-1992.json. Controlli in src/lib/invalidita-guida.ts
 * (la build si ferma se un codice non esiste, se manca un nome semplice o se un testo non ha la fonte).
 *
 * Fonti dei testi:
 * - DM Sanità 5/2/1992, Prima parte, "Indicazioni per la valutazione dei deficit funzionali" (vault/riferimenti/dm-5-2-1992/).
 * - Linee guida INPS per l'accertamento degli stati invalidanti (vault/riferimenti/linee-guida-inps-invalidita/): usate solo
 *   per i criteri e per "Cosa portare alla visita"; le loro percentuali stanno solo in src/data/invalidita-inps.ts, per le malattie senza voce nel DM.
 * Le malattie che il DM non ha usano le voci delle linee guida INPS (src/data/invalidita-inps.ts, dal 23/12/2026), unite in fondo a CONDIZIONI.
 * Progetto: docs/superpowers/specs/2026-11-29-calcolo-invalidita-guidato-design.md.
 */
import { CONDIZIONI_INPS } from "~/data/invalidita-inps";

export interface Spiegazione {
  /** In parole semplici. */
  semplice: string;
  /** Cosa guarda la commissione. */
  commissione: string;
  /** Cosa portare alla visita (può essere vuoto: vale il riquadro generale). */
  portare: string[];
  fonti: string[];
}

export interface Area {
  id: string;
  nome: string;
  /** Esempi brevi sotto il nome. */
  esempi: string;
  /** Indici dei gruppi del DM (GRUPPI di src/lib/invalidita.ts). */
  gruppi: number[];
  spieg: Spiegazione;
  /** Malattie comuni senza una voce propria nella tabella del 1992. */
  senzaVoce?: string[];
  /** Avviso in evidenza (per esempio i criteri del DM 94/2025). */
  avviso?: string;
}

export interface Opzione {
  testo: string;
  /** Codice della voce del DM (o INPS, "I-…"); manca se per quel livello la tabella non ha una voce. */
  codice?: string;
  nota?: string;
  /** Quando il tipo non è scritto nei referti: la fascia va dal minimo di `codice` al massimo di `fino`; `nome` è il nome nel conto. */
  fino?: string;
  nome?: string;
  /** Nelle condizioni `multi` (e con `fino`): distingue due opzioni con lo stesso codice ("destra", "sinistra"). */
  id?: string;
}

export interface Condizione {
  id: string;
  area: string;
  nome: string;
  /** Parole che usano le persone (per la ricerca e per la chat). */
  parole: string[];
  domanda: string;
  opzioni: Opzione[];
  spieg?: Spiegazione;
  avviso?: string;
  /** Si può scegliere più di una risposta (due protesi, più dita): ogni scelta è una voce nel conto. */
  multi?: boolean;
}

const DM = (sez: string) => `DM Sanità 5/2/1992, Prima parte, Indicazioni per la valutazione dei deficit funzionali: ${sez}`;
const DM_USO = (punto: string) => `DM Sanità 5/2/1992, Prima parte, Modalità d'uso, ${punto}`;
const LG = (pagine: string) => `INPS, Linee guida per l'accertamento degli stati invalidanti, ${pagine}`;
const DM94 = "DM Salute 10/4/2025, n. 94 (criteri per autismo, diabete di tipo 2 e sclerosi multipla nella sperimentazione della riforma)";

export const NON_IN_TABELLA =
  "Per questo livello la tabella del 1992 non ha una voce: la commissione lo valuta per analogia con malattie simili. Il calcolo qui non può stimarlo.";

/** Riquadro "Porta sempre", valido per tutte le malattie. */
export const PORTARE_SEMPRE: Spiegazione = {
  semplice: "",
  commissione: "",
  portare: [
    "Un documento d'identità",
    "I referti degli esami e le lettere di dimissione dei ricoveri per ogni malattia che dichiari",
  ],
  fonti: [LG("p. 7 (cosa riporta il verbale: documento di riconoscimento, accertamenti e documentazione sanitaria)")],
};

export interface SenzaVoce {
  /** Resta uguale nel tempo: la chiave nel percorso è "s:<id>". */
  id: string;
  /** Nome breve (scelte, conto, WhatsApp). */
  nome: string;
  /** Titolo del riquadro: nome con articolo e verbo («L'ADHD non ha»). */
  titolo: string;
  /** Parole che usano le persone (anche più parole di seguito); si cercano a parola intera. */
  parole: string[];
}

/**
 * Malattie comuni SENZA una voce propria nella tabella del DM 5/2/1992, per cui il percorso mostra il riquadro "senza voce" (30/11/2026).
 * Verificate il 30/11/2026 cercando ogni nome e sinonimo (adhd, deficit di attenzione, iperattività, dsa, dislessia, discalculia,
 * disgrafia, fibromialgia, long covid, fatica cronica, encefalomielite mialgica, endometriosi) in src/data/invalidita-dm-1992.json,
 * in vault/riferimenti/dm-5-2-1992/ (Gazzetta Ufficiale) e nelle linee guida INPS (vault/riferimenti/linee-guida-inps-invalidita/testo.txt):
 * nessuna ricorrenza come malattia. Scartata l'endometriosi: le linee guida INPS hanno una loro tabella (stadi ASRM), quindi non si può
 * dire che "non ha una voce". Regola: una malattia entra qui solo se è verificata assente dalla tabella; controllaGuida() ferma la build
 * se una parola coincide con quelle di una voce vera o se un id si ripete.
 * Aggiunte il 23/12/2026 emicrania/cefalea, SLA e osteoporosi, cercate negli stessi tre testi (compaiono solo come sintomo di altre malattie).
 * Per i minori in pratica la domanda riguarda spesso l'indennità di frequenza (legge 289/1990, art. 1), non una percentuale.
 */
export const SENZA_VOCE: SenzaVoce[] = [
  {
    id: "adhd", nome: "ADHD", titolo: "L'ADHD non ha",
    parole: ["adhd", "deficit di attenzione", "deficit dell'attenzione", "iperattività", "iperattivo", "add", "disturbo da deficit"],
  },
  {
    id: "dsa", nome: "Disturbi specifici dell'apprendimento (DSA)", titolo: "I disturbi specifici dell'apprendimento (DSA) non hanno",
    parole: ["dsa", "dislessia", "discalculia", "disgrafia", "disortografia", "disturbi specifici dell'apprendimento", "disturbo specifico dell'apprendimento"],
  },
  { id: "fibromialgia", nome: "Fibromialgia", titolo: "La fibromialgia non ha", parole: ["fibromialgia", "sindrome fibromialgica"] },
  { id: "long-covid", nome: "Long covid", titolo: "Il long covid non ha", parole: ["long covid", "covid lungo", "sindrome post covid"] },
  {
    id: "fatica-cronica", nome: "Sindrome da fatica cronica", titolo: "La sindrome da fatica cronica non ha",
    parole: ["sindrome da fatica cronica", "fatica cronica", "encefalomielite mialgica"],
  },
  { id: "emicrania", nome: "Emicrania e cefalea", titolo: "L'emicrania non ha", parole: ["emicrania", "cefalea", "cefalea cronica", "mal di testa"] },
  { id: "sla", nome: "SLA (sclerosi laterale amiotrofica)", titolo: "La SLA non ha", parole: ["sla", "sclerosi laterale amiotrofica", "malattia del motoneurone"] },
  { id: "osteoporosi", nome: "Osteoporosi", titolo: "L'osteoporosi non ha", parole: ["osteoporosi"] },
];

// Domande ripetute: stessi livelli della tabella del 1992 per più condizioni.
const NYHA = {
  domanda: "Quanto ti limita il cuore nella vita di tutti i giorni?",
  livelli: [
    "Per niente: faccio le attività di tutti i giorni senza disturbi (I classe)",
    "Un po': riesco a fare solo sforzi leggeri (II classe)",
    "Molto: riesco a fare solo attività da seduto (III classe)",
    "Ho disturbi anche a riposo: stanchezza, affanno, palpitazioni o dolore al petto (IV classe)",
  ],
};
const nyha = (c: string[]): Opzione[] => NYHA.livelli.map((testo, i) => ({ testo, codice: c[i] }));

const DIG = {
  domanda: "Quanto ti pesa la malattia? Scegli la descrizione più vicina.",
  livelli: [
    "Disturbi e dolori ogni tanto, cure non continue, peso giusto per la mia altezza e il mio sesso (I classe)",
    "Disturbi non continui, cure non continue, peso fino al 10% sotto il peso giusto per la mia altezza e il mio sesso, ogni tanto problemi di intestino (II classe)",
    "Disturbi molto frequenti, cure continue e dieta fissa, peso tra il 10% e il 20% sotto il peso giusto, a volte anemia (III classe)",
    "Disturbi e cure continue che non bastano del tutto, peso più del 20% sotto il peso giusto, anemia, problemi di intestino gravi e costanti (IV classe)",
  ],
};
/** Classi I-IV dell'apparato digerente; null = livello senza voce nella tabella. */
const dig = (c: (string | null)[]): Opzione[] =>
  DIG.livelli.map((testo, i) => (c[i] ? { testo, codice: c[i]! } : { testo, nota: NON_IN_TABELLA }));

const FORZA = {
  domanda: "Quanto è debole la parte colpita?",
  lieve: "Poca debolezza: la sollevo, cammino senza appoggio, le dita si muovono quasi bene (deficit lieve)",
  medio: "Media: la sollevo ma non vinco una resistenza, cammino solo con un appoggio, le dita non fanno i movimenti di precisione (deficit medio)",
  grave: "Grave o paralisi: non riesco a sollevarla, le dita non si muovono (deficit grave o plegia)",
};

const LATO = { domanda: "È il braccio della mano che usi di più?", si: "Sì, è il braccio della mano che uso di più", no: "No, è l'altro braccio" };
const lato = (dominante: string, altro: string): Opzione[] => [
  { testo: LATO.si, codice: dominante },
  { testo: LATO.no, codice: altro },
];

const REFERTO = "Che gravità c'è scritta nei referti dello specialista? Se non lo sai, scegli quella che ti sembra più vicina.";

const FONTI_FORZA = [DM("apparati nervoso e psichico, deficit di forza")];

export const AREE: Area[] = [
  {
    id: "cuore",
    nome: "Cuore e circolazione",
    esempi: "Infarto, angina, scompenso, valvole, pacemaker",
    gruppi: [0],
    spieg: {
      semplice: "Le malattie del cuore: infarto e angina (malattia delle coronarie), cuore che pompa poco (scompenso), valvole sostituite, pacemaker, malformazioni dalla nascita. Conta soprattutto quanto il cuore ti limita nella vita di tutti i giorni.",
      commissione: "Per lo scompenso e la malattia delle coronarie la tabella usa le classi NYHA: I classe, la malattia non limita le attività di tutti i giorni; II classe, lieve limitazione, si riescono a fare solo sforzi leggeri; III classe, limitazione marcata, solo attività da seduti; IV classe, disturbi anche a riposo. Le linee guida INPS chiedono di confermare la gravità con gli esami, come la frazione di eiezione all'ecocardiogramma e le prove da sforzo; dopo by-pass o angioplastica guardano i risultati ad almeno 3-6 mesi.",
      portare: [
        "Ecocardiogramma recente, con la frazione di eiezione",
        "Test da sforzo, eco-stress o scintigrafia del cuore, se li hai fatti",
        "ECG dinamico (Holter), se l'hai fatto",
        "Referti di by-pass, angioplastica o stent e dei controlli fatti dopo",
      ],
      fonti: [DM("apparato cardiocircolatorio"), LG("pp. 9-11")],
    },
  },
  {
    id: "respiro",
    nome: "Respiro e polmoni",
    esempi: "Asma, BPCO, enfisema, fibrosi, operazioni ai polmoni",
    gruppi: [1],
    spieg: {
      semplice: "Le malattie dei polmoni e dei bronchi: asma, bronchite cronica ed enfisema (BPCO), fibrosi, esiti di tubercolosi, operazioni ai polmoni, riniti e sinusiti croniche. Conta soprattutto quanta fatica fai a respirare.",
      commissione: "La tabella del 1992 distingue l'insufficienza respiratoria lieve (manca il fiato con sforzi che le persone della stessa età e corporatura fanno senza problemi), media (spesso con sforzi di media entità) e grave (con sforzi leggeri), con i valori delle prove di funzionalità respiratoria. Le linee guida INPS si basano sulla spirometria: FEV1 per la BPCO e l'asma (con il picco di flusso, PEF), FVC per le forme restrittive, FVC e DLCO per le fibrosi.",
      portare: [
        "Spirometria recente (prove di funzionalità respiratoria) con FEV1 e FVC",
        "Asma: le misure del picco di flusso (PEF), se le fai",
        "Fibrosi: l'esame della diffusione (DLCO)",
      ],
      fonti: [DM("apparato respiratorio"), LG("p. 31")],
    },
  },
  {
    id: "digerente",
    nome: "Stomaco, intestino e fegato",
    esempi: "Crohn, colite ulcerosa, cirrosi, epatite, pancreatite, stomie",
    gruppi: [2],
    spieg: {
      semplice: "Le malattie di esofago, stomaco, intestino, fegato e pancreas, e gli esiti delle operazioni (per esempio le stomie). Contano i disturbi, le cure, la dieta e soprattutto quanto peso hai perso.",
      commissione: "La tabella usa quattro classi e misura il peso rispetto a quello giusto per sesso e altezza: I, disturbi ogni tanto, cure non continue, peso ottimale; II, disturbi non continui, peso fino al 10% sotto; III, disturbi molto frequenti, cure continue e dieta fissa, peso tra il 10 e il 20% sotto, a volte anemia; IV, cure continue non del tutto efficaci, peso più del 20% sotto, anemia, disturbi intestinali gravi e costanti. Le linee guida INPS misurano lo stato di nutrizione con l'indice di massa corporea (BMI); per il fegato guardano l'ecografia, l'elastografia e, nella cirrosi, la classe di Child-Pugh.",
      portare: [
        "Il tuo peso e la tua altezza (servono per l'indice di massa corporea)",
        "Fegato: ecografia con doppler, elastografia ed eventuale biopsia",
        "Cirrosi: esami del sangue con albumina, bilirubina e INR",
      ],
      fonti: [DM("apparato digerente"), LG("pp. 34-35")],
    },
  },
  {
    id: "reni",
    nome: "Reni e vie urinarie",
    esempi: "Insufficienza renale, dialisi, trapianto, calcoli, catetere",
    gruppi: [3],
    spieg: {
      semplice: "Le malattie dei reni e della vescica: insufficienza renale, dialisi, trapianto, calcoli, malformazioni, problemi a svuotare la vescica, catetere.",
      commissione: "La tabella del 1992 gradua l'insufficienza renale con la clearance della creatinina: lieve tra 80 e 40 ml al minuto, media tra 40 e 20, grave sotto 20, gravissima sotto 20 con complicanze del metabolismo e della pressione. Le linee guida INPS usano la clearance o il filtrato glomerulare calcolato dalla creatinina.",
      portare: [
        "Esami del sangue con la creatinina e il filtrato glomerulare (VFG)",
        "Clearance della creatinina, se l'hai fatta",
      ],
      fonti: [DM("apparato urinario"), LG("p. 39")],
    },
  },
  {
    id: "ormoni",
    nome: "Diabete, tiroide e ormoni",
    esempi: "Diabete, tiroide, surreni, gotta, obesità con artrosi",
    gruppi: [4],
    spieg: {
      semplice: "Il diabete e le malattie delle ghiandole (tiroide, ipofisi, surreni, paratiroidi). Per il diabete contano la cura (pastiglie o insulina), quanto è controllata la glicemia e le complicanze a occhi, reni, nervi e arterie.",
      commissione: "Per il diabete la tabella del 1992 descrive quattro classi e dà una percentuale solo alla III e alla IV. Classe III: diabete con insulina e controllo mediocre, con grassi alti nel sangue o crisi ipoglicemiche frequenti nonostante la cura, oppure complicanze con disturbi di medio grado. Classe IV: complicanze gravi, come insufficienza renale, retinopatia proliferante, maculopatia, emorragie dell'occhio, arteriopatia con forte dolore camminando o amputazione. Le linee guida INPS misurano il controllo con l'emoglobina glicata: buono fino al 7%, mediocre tra il 7 e il 10% per almeno un anno.",
      portare: [
        "Emoglobina glicata (HbA1c) degli ultimi mesi",
        "Il diario delle glicemie (autocontrollo)",
        "Ricoveri o accessi al Pronto soccorso per crisi di ipoglicemia o iperglicemia",
        "Occhi: visita oculistica con il fondo dell'occhio ed eventuale OCT o fluorangiografia",
        "Reni: filtrato glomerulare, proteinuria e albuminuria",
        "Nervi: elettromiografia e visita neurologica",
        "Arterie: ecocolordoppler arterioso delle gambe",
        "Tiroide: ecografia della tiroide e TSH",
      ],
      fonti: [DM("apparato endocrino"), LG("pp. 44-46")],
    },
    senzaVoce: ["gotta senza grave danno ai reni"],
  },
  {
    id: "gambe",
    nome: "Gambe, anche e piedi",
    esempi: "Protesi d'anca o di ginocchio, articolazioni bloccate, amputazioni",
    gruppi: [5],
    spieg: {
      semplice: "I problemi di anca, ginocchio, caviglia e piede: protesi, articolazioni bloccate o rigide, piede piatto, amputazioni.",
      commissione: "Le linee guida INPS chiedono di guardare quanto ti limitano davvero nel camminare e nello stare in piedi, non solo il danno che si vede nelle lastre. 'Anchilosi' vuol dire articolazione bloccata del tutto, o quasi; negli altri casi si parla di limitazione dei movimenti, misurata in gradi.",
      portare: [
        "Radiografie, ecografie, risonanza o TAC delle articolazioni colpite",
        "Referti degli interventi (per esempio la protesi)",
        "Una visita che misuri in gradi i movimenti delle articolazioni, se ce l'hai",
      ],
      fonti: [LG("p. 53")],
    },
    senzaVoce: ["lesioni del menisco (se il ginocchio resta rigido o instabile, vedi 'Ginocchio bloccato o rigido')"],
  },
  {
    id: "braccia",
    nome: "Braccia, spalle e mani",
    esempi: "Protesi di spalla, articolazioni bloccate, amputazioni di dita o mano",
    gruppi: [6],
    spieg: {
      semplice: "I problemi di spalla, gomito, polso e mano: protesi, articolazioni bloccate o rigide, amputazioni di dita, mano o braccio.",
      commissione: "Le percentuali della tabella valgono per il braccio della mano che usi di più: per l'altro braccio la percentuale fissa scende da 1 a 5 punti. Le linee guida INPS guardano quanto ti limitano davvero nell'afferrare e tenere le cose, non solo il danno che si vede nelle lastre.",
      portare: [
        "Radiografie, ecografie, risonanza o TAC delle articolazioni colpite",
        "Referti degli interventi",
        "Una visita che misuri in gradi i movimenti delle articolazioni, se ce l'hai",
      ],
      fonti: [DM("apparato locomotore"), LG("p. 53")],
    },
    senzaVoce: ["tendinite della spalla"],
    avviso: "Se è il braccio dell'altra mano, la commissione toglie da 1 a 5 punti alla percentuale fissa: qui la stima usa il valore pieno.",
  },
  {
    id: "schiena",
    nome: "Schiena e collo",
    esempi: "Scoliosi, spondilite, vertebre bloccate, spondilolistesi",
    gruppi: [7],
    spieg: {
      semplice: "La colonna vertebrale: scoliosi, schiena o collo bloccati (anchilosi), spondilite anchilosante, spondilolistesi.",
      commissione: "Le linee guida INPS chiedono di esaminare con attenzione radiografie, risonanza, TAC ed elettromiografia, ma di basare la stima su quanto la schiena ti limita davvero nei movimenti, nel camminare e nello stare in piedi.",
      portare: [
        "Radiografie, risonanza o TAC della colonna",
        "Elettromiografia (EMG), se hai disturbi ai nervi di braccia o gambe",
      ],
      fonti: [LG("p. 53")],
    },
  },
  {
    id: "cervello",
    nome: "Cervello e sistema nervoso",
    esempi: "Ictus, epilessia, Parkinson, Alzheimer, afasia",
    gruppi: [8],
    spieg: {
      semplice: "Le malattie del cervello: esiti di ictus (metà del corpo debole o paralizzata), epilessia, Parkinson, disturbi della coordinazione (cervelletto), difficoltà a parlare o a capire (afasia), Alzheimer.",
      commissione: "La tabella del 1992 descrive i livelli di gravità. Forza: lieve se si vince la gravità e si cammina senza appoggio; medio se si cammina solo con un appoggio; grave se non si vince la gravità e le dita non si muovono. Parkinson: lieve con buon compenso dalla terapia, medio con compenso parziale, grave con scompenso nonostante la terapia. Per l'epilessia contano il tipo di crisi e quanto sono frequenti con la cura: le linee guida INPS vogliono che la frequenza risulti dalla documentazione.",
      portare: [
        "Risonanza o TAC del cervello",
        "Epilessia: la documentazione delle cure e delle crisi (ricoveri, Pronto soccorso, farmaci provati)",
        "Demenza e memoria: test neuropsicologici",
      ],
      fonti: [DM("apparati nervoso e psichico"), LG("pp. 63, 66-67")],
    },
    senzaVoce: ["sclerosi multipla"],
    avviso: "Sclerosi multipla: nelle province della riforma della disabilità (Roma compresa) la valutazione di base usa i criteri del DM 94/2025, non questa tabella.",
  },
  {
    id: "nervi",
    nome: "Nervi, paralisi e debolezza",
    esempi: "Paresi di braccia o gambe, paraplegia, nervi lesionati",
    gruppi: [9],
    spieg: {
      semplice: "La debolezza o la paralisi di uno o più arti (paresi, paraplegia, tetraplegia) e le lesioni dei singoli nervi di braccia e gambe.",
      commissione: "La tabella del 1992 gradua la debolezza: lieve se si vince la gravità, si cammina senza appoggio e le dita si muovono quasi bene; media se non si vince una resistenza, si cammina solo con un appoggio e le dita non fanno movimenti di precisione; grave se non si vince la gravità e le dita non si muovono. Per le braccia conta se è il braccio della mano che usi di più.",
      portare: [
        "Elettromiografia (EMG)",
        "Risonanza o TAC, se la causa è nel cervello o nel midollo",
      ],
      fonti: [DM("apparati nervoso e psichico, deficit di forza e disturbi sensitivi"), LG("p. 53")],
    },
    senzaVoce: ["sindrome del tunnel carpale (se c'è una lesione del nervo mediano al polso, vedi quella voce)"],
  },
  {
    id: "mente",
    nome: "Mente, umore e memoria",
    esempi: "Depressione, ansia, disturbo ossessivo, schizofrenia, demenza",
    gruppi: [10],
    spieg: {
      semplice: "I disturbi psichici e della memoria: depressione, ansia, disturbo ossessivo, disturbi dell'umore, psicosi, demenza, disabilità intellettiva. Alcuni nomi della tabella sono del 1992 (per esempio 'nevrosi'): la commissione parte dalla tua diagnosi e sceglie la voce più vicina.",
      commissione: "Conta quanto il disturbo pesa sul lavoro, sulla vita di relazione e sulla cura di sé. Le linee guida INPS usano la scala VGF (valutazione globale del funzionamento, da 0 a 100) e chiedono una certificazione dettagliata dello specialista, meglio se della struttura pubblica o accreditata che ti segue. Per i disturbi della memoria e del comportamento dovuti a un danno al cervello, la tabella vuole che il danno sia dimostrato con esami.",
      portare: [
        "Certificato dello psichiatra, recente e, se ce l'hai, dei primi anni di cura",
        "Valutazioni psicologiche e test (psicometrici e psicodiagnostici)",
        "Cartelle dei ricoveri in psichiatria e degli accessi al Pronto soccorso",
        "Provvedimenti di tutela (per esempio l'amministratore di sostegno), se ci sono",
      ],
      fonti: [DM("apparati nervoso e psichico"), LG("p. 74")],
    },
    senzaVoce: ["autismo"],
    avviso: "Autismo: nelle province della riforma della disabilità (Roma compresa) la valutazione di base usa i criteri del DM 94/2025, non questa tabella.",
  },
  {
    id: "udito",
    nome: "Udito, orecchie ed equilibrio",
    esempi: "Sordità, otite cronica, acufeni, vertigini",
    gruppi: [11, 12],
    spieg: {
      semplice: "La sordità e gli altri problemi delle orecchie, gli acufeni (fischi e ronzii), le vertigini e i disturbi dell'equilibrio.",
      commissione: "Per la sordità conta la somma delle perdite in decibel a 500, 1000 e 2000 Hz, misurata senza apparecchio acustico. Qui la percentuale si legge nella tabella dell'udito delle linee guida INPS (p. 94). Per le sordità che cambiano nel tempo servono almeno 3 esami fatti ogni 3-4 mesi in almeno un anno; per le vertigini la tabella raccomanda due esami a distanza di almeno 12 mesi.",
      portare: [
        "Esame audiometrico tonale, fatto senza apparecchio acustico e con l'impianto cocleare spento",
        "Esame impedenzometrico, se l'hai fatto",
        "Sordità che cambia nel tempo: almeno 3 esami fatti ogni 3-4 mesi, in un periodo di almeno un anno",
        "Vertigini: esami vestibolari (prove caloriche, pendolari o rotatorie) ripetuti a distanza di almeno 12 mesi",
      ],
      fonti: [DM("apparato uditivo e apparato vestibolare"), LG("p. 93")],
    },
  },
  {
    id: "vista",
    nome: "Vista e occhi",
    esempi: "Calo della vista, cecità, campo visivo, glaucoma, vista doppia",
    gruppi: [13],
    spieg: {
      semplice: "Il calo della vista, la cecità, il campo visivo ristretto, la vista doppia, il glaucoma e le altre malattie degli occhi. Per molte malattie (per esempio maculopatia o retinopatia) conta quanto vedi: usa il riquadro con i decimi dei due occhi.",
      commissione: "Conta quanto vede ciascun occhio con la correzione migliore (occhiali o lenti) e il campo visivo. Per il calo della vista la tabella incrocia i decimi dei due occhi.",
      portare: [
        "Visita oculistica recente con il visus (i decimi) di ciascun occhio, con la correzione",
        "Campo visivo computerizzato",
        "Vista doppia: schermo di Hess",
        "Esami come OCT o ecografia dell'occhio, se li hai fatti",
      ],
      fonti: [DM("apparato visivo, tabella dei deficit visivi binoculari"), LG("pp. 7 e 97")],
    },
  },
  {
    id: "bocca",
    nome: "Naso, bocca, voce e viso",
    esempi: "Voce, laringe, denti, olfatto, cicatrici del viso",
    gruppi: [14, 15, 16, 17],
    spieg: {
      semplice: "La perdita dell'olfatto, le cicatrici e le mutilazioni del viso, i problemi della voce e della laringe, i denti e la mascella.",
      commissione: "Per la voce le linee guida INPS distinguono tre livelli: lieve se la voce si capisce bene anche a distanza, media se si sente solo da vicino ma ancora al telefono, grave se è quasi assente e non si sente al telefono. Per i denti la tabella distingue i casi in cui una protesi è possibile; in generale le protesi ben tollerate ed efficaci possono abbassare la percentuale. Il danno al viso si valuta in modo definitivo solo dopo almeno 12 mesi (18-24 nei bambini).",
      portare: ["Referti delle visite specialistiche e degli interventi"],
      fonti: [DM_USO("punto 4 (protesi)"), LG("pp. 105-107")],
    },
  },
  {
    id: "riproduttivo",
    nome: "Seno e apparato riproduttivo",
    esempi: "Mastectomia, isterectomia, testicoli",
    gruppi: [18],
    spieg: {
      semplice: "Gli esiti degli interventi al seno (mastectomia), all'utero e alle tube, e i problemi dei testicoli.",
      commissione: "Le percentuali per l'apparato femminile si riferiscono alle donne in età fertile e possono variare con l'età. Se l'intervento è dovuto a un tumore, conta anche il tumore: aggiungilo dalla parte 'Tumori'.",
      portare: ["Referti degli interventi", "Se l'intervento era per un tumore, l'esame istologico", "Mastectomia: i referti sulla ricostruzione o sulla protesi, se è fatta o possibile"],
      fonti: [LG("pp. 108 e 120")],
    },
  },
  {
    id: "tumori",
    nome: "Tumori",
    esempi: "Qualsiasi tumore, durante le cure o dopo",
    gruppi: [21],
    spieg: {
      semplice: "I tumori di qualsiasi organo, durante le cure o dopo. La tabella del 1992 ha tre voci generali: contano la prognosi (come si prevede che vada) e quanto la malattia o le cure ti limitano.",
      commissione: "Le linee guida INPS guardano il tipo di tumore (esame istologico), lo stadio TNM, le cure fatte e i loro effetti. Se sei in remissione completa, i criteri valgono nei primi due anni da quando l'hai raggiunta. Gli effetti gravi e non attesi delle cure (per esempio un linfedema grave del braccio) e gli interventi demolitivi (una stomia definitiva, un'amputazione) si valutano insieme al tumore, con le loro voci.",
      portare: [
        "Esame istologico",
        "Stadiazione (TNM) e relazione del centro oncologico che ti segue",
        "Documentazione delle cure (intervento, chemioterapia, radioterapia) e dei loro effetti",
      ],
      fonti: [LG("p. 120")],
    },
  },
  {
    id: "immunitario",
    nome: "Difese immunitarie, sangue e reumatismi",
    esempi: "Artrite reumatoide, lupus, HIV, linfomi, talassemia",
    gruppi: [20, 22],
    spieg: {
      semplice: "Le malattie del sistema immunitario e del sangue e quelle che colpiscono più organi: artrite reumatoide, lupus, sclerodermia, infezione da HIV, linfomi, talassemia.",
      commissione: "Per le malattie che colpiscono anche gli organi interni la percentuale aumenta in proporzione a quanto gli organi sono colpiti. Per le malattie reumatiche le linee guida INPS chiedono esami che mostrino quanto la malattia è attiva.",
      portare: [
        "Esami del sangue dell'infiammazione (VES, PCR) ed emocromo",
        "Autoanticorpi (per esempio fattore reumatoide, anti-CCP, ANA)",
        "Radiografie o ecografie delle articolazioni colpite",
        "Visite dello specialista nel tempo e terapie fatte",
      ],
      fonti: [DM("patologie immunitaria e sistemica"), LG("pp. 134-135")],
    },
    senzaVoce: ["fibromialgia", "talassemia minor (portatore sano)"],
  },
  {
    id: "nascita",
    nome: "Malattie genetiche e dalla nascita",
    esempi: "Sindrome di Down, Klinefelter, Turner, fibrosi cistica",
    gruppi: [19],
    spieg: {
      semplice: "Le malattie genetiche presenti dalla nascita, come la sindrome di Down (trisomia 21), le sindromi di Klinefelter e di Turner, la fibrosi cistica.",
      commissione: "Per le malattie dei cromosomi le linee guida INPS indicano l'esame citogenetico come l'unico che dà una diagnosi certa; contano anche le malformazioni di altri organi e la disabilità intellettiva, se ci sono.",
      portare: ["Esame citogenetico (cariotipo) o diagnosi genetica"],
      fonti: [LG("p. 111")],
    },
  },
  {
    id: "pelle",
    nome: "Pelle",
    esempi: "Psoriasi, artrite psoriasica, dermatite",
    gruppi: [],
    spieg: {
      semplice: "Le malattie croniche della pelle, come psoriasi e dermatiti. La tabella del 1992 non le ha: qui ci sono le percentuali delle linee guida INPS.",
      commissione: "Le linee guida INPS guardano quanta pelle è colpita, la forma della malattia e gli effetti delle cure.",
      portare: ["Visita del dermatologo con l'estensione della malattia", "Elenco delle cure fatte"],
      fonti: [LG("pp. 145-147")],
    },
  },
];

const CONDIZIONI_DM: Condizione[] = [
  // Cuore
  {
    id: "scompenso", area: "cuore", nome: "Scompenso da malattia del muscolo o delle valvole del cuore",
    parole: ["scompenso", "insufficienza cardiaca", "cardiomiopatia", "miocardiopatia", "valvulopatia", "frazione di eiezione", "stenosi aortica", "insufficienza mitralica", "insufficienza aortica"],
    domanda: NYHA.domanda, opzioni: nyha(["6441", "6442", "6443", "6444"]),
  },
  {
    id: "coronarie", area: "cuore", nome: "Infarto e malattia delle coronarie",
    parole: ["infarto", "ischemia", "coronaropatia", "coronarie", "bypass", "by-pass", "stent", "angioplastica"],
    domanda: NYHA.domanda, opzioni: nyha(["6445", "6446", "6447", "6448"]),
  },
  {
    id: "pacemaker", area: "cuore", nome: "Pacemaker o aritmia grave",
    parole: ["pacemaker", "pace-maker", "aritmia"],
    domanda: "Qual è la tua situazione?",
    opzioni: [
      { testo: "Ho un pacemaker a frequenza fissa", codice: "9201" },
      { testo: "Ho un pacemaker che regola la frequenza da solo secondo lo sforzo", codice: "9202" },
      { testo: "Ho un'aritmia grave e il pacemaker non si può mettere", codice: "6002" },
    ],
  },
  {
    id: "valvole", area: "cuore", nome: "Valvola del cuore sostituita con una protesi",
    parole: ["protesi valvolare", "valvola sostituita", "sostituzione valvolare", "protesi aortica", "protesi mitralica"],
    domanda: "Quale valvola è stata sostituita?",
    opzioni: [
      { testo: "La valvola aortica", codice: "6409" },
      { testo: "Un'altra valvola (per esempio la mitrale)", codice: "6410" },
    ],
  },
  {
    id: "cuore-congenito", area: "cuore", nome: "Malformazione del cuore dalla nascita",
    parole: ["cardiopatia congenita", "stenosi polmonare congenita", "coartazione aortica", "stenosi aortica congenita"],
    domanda: "Cosa dice la diagnosi?",
    opzioni: [
      { testo: "Valvola polmonare ristretta, forma moderata (II classe)", codice: "6453" },
      { testo: "Valvola polmonare ristretta, forma grave (III classe)", codice: "6414" },
      { testo: "Aorta ristretta (stenosi o coartazione), forma moderata (II classe)", codice: "6415" },
      { testo: "Aorta ristretta (stenosi o coartazione), forma serrata (III classe)", codice: "6416" },
    ],
  },
  // Respiro
  {
    id: "tbc", area: "respiro", nome: "Esiti di tubercolosi ai polmoni",
    parole: ["tubercolosi", "tbc", "fibrosi pleurica"],
    domanda: "Quando ti manca il fiato?",
    opzioni: [
      { testo: "Con sforzi che le persone della mia età fanno senza problemi (insufficienza lieve)", codice: "6013" },
      { testo: "Spesso, con sforzi di media fatica (insufficienza moderata)", codice: "6014" },
      { testo: "Anche con sforzi leggeri (insufficienza grave)", codice: "6015" },
      { testo: "Anche a riposo", codice: "6016" },
    ],
  },
  {
    id: "pneumonectomia", area: "respiro", nome: "Asportazione di un polmone (pneumonectomia)",
    parole: ["pneumonectomia", "polmone asportato", "polmone tolto"],
    domanda: "Dopo l'intervento, quando ti manca il fiato?",
    opzioni: [
      { testo: "Mai, o solo con sforzi che le persone della mia età fanno senza problemi", codice: "6468" },
      { testo: "Spesso, con sforzi di media fatica (insufficienza respiratoria media)", codice: "6469" },
      { testo: "Anche con sforzi leggeri (insufficienza respiratoria grave)", codice: "6470" },
    ],
  },
  {
    id: "asma", area: "respiro", nome: "Asma",
    parole: ["asma", "broncospasmo", "bronchite asmatica"],
    domanda: "Che asma c'è scritta nella diagnosi?",
    opzioni: [
      { testo: "Asma allergico", codice: "6003" },
      { testo: "Asma non allergico (intrinseco)", codice: "6004" },
      { testo: "Bronchite asmatica cronica", codice: "6407" },
    ],
  },
  {
    id: "bpco", area: "respiro", nome: "BPCO (bronchite cronica ed enfisema)",
    parole: ["bpco", "broncopneumopatia", "bronchite cronica", "enfisema"],
    domanda: "Cosa prevale nella diagnosi?",
    opzioni: [
      { testo: "La bronchite cronica", codice: "6456" },
      { testo: "L'enfisema", codice: "6457" },
    ],
  },
  {
    id: "rinite", area: "respiro", nome: "Rinite cronica",
    parole: ["rinite", "naso chiuso", "riniti"],
    domanda: "Che rinite c'è scritta nella diagnosi?",
    opzioni: [
      { testo: "Allergica o vasomotoria", codice: "6011" },
      { testo: "Atrofica", codice: "6009" },
      { testo: "Ipertrofica, con il naso chiuso dai due lati", codice: "6010" },
    ],
  },
  {
    id: "bronchiectasie", area: "respiro", nome: "Bronchiectasie (bronchi dilatati)",
    parole: ["bronchiectasie", "bronchiectasia"],
    domanda: "Cosa dice la diagnosi?",
    opzioni: [
      { testo: "Acquisite (non dalla nascita)", codice: "6404" },
      { testo: "Dalla nascita", codice: "6405" },
      { testo: "Dalla nascita, con fibrosi cistica (mucoviscidosi)", codice: "6406" },
    ],
  },
  // Digerente
  { id: "crohn", area: "digerente", nome: "Morbo di Crohn", parole: ["crohn", "malattia infiammatoria intestinale"], domanda: DIG.domanda, opzioni: dig(["6458", "6459", "6460", "6461"]) },
  { id: "colite", area: "digerente", nome: "Colite ulcerosa (rettocolite)", parole: ["colite ulcerosa", "rettocolite", "malattia infiammatoria intestinale"], domanda: DIG.domanda, opzioni: dig([null, null, "6418", "6419"]) },
  { id: "pancreatite", area: "digerente", nome: "Pancreatite cronica", parole: ["pancreatite", "pancreas"], domanda: DIG.domanda, opzioni: dig(["6464", "6465", "6466", "6467"]) },
  { id: "diverticolosi", area: "digerente", nome: "Diverticolosi del colon", parole: ["diverticoli", "diverticolosi", "diverticolite"], domanda: DIG.domanda, opzioni: dig([null, "6420", "6421", null]) },
  { id: "ulcera", area: "digerente", nome: "Ulcera dello stomaco o del duodeno", parole: ["ulcera", "ulcera gastrica", "ulcera duodenale"], domanda: DIG.domanda, opzioni: dig([null, "6454", "6455", null]) },
  { id: "gastrectomia", area: "digerente", nome: "Disturbi dopo l'asportazione dello stomaco (gastrectomia)", parole: ["gastrectomia", "stomaco asportato", "dumping"], domanda: DIG.domanda, opzioni: dig(["6484", "6485", null, null]) },
  { id: "atresia-esofago", area: "digerente", nome: "Esiti di intervento per atresia dell'esofago", parole: ["atresia esofagea"], domanda: DIG.domanda, opzioni: dig([null, "6428", "6429", null]) },
  { id: "fistola-gdc", area: "digerente", nome: "Fistola tra stomaco, intestino e colon", parole: ["fistola gastro-digiuno-colica"], domanda: DIG.domanda, opzioni: dig([null, "6433", "6434", "6435"]) },
  { id: "gastroenterostomia", area: "digerente", nome: "Gastroenterostomia (collegamento tra stomaco e intestino)", parole: ["gastroenterostomia", "neostoma"], domanda: DIG.domanda, opzioni: dig([null, "6436", "6437", null]) },
  { id: "megacolon", area: "digerente", nome: "Megacolon con colostomia", parole: ["megacolon"], domanda: DIG.domanda, opzioni: dig([null, "8203", "8204", null]) },
  {
    id: "cirrosi", area: "digerente", nome: "Cirrosi del fegato",
    parole: ["cirrosi", "fegato", "epatopatia"],
    domanda: "Cosa c'è scritto nei referti?",
    opzioni: [
      { testo: "Ipertensione portale", codice: "6412" },
      { testo: "Encefalopatia epatica a fasi (disturbi della personalità dovuti al fegato)", codice: "6411" },
      { testo: "Nessuna delle due: c'è scritto Child-Pugh A (cirrosi compensata)", codice: "I-cirr-a" },
      { testo: "Nessuna delle due: c'è scritto Child-Pugh B", codice: "I-cirr-b" },
      { testo: "Nessuna delle due: c'è scritto Child-Pugh C", codice: "I-cirr-c" },
    ],
  },
  {
    id: "epatite", area: "digerente", nome: "Epatite cronica attiva",
    parole: ["epatite", "epatite cronica", "epatite autoimmune"],
    domanda: "Cosa dice la diagnosi?",
    opzioni: [
      { testo: "Epatite cronica attiva", codice: "6424" },
      { testo: "Epatite cronica attiva autoimmune", codice: "6425" },
      { testo: "Epatite cronica attiva in un bambino", codice: "6426" },
    ],
  },
  {
    id: "retto", area: "digerente", nome: "Prolasso del retto",
    parole: ["prolasso rettale", "prolasso del retto", "procidenza"],
    domanda: "Cosa dice la diagnosi?",
    opzioni: [
      { testo: "Prolasso del retto", codice: "6472" },
      { testo: "Procidenza del retto", codice: "6471" },
    ],
  },
  // Reni
  {
    id: "nefrosica", area: "reni", nome: "Sindrome nefrosica",
    parole: ["sindrome nefrosica"],
    domanda: "Come funzionano i reni (clearance della creatinina)?",
    opzioni: [
      { testo: "Insufficienza renale lieve (clearance tra 80 e 40 ml al minuto)", codice: "6482" },
      { testo: "Insufficienza renale media (clearance tra 40 e 20)", nota: NON_IN_TABELLA },
      { testo: "Insufficienza renale grave (clearance sotto 20)", codice: "6481" },
    ],
  },
  {
    id: "ritenzione", area: "reni", nome: "Ritenzione urinaria cronica (la vescica non si svuota)",
    parole: ["ritenzione urinaria", "catetere", "vescica"],
    domanda: "Qual è la tua situazione?",
    opzioni: [
      { testo: "Uso il catetere ogni tanto", codice: "6206" },
      { testo: "Ritenzione 'plurisettimanale', come la chiama la tabella", codice: "6207" },
      { testo: "Ho il catetere fisso (a permanenza)", codice: "6205" },
    ],
  },
  {
    id: "ferro-cavallo", area: "reni", nome: "Rene a ferro di cavallo",
    parole: ["rene a ferro di cavallo"],
    domanda: "Ci sono complicanze?",
    opzioni: [
      { testo: "No", codice: "6476" },
      { testo: "Sì, calcoli", codice: "6474" },
      { testo: "Sì, idronefrosi", codice: "6475" },
    ],
  },
  {
    id: "cistectomia", area: "reni", nome: "Asportazione della vescica (cistectomia)",
    parole: ["cistectomia", "vescica asportata", "neovescica", "urostomia"],
    domanda: "Come escono le urine dopo l'intervento?",
    opzioni: [
      { testo: "Derivazione nell'intestino (sigma)", codice: "6202" },
      { testo: "Derivazione esterna, oppure neovescica con scarso controllo delle urine", codice: "8208" },
    ],
  },
  {
    id: "uretere", area: "reni", nome: "Uretere doppio o fuori posto",
    parole: ["uretere doppio", "ectopia ureterale"],
    domanda: "Da quanti lati?",
    opzioni: [
      { testo: "Da un lato", codice: "6423" },
      { testo: "Da entrambi i lati", codice: "6422" },
    ],
  },
  // Ormoni
  {
    id: "diabete", area: "ormoni", nome: "Diabete",
    parole: ["diabete", "glicemia", "insulina", "glicata", "diabetico"],
    domanda: "Come va il tuo diabete? Scegli la descrizione più vicina.",
    opzioni: [
      { testo: "Tipo 2, con pastiglie o con la dieta, glicemia ben controllata (classe I)", nota: NON_IN_TABELLA },
      { testo: "Tipo 1 con insulina e glicemia ben controllata, oppure prime complicanze viste solo con gli esami (classe II)", nota: NON_IN_TABELLA },
      { testo: "Con insulina e glicemia controllata in modo mediocre nonostante la cura giusta seguita bene, con grassi alti nel sangue o ipoglicemie frequenti (classe III)", codice: "9310" },
      { testo: "Complicanze con disturbi di medio grado: per esempio retinopatia non proliferante senza maculopatia, microalbuminuria, arteriopatia senza forti dolori (classe III)", codice: "9309" },
      { testo: "Complicanze gravi: insufficienza renale, retinopatia proliferante, maculopatia o emorragie dell'occhio, arteriopatia con forte dolore camminando o amputazione (classe IV)", codice: "9311" },
    ],
    avviso: "Diabete di tipo 2: nelle province della riforma della disabilità (Roma compresa) la valutazione di base usa i criteri del DM 94/2025, non questa tabella.",
    spieg: {
      semplice: "Il diabete si valuta in base alla cura (pastiglie o insulina), a quanto la glicemia è sotto controllo e alle complicanze a occhi, reni, nervi e arterie.",
      commissione: "La tabella del 1992 descrive quattro classi e dà una percentuale solo alla III e alla IV. Le linee guida INPS misurano il controllo con l'emoglobina glicata: buono fino al 7% senza ipoglicemie gravi; mediocre tra il 7 e il 10% per almeno un anno; il diabete è scompensato con la glicata sopra il 10% per almeno un anno, oppure con più di 3 ricoveri l'anno per chetoacidosi o coma iperosmolare, oppure con più di 3 crisi ipoglicemiche gravi l'anno, con perdita di coscienza. Lo 'scompensato' vale solo per il diabete già curato con insulina.",
      portare: [
        "Emoglobina glicata (HbA1c) degli ultimi mesi",
        "Il diario delle glicemie (autocontrollo)",
        "Ricoveri o accessi al Pronto soccorso per crisi di ipoglicemia o iperglicemia",
        "Visita oculistica con il fondo dell'occhio; filtrato glomerulare e albuminuria; elettromiografia ed ecocolordoppler, se ci sono complicanze",
      ],
      fonti: [DM("apparato endocrino"), LG("pp. 44-45"), DM94],
    },
  },
  // Gambe
  {
    id: "protesi-gamba", area: "gambe", nome: "Protesi d'anca o di ginocchio",
    parole: ["protesi anca", "protesi ginocchio", "protesi d'anca", "endoprotesi", "artroprotesi"],
    domanda: "Dove hai la protesi? Puoi scegliere più di una risposta.",
    multi: true,
    opzioni: [
      { testo: "Anca destra", codice: "7223", id: "anca-dx" },
      { testo: "Anca sinistra", codice: "7223", id: "anca-sx" },
      { testo: "Ginocchio destro", codice: "7221", id: "ginocchio-dx" },
      { testo: "Ginocchio sinistro", codice: "7221", id: "ginocchio-sx" },
    ],
  },
  {
    id: "ginocchio", area: "gambe", nome: "Ginocchio bloccato o rigido",
    parole: ["ginocchio rigido", "anchilosi ginocchio", "ginocchio instabile", "ginocchio bloccato"],
    domanda: "Com'è il ginocchio?",
    opzioni: [
      { testo: "Rigido (ha perso più della metà del movimento) o molto instabile (oltre il 50%)", codice: "7218" },
      { testo: "Bloccato dritto", codice: "7205" },
      { testo: "Bloccato piegato tra 35° e 40°", codice: "7204" },
      { testo: "Bloccato piegato più di 40°", codice: "7203" },
    ],
  },
  {
    id: "anca", area: "gambe", nome: "Anca bloccata o rigida",
    parole: ["anca rigida", "anchilosi anca", "anca bloccata"],
    domanda: "Com'è l'anca?",
    opzioni: [
      { testo: "Rigida: ha perso più della metà del movimento", codice: "7217" },
      { testo: "Bloccata in una buona posizione", codice: "7202" },
    ],
  },
  {
    id: "piede", area: "gambe", nome: "Caviglia o piede bloccati",
    parole: ["caviglia bloccata", "piede rigido", "anchilosi caviglia", "artrodesi"],
    domanda: "Cosa è bloccato?",
    opzioni: [
      { testo: "La caviglia (tibiotarsica o sottoastragalica), in una posizione sfavorevole", codice: "7210" },
      { testo: "Solo la sottoastragalica", codice: "7220" },
      { testo: "Le articolazioni del metatarso", codice: "7211" },
      { testo: "Il piede, bloccato o rigido oltre il 70%", codice: "7214" },
    ],
  },
  {
    id: "piede-piatto", area: "gambe", nome: "Piede piatto",
    parole: ["piede piatto", "piedi piatti"],
    domanda: "Quanti piedi?",
    opzioni: [
      { testo: "Uno, senza complicanze", codice: "7226" },
      { testo: "Tutti e due, senza complicanze", codice: "7225" },
    ],
  },
  {
    id: "amputazione-gamba", area: "gambe", nome: "Amputazione di gamba o piede",
    parole: ["amputazione", "amputato", "gamba amputata", "piede amputato", "alluce"],
    domanda: "Cosa è stato amputato?",
    opzioni: [
      { testo: "I due alluci", codice: "7427" },
      { testo: "Il piede a livello del tarso-metatarso", codice: "7415" },
      { testo: "Un piede", codice: "7431" },
      { testo: "Tutti e due i piedi", codice: "7428" },
      { testo: "La gamba a metà, con la protesi possibile", codice: "7410" },
      { testo: "La gamba nella parte alta", codice: "7411" },
      { testo: "La gamba, senza possibilità di protesi", codice: "7409" },
      { testo: "Al ginocchio", codice: "7412" },
      { testo: "Disarticolazione del ginocchio", codice: "7419" },
      { testo: "La coscia", codice: "7408" },
      { testo: "Disarticolazione dell'anca", codice: "7418" },
      { testo: "Metà bacino con la gamba (emipelvectomia)", codice: "7423" },
    ],
  },
  // Braccia
  {
    id: "protesi-braccio", area: "braccia", nome: "Protesi di spalla o di gomito",
    parole: ["protesi spalla", "protesi gomito", "endoprotesi", "artroprotesi"],
    domanda: "Dove hai la protesi? Puoi scegliere più di una risposta.",
    multi: true,
    opzioni: [
      { testo: "Spalla destra", codice: "7224", id: "spalla-dx" },
      { testo: "Spalla sinistra", codice: "7224", id: "spalla-sx" },
      { testo: "Gomito destro", codice: "7222", id: "gomito-dx" },
      { testo: "Gomito sinistro", codice: "7222", id: "gomito-sx" },
    ],
  },
  {
    id: "spalla", area: "braccia", nome: "Spalla bloccata o rigida",
    parole: ["spalla bloccata", "spalla rigida", "anchilosi spalla", "spalla congelata"],
    domanda: "Com'è la spalla?",
    opzioni: [
      { testo: "Bloccata o rigida oltre il 70%, in una posizione favorevole", codice: "7215" },
      { testo: "Bloccata in una posizione favorevole", codice: "7208" },
      { testo: "Bloccata o rigida oltre il 70%, in una posizione sfavorevole", codice: "7216" },
      { testo: "Bloccata in una posizione sfavorevole", codice: "7209" },
    ],
  },
  {
    id: "gomito", area: "braccia", nome: "Gomito bloccato o rigido",
    parole: ["gomito bloccato", "gomito rigido", "anchilosi gomito"],
    domanda: "Com'è il gomito?",
    opzioni: [
      { testo: "Bloccato in una posizione favorevole", codice: "7206" },
      { testo: "Bloccato o rigido oltre il 70%", codice: "7212" },
    ],
  },
  {
    id: "polso", area: "braccia", nome: "Polso bloccato",
    parole: ["polso bloccato", "anchilosi polso"],
    domanda: "Com'è il polso?",
    opzioni: [
      { testo: "Bloccato (articolazione radiocarpica)", codice: "7219" },
      { testo: "Bloccato piegato", codice: "7207" },
    ],
  },
  {
    id: "mano", area: "braccia", nome: "Mano bloccata o rigida",
    parole: ["mano rigida", "mano bloccata", "anchilosi mano"],
    domanda: "Com'è la mano?",
    opzioni: [
      { testo: "Le articolazioni sono bloccate in una posizione favorevole", codice: "7201" },
      { testo: "Bloccata o rigida oltre il 70%", codice: "7213" },
    ],
  },
  {
    id: "amputazione-braccio", area: "braccia", nome: "Amputazione o perdita di dita, mano o braccio",
    parole: ["amputazione", "amputato", "dito amputato", "mano amputata", "pollice"],
    domanda: "Cosa hai perso? Puoi scegliere più di una risposta.",
    multi: true,
    opzioni: [
      { testo: "Il mignolo", codice: "7405" },
      { testo: "L'anulare", codice: "7404" },
      { testo: "Il medio", codice: "7403" },
      { testo: "L'indice", codice: "7402" },
      { testo: "Il pollice", codice: "7401" },
      { testo: "Tutti e due i pollici", codice: "7429" },
      { testo: "Tutte le dita di una mano", codice: "7430" },
      { testo: "La mano al metacarpo (palmo)", codice: "7414" },
      { testo: "Una mano", codice: "7432" },
      { testo: "Disarticolazione del polso", codice: "7421" },
      { testo: "L'avambraccio a metà", codice: "7426" },
      { testo: "L'avambraccio", codice: "7406" },
      { testo: "Disarticolazione del gomito", codice: "7420" },
      { testo: "Il braccio nella parte alta o media", codice: "7425" },
      { testo: "Il braccio", codice: "7407" },
      { testo: "La spalla", codice: "7413" },
      { testo: "Disarticolazione della scapola", codice: "7422" },
      { testo: "Il braccio manca dalla nascita", codice: "7417" },
      { testo: "Tutte e due le mani, o le due mani non funzionano più", codice: "7424" },
    ],
  },
  // Schiena
  {
    id: "scoliosi", area: "schiena", nome: "Scoliosi",
    parole: ["scoliosi", "colonna storta"],
    domanda: "Cosa dice la radiografia?",
    opzioni: [
      { testo: "Una curva di più di 40°", codice: "7003" },
      { testo: "Più curve di più di 60°", codice: "7006" },
      { testo: "Curve più piccole", nota: NON_IN_TABELLA },
    ],
  },
  {
    id: "schiena-bloccata", area: "schiena", nome: "Schiena o collo bloccati (anchilosi)",
    parole: ["anchilosi", "schiena bloccata", "collo bloccato", "cifosi"],
    domanda: "Quale parte è bloccata?",
    opzioni: [
      { testo: "La parte bassa della schiena (lombare)", codice: "7010" },
      { testo: "La parte alta della schiena (dorsale), con una gobba accentuata (cifosi)", codice: "7009" },
      { testo: "Il collo, bloccato o rigido del tutto, con la testa piegata in avanti o indietro", codice: "7002" },
      { testo: "Tutta la colonna", codice: "7001" },
    ],
  },
  // Cervello
  {
    id: "ictus", area: "cervello", nome: "Esiti di ictus: metà del corpo debole o paralizzata",
    parole: ["ictus", "emiparesi", "emiplegia", "ischemia cerebrale", "emorragia cerebrale", "trombosi cerebrale", "paralisi"],
    domanda: "Come sta la metà del corpo colpita?",
    opzioni: [
      { testo: "È debole (emiparesi), sul lato della mano che uso di più", codice: "7305" },
      { testo: "È debole (emiparesi), sul lato dell'altra mano", codice: "7306" },
      { testo: "È paralizzata, o così debole che non riesco a sollevare il braccio o la gamba, sul lato della mano che uso di più", codice: "7303" },
      { testo: "È paralizzata, o così debole che non riesco a sollevare il braccio o la gamba, sul lato dell'altra mano", codice: "7304" },
      { testo: "È paralizzata o così debole che non riesco a sollevarla, e non controllo urina o feci", codice: "7302" },
    ],
    spieg: {
      semplice: "Dopo un ictus o un'altra lesione del cervello, una metà del corpo può restare debole (emiparesi) o paralizzata (emiplegia).",
      commissione: "La tabella distingue la debolezza dalla paralisi o debolezza grave e, per la metà del corpo, se è quella della mano che usi di più. Per la debolezza vale la scala del 1992: lieve se si vince la gravità e si cammina senza appoggio, media se si cammina solo con un appoggio, grave se non si vince la gravità.",
      portare: ["Risonanza o TAC del cervello", "Elettromiografia (EMG), se l'hai fatta"],
      fonti: [...FONTI_FORZA, LG("p. 53")],
    },
  },
  {
    id: "epilessia-gen", area: "cervello", nome: "Epilessia generalizzata",
    parole: ["epilessia", "crisi epilettiche", "convulsioni", "crisi"],
    domanda: "Con la cura, quanto spesso hai le crisi?",
    opzioni: [
      { testo: "Circa una volta l'anno", codice: "2001" },
      { testo: "Ogni mese", codice: "2002" },
      { testo: "Più volte a settimana", codice: "2003" },
      { testo: "Ogni giorno", codice: "2004" },
    ],
  },
  {
    id: "epilessia-foc", area: "cervello", nome: "Epilessia focale (localizzata)",
    parole: ["epilessia focale", "epilessia parziale", "crisi focali"],
    domanda: "Con la cura, quanto spesso hai le crisi?",
    opzioni: [
      { testo: "Circa una volta l'anno", codice: "2005" },
      { testo: "Ogni mese", codice: "2006" },
      { testo: "Più volte a settimana o ogni giorno", codice: "2007" },
    ],
  },
  {
    id: "parkinson", area: "cervello", nome: "Parkinson e disturbi del movimento",
    parole: ["parkinson", "corea", "huntington", "extrapiramidale"],
    domanda: "Quanto ti aiuta la terapia?",
    opzioni: [
      { testo: "Abbastanza: con la terapia regolare il compenso è buono o almeno parziale", codice: "7348" },
      { testo: "Poco: anche con la terapia tremore, rigidità e lentezza mi impediscono le attività normali (forma grave)", codice: "7346" },
    ],
  },
  {
    id: "cerebellare", area: "cervello", nome: "Disturbi della coordinazione (cervelletto)",
    parole: ["atassia", "cervelletto", "cerebellare", "coordinazione"],
    domanda: "Quanto ti limita?",
    opzioni: [
      { testo: "Tremo quando prendo le cose e sono instabile, ma riesco ad afferrare e a camminare senza appoggio, anche con qualche difficoltà o caduta", codice: "2008" },
      { testo: "Non riesco ad afferrare le cose e non riesco a camminare (forma grave)", codice: "2009" },
    ],
  },
  {
    id: "afasia", area: "cervello", nome: "Difficoltà a parlare o a capire (afasia)",
    parole: ["afasia", "linguaggio", "difficoltà a parlare"],
    domanda: "Quanto riesci a comunicare?",
    opzioni: [
      { testo: "Parlo e scrivo, ma con errori e parole sbagliate; capire le frasi è difficile, le singole parole no (lieve)", codice: "3001" },
      { testo: "Comunicare con le parole è molto ridotto, ma ancora possibile; capire parole e frasi è difficile (media)", codice: "3002" },
      { testo: "Riesco a dire solo poche parole o frasi fisse; non capisco quasi più parole e frasi (grave)", codice: "3003" },
    ],
  },
  // Nervi
  {
    id: "paraparesi", area: "nervi", nome: "Debolezza o paralisi delle due gambe (paraparesi, paraplegia)",
    parole: ["paraplegia", "paraparesi", "gambe paralizzate", "lesione midollare"],
    domanda: FORZA.domanda,
    opzioni: [
      { testo: FORZA.lieve, codice: "7334" },
      { testo: FORZA.medio, codice: "7335" },
      { testo: FORZA.grave, codice: "7333" },
    ],
  },
  {
    id: "paresi-gamba", area: "nervi", nome: "Debolezza o paralisi di una gamba",
    parole: ["paresi gamba", "gamba debole", "gamba paralizzata"],
    domanda: FORZA.domanda,
    opzioni: [
      { testo: FORZA.lieve, codice: "7338" },
      { testo: FORZA.medio, codice: "7339" },
      { testo: FORZA.grave, codice: "7336" },
      { testo: "Grave o paralisi, e non controllo urina o feci", codice: "7337" },
    ],
  },
  {
    id: "paresi-braccio-dom", area: "nervi", nome: "Debolezza o paralisi del braccio della mano che usi di più",
    parole: ["paresi braccio", "braccio debole", "braccio paralizzato"],
    domanda: FORZA.domanda,
    opzioni: [
      { testo: FORZA.lieve, codice: "7340" },
      { testo: FORZA.medio, codice: "7341" },
      { testo: FORZA.grave, codice: "7342" },
    ],
  },
  {
    id: "paresi-braccio-altro", area: "nervi", nome: "Debolezza o paralisi dell'altro braccio",
    parole: ["paresi braccio", "braccio debole", "braccio paralizzato"],
    domanda: FORZA.domanda,
    opzioni: [
      { testo: FORZA.lieve, codice: "7343" },
      { testo: FORZA.medio, codice: "7344" },
      { testo: FORZA.grave, codice: "7345" },
    ],
  },
  {
    id: "tetraparesi", area: "nervi", nome: "Debolezza o paralisi di braccia e gambe (tetraparesi)",
    parole: ["tetraparesi", "tetraplegia", "tetraplegico"],
    domanda: FORZA.domanda,
    opzioni: [
      { testo: FORZA.lieve, nota: NON_IN_TABELLA },
      { testo: FORZA.medio, codice: "7350" },
      { testo: FORZA.grave, codice: "7351" },
    ],
  },
  { id: "n-mediano-braccio", area: "nervi", nome: "Lesione del nervo mediano al braccio", parole: ["nervo mediano"], domanda: LATO.domanda, opzioni: lato("7311", "7312") },
  { id: "n-mediano-polso", area: "nervi", nome: "Lesione del nervo mediano al polso", parole: ["nervo mediano"], domanda: LATO.domanda, opzioni: lato("7313", "7314") },
  { id: "n-ulnare-braccio", area: "nervi", nome: "Lesione del nervo ulnare al braccio", parole: ["nervo ulnare"], domanda: LATO.domanda, opzioni: lato("7324", "7325") },
  { id: "n-ulnare-polso", area: "nervi", nome: "Lesione del nervo ulnare al polso", parole: ["nervo ulnare"], domanda: LATO.domanda, opzioni: lato("7326", "7327") },
  { id: "n-radiale-sopra", area: "nervi", nome: "Lesione del nervo radiale sopra il ramo del tricipite", parole: ["nervo radiale", "mano cadente"], domanda: LATO.domanda, opzioni: lato("7317", "7318") },
  { id: "n-radiale-sotto", area: "nervi", nome: "Lesione del nervo radiale sotto il ramo del tricipite", parole: ["nervo radiale", "mano cadente"], domanda: LATO.domanda, opzioni: lato("7319", "7320") },
  { id: "n-circonflesso", area: "nervi", nome: "Lesione del nervo circonflesso (spalla)", parole: ["nervo circonflesso", "nervo ascellare"], domanda: LATO.domanda, opzioni: lato("7308", "7309") },
  { id: "n-muscolocutaneo", area: "nervi", nome: "Lesione del nervo muscolo-cutaneo", parole: ["nervo muscolocutaneo"], domanda: LATO.domanda, opzioni: lato("7315", "7316") },
  { id: "n-sottoscapolare", area: "nervi", nome: "Lesione del nervo sottoscapolare", parole: ["nervo sottoscapolare"], domanda: LATO.domanda, opzioni: lato("7323", "7307") },
  { id: "plesso-klumpke", area: "nervi", nome: "Lesione del plesso brachiale tipo Dejerine-Klumpke", parole: ["plesso brachiale", "klumpke"], domanda: LATO.domanda, opzioni: lato("7328", "7329") },
  { id: "plesso-erb", area: "nervi", nome: "Lesione del plesso brachiale tipo Erb-Duchenne", parole: ["plesso brachiale", "erb", "paralisi ostetrica"], domanda: LATO.domanda, opzioni: lato("7330", "7331") },
  {
    id: "occhio-nervi", area: "nervi", nome: "Paralisi dei muscoli che muovono l'occhio",
    parole: ["paralisi oculomotore", "strabismo paralitico"],
    domanda: "Quale nervo è colpito?",
    opzioni: [
      { testo: "Il III nervo cranico (oculomotore)", codice: "5110" },
      { testo: "Il IV o il VI nervo cranico", codice: "5111" },
    ],
  },
  // Mente
  {
    id: "depressione", area: "mente", nome: "Depressione",
    parole: ["depressione", "depresso", "disturbo depressivo", "sindrome depressiva"],
    domanda: "Quanto è grave la depressione, secondo i referti dello specialista?",
    opzioni: [
      { testo: "Lieve", codice: "2204", fino: "2208", id: "dep-lieve", nome: "Depressione lieve, tipo non indicato" },
      { testo: "Media (moderata)", codice: "2205", fino: "2209", id: "dep-media", nome: "Depressione media, tipo non indicato" },
      { testo: "Grave", codice: "2206", fino: "2210", id: "dep-grave", nome: "Depressione grave, tipo non indicato" },
      { testo: "C'è scritto: endoreattiva (legata anche a eventi della vita), lieve", codice: "2204" },
      { testo: "C'è scritto: endoreattiva, media", codice: "2205" },
      { testo: "C'è scritto: endoreattiva, grave", codice: "2206" },
      { testo: "C'è scritto: endogena, lieve", codice: "2208" },
      { testo: "C'è scritto: endogena, media", codice: "2209" },
      { testo: "C'è scritto: endogena, grave", codice: "2210" },
    ],
  },
  {
    id: "umore", area: "mente", nome: "Disturbi ciclotimici (dell'umore)",
    parole: ["ciclotimia", "disturbo ciclotimico", "disturbi ciclotimici"],
    domanda: "Quanto pesano sulla tua vita?",
    opzioni: [
      { testo: "Mi permettono un'attività di lavoro e sociale, anche se limitata", codice: "2202" },
      { testo: "Hanno ripercussioni sulla mia vita sociale", codice: "2203" },
      { testo: "Crisi continue o forma cronica grave, con terapia continua", codice: "2201" },
    ],
  },
  {
    id: "ossessivo", area: "mente", nome: "Disturbo fobico o ossessivo (nevrosi fobico-ossessiva)",
    parole: ["ossessivo", "doc", "fobia", "fobie", "ipocondria", "ossessioni"],
    domanda: REFERTO,
    opzioni: [
      { testo: "Lieve", codice: "1202" },
      { testo: "Di media entità (anche ipocondriaco)", codice: "1201" },
      { testo: "Grave", codice: "1203" },
      { testo: "Psicosi ossessiva", codice: "1204" },
    ],
  },
  {
    id: "isterica", area: "mente", nome: "Nevrosi isterica (termine della tabella del 1992)",
    parole: ["nevrosi isterica", "isteria"],
    domanda: REFERTO,
    opzioni: [
      { testo: "Lieve", codice: "1205" },
      { testo: "Grave", codice: "1206" },
    ],
  },
  {
    id: "schizofrenia", area: "mente", nome: "Schizofrenia",
    parole: ["schizofrenia", "psicosi", "schizofrenico"],
    domanda: "Cosa descrive meglio la situazione?",
    opzioni: [
      { testo: "Forma cronica con affettività e attività pratiche ridotte", codice: "1208" },
      { testo: "Forma cronica con disturbi del comportamento e delle relazioni sociali, capacità intellettive conservate solo in parte", codice: "1210" },
      { testo: "Forma cronica grave: chiusura in sé, deliri o vita sociale molto disorganizzata", codice: "1209" },
    ],
  },
  {
    id: "delirante", area: "mente", nome: "Disturbo delirante cronico",
    parole: ["delirio", "deliri", "disturbo delirante", "paranoia"],
    domanda: "Cosa descrive meglio la situazione?",
    opzioni: [
      { testo: "Disturbo delirante cronico", codice: "1211" },
      { testo: "Forma grave, con bisogno di terapia continua", codice: "1207" },
    ],
  },
  {
    id: "demenza", area: "mente", nome: "Demenza",
    parole: ["demenza", "alzheimer", "demenza vascolare", "demenza senile", "decadimento cognitivo", "deterioramento cognitivo"],
    domanda: "In che fase è?",
    opzioni: [
      { testo: "Decadimento cognitivo lieve: non è ancora demenza", codice: "I-mci" },
      { testo: "Iniziale", codice: "1002" },
      { testo: "Grave: la persona dipende da altri per le necessità di ogni giorno", codice: "1003" },
    ],
  },
  {
    id: "memoria", area: "mente", nome: "Disturbi della memoria da danno al cervello",
    parole: ["memoria", "perdita di memoria", "disturbi della memoria"],
    domanda: "Quanto pesano i disturbi della memoria?",
    opzioni: [
      { testo: "Poco: dimentico cose recenti, ma solo ogni tanto mi crea problemi nella vita di tutti i giorni (lieve)", codice: "1101" },
      { testo: "Molto spesso dimenticare le cose recenti mi crea problemi nella vita di tutti i giorni (media)", codice: "1102" },
      { testo: "Dimentico anche la mia storia e mi perdo nello spazio e nel tempo (grave)", codice: "1103" },
    ],
    avviso: "Per la tabella contano solo se il danno al cervello è dimostrato con esami neuropsicologici, neuroradiologici o neurofisiologici.",
  },
  {
    id: "comportamento", area: "mente", nome: "Disturbi del comportamento da danno al cervello",
    parole: ["disturbi del comportamento", "aggressività", "irritabilità"],
    domanda: "Quanto pesano sulla vita di relazione?",
    opzioni: [
      { testo: "Poco: meno iniziativa ogni tanto, un po' di irritabilità, raramente scatti violenti (lievi)", codice: "2303" },
      { testo: "Abbastanza: spesso meno iniziativa, irritabilità o scatti violenti, che pesano sulla vita di relazione (medi)", codice: "2301" },
      { testo: "Molto: iniziativa sempre ridotta, umore instabile, frequenti scatti violenti (gravi)", codice: "2302" },
    ],
    avviso: "Per la tabella contano solo se il danno al cervello è dimostrato con esami neuroradiologici, neurofisiologici o neuropsicologici.",
  },
  {
    id: "intellettiva", area: "mente", nome: "Disabilità intellettiva (insufficienza mentale)",
    parole: ["ritardo mentale", "disabilità intellettiva", "insufficienza mentale", "qi"],
    domanda: "Cosa descrive meglio la situazione?",
    opzioni: [
      { testo: "Lieve: QI tra 60 e 70, lavora senza bisogno di supervisione, affronta i problemi di tutti i giorni", codice: "1005" },
      { testo: "Media: QI tra 50 e 60, lavora con supervisione, ha bisogno di aiuto per i problemi più complessi", codice: "1006" },
      { testo: "Grave: QI tra 40 e 50, non riesce a lavorare, ha bisogno di un tutore per tutti i problemi", codice: "1007" },
    ],
  },
  // Udito
  {
    id: "sordita", area: "udito", nome: "Sordità (perdita dell'udito)",
    parole: ["sordità", "sordo", "ipoacusia", "udito", "apparecchio acustico", "sente poco"],
    domanda: "Cosa descrive meglio la situazione?",
    opzioni: [
      { testo: "Perdita dell'udito misurata con l'audiometria", nota: "La percentuale si calcola con i decibel dei due orecchi (linee guida INPS, p. 94)." },
      { testo: "Sordità grave delle due orecchie: oltre 275 dB sull'orecchio migliore", codice: "4004" },
      { testo: "Sordità grave delle due orecchie, dalla nascita o comparsa da bambino, che ha reso difficile imparare a parlare (sordità prelinguale)", codice: "4008" },
    ],
  },
  {
    id: "otite", area: "udito", nome: "Otite cronica con orecchio che cola di continuo",
    parole: ["otite", "otite cronica", "timpano perforato", "otorrea"],
    domanda: "Quante orecchie?",
    opzioni: [
      { testo: "Un orecchio", codice: "4202" },
      { testo: "Tutte e due", codice: "4201" },
    ],
  },
  {
    id: "condotto", area: "udito", nome: "Condotto dell'orecchio molto ristretto in modo permanente",
    parole: ["stenosi condotto uditivo", "condotto uditivo"],
    domanda: "Qual è la tua situazione?",
    opzioni: [
      { testo: "Da un lato", codice: "4204" },
      { testo: "Da tutti e due i lati", codice: "4203" },
      { testo: "Da un lato, e non si può mettere l'apparecchio acustico che servirebbe", codice: "4010" },
      { testo: "Da tutti e due i lati, e non si può mettere l'apparecchio acustico che servirebbe", codice: "4009" },
    ],
  },
  {
    id: "timpano", area: "udito", nome: "Timpano malato da tempo che impedisce l'apparecchio acustico, quando serve",
    parole: ["timpanopatia", "timpano"],
    domanda: "Quante orecchie?",
    opzioni: [
      { testo: "Un orecchio", codice: "4013" },
      { testo: "Tutte e due", codice: "4012" },
    ],
  },
  {
    id: "padiglione", area: "udito", nome: "Orecchio esterno lesionato che impedisce l'apparecchio acustico, quando serve",
    parole: ["padiglione auricolare"],
    domanda: "Quante orecchie?",
    opzioni: [
      { testo: "Un orecchio", codice: "4003" },
      { testo: "Tutte e due", codice: "4002" },
    ],
  },
  {
    id: "vertigini", area: "udito", nome: "Vertigini e problemi di equilibrio",
    parole: ["vertigini", "vertigine", "labirintite", "meniere", "ménière", "equilibrio", "capogiri"],
    domanda: "Cosa descrive meglio la tua situazione?",
    opzioni: [
      { testo: "Vertigine di posizione (otoliti), che compare cambiando posizione", codice: "4106" },
      { testo: "Vertigine ben sistematizzata", codice: "4105" },
      { testo: "Deficit di un lato ben compensato: lieve vertigine al buio, visita normale o lieve instabilità", codice: "4103" },
      { testo: "Deficit di un lato mal compensato: vertigini e instabilità continue cambiando posizione o al buio", codice: "4104" },
      { testo: "Deficit dei due lati: equilibrio molto disturbato, cammino molto difficile", codice: "4102" },
      { testo: "Grandi crisi di vertigine, per esempio da malattia di Ménière", codice: "4107" },
      { testo: "Sindrome vestibolare centrale", codice: "4101" },
    ],
  },
  // Vista
  {
    id: "cecita-mono", area: "vista", nome: "Cecità di un occhio",
    parole: ["cieco da un occhio", "cecità monoculare", "occhio cieco", "monocolo"],
    domanda: "Quanto vede l'altro occhio, con gli occhiali?",
    opzioni: [
      { testo: "Vede bene", codice: "5005" },
      { testo: "Tra 3/50 e 1/10, con il campo visivo ridotto di 30°", codice: "5007" },
      { testo: "Tra 1/20 e 3/50", codice: "5006" },
      { testo: "Meno di 1/20", codice: "5008" },
    ],
    avviso: "Negli altri casi usa il riquadro 'Calo della vista' con i decimi dei due occhi.",
  },
  {
    id: "diplopia", area: "vista", nome: "Vista doppia (diplopia)",
    parole: ["diplopia", "vista doppia", "vedo doppio"],
    domanda: "Quando vedi doppio?",
    opzioni: [
      { testo: "Guardando di lato", codice: "5013" },
      { testo: "Guardando in alto", codice: "5011" },
      { testo: "Guardando in basso", codice: "5012" },
      { testo: "Guardando dritto davanti a me", codice: "5010" },
    ],
  },
  {
    id: "campo-visivo", area: "vista", nome: "Campo visivo ristretto",
    parole: ["campo visivo", "visione a tunnel", "restringimento del campo visivo"],
    domanda: "Cosa dice l'esame del campo visivo?",
    opzioni: [
      { testo: "Campo residuo tra 10° e 30° in un occhio", codice: "5025" },
      { testo: "Campo residuo sotto i 10° in un occhio", codice: "5027" },
      { testo: "Campo residuo tra 10° e 30° in tutti e due gli occhi", codice: "5026" },
      { testo: "Campo residuo sotto i 10° in tutti e due gli occhi", codice: "5028" },
    ],
  },
  {
    id: "emianopsia", area: "vista", nome: "Perdita di una parte del campo visivo (emianopsia)",
    parole: ["emianopsia", "quadrantopsia"],
    domanda: "Cosa dice la diagnosi?",
    opzioni: [
      { testo: "Quadrantopsia (manca un quarto, in alto o in basso)", codice: "5024" },
      { testo: "Emianopsia nasale", codice: "5018" },
      { testo: "Emianopsia superiore", codice: "5020" },
      { testo: "Emianopsia binasale", codice: "5015" },
      { testo: "Emianopsia di un occhio, con la vista centrale conservata", codice: "5021" },
      { testo: "Emianopsia omonima (la stessa metà nei due occhi)", codice: "5019" },
      { testo: "Emianopsia inferiore", codice: "5017" },
      { testo: "Emianopsia bitemporale", codice: "5016" },
      { testo: "Emianopsia di un occhio, senza la vista centrale", codice: "5022" },
    ],
  },
  {
    id: "anoftalmo", area: "vista", nome: "Occhio asportato (anoftalmo)",
    parole: ["anoftalmo", "occhio asportato", "protesi oculare"],
    domanda: "Si può mettere una protesi estetica?",
    opzioni: [
      { testo: "Sì", codice: "5001" },
      { testo: "No", codice: "5002" },
    ],
  },
  {
    id: "glaucoma", area: "vista", nome: "Glaucoma",
    parole: ["glaucoma", "pressione dell'occhio"],
    domanda: "Che glaucoma è?",
    opzioni: [
      { testo: "Acquisito (venuto con gli anni)", codice: "5106" },
      { testo: "Dalla nascita (congenito)", codice: "5107" },
    ],
    avviso: "Se il glaucoma ha ridotto la vista o il campo visivo, aggiungi anche il calo della vista o il campo visivo.",
  },
  {
    id: "palpebre", area: "vista", nome: "Palpebra girata",
    parole: ["ectropion", "entropion", "palpebra"],
    domanda: "Come è girata la palpebra?",
    opzioni: [
      { testo: "In fuori (ectropion)", codice: "5104" },
      { testo: "In dentro (entropion)", codice: "5105" },
    ],
  },
  // Bocca, voce, viso
  {
    id: "voce", area: "bocca", nome: "Voce alterata o persa (disfonia, afonia)",
    parole: ["disfonia", "afonia", "voce", "raucedine", "corde vocali"],
    domanda: "Com'è la tua voce?",
    opzioni: [
      { testo: "Alterata ma si capisce bene, anche a distanza (lieve)", codice: "3103" },
      { testo: "Debole: si sente solo da vicino, ma al telefono sì (media)", codice: "3104" },
      { testo: "Quasi assente: parlo sussurrando, al telefono non mi sentono (grave)", codice: "3105" },
      { testo: "Persa del tutto e per sempre: non posso parlare con gli altri", codice: "3101" },
    ],
    spieg: {
      semplice: "La voce può essere un po' alterata, debole o quasi assente. Conta quanto riesci a farti capire.",
      commissione: "Le linee guida INPS distinguono tre livelli di disfonia: lieve se la voce resta comprensibile anche a distanza, media se si sente solo da vicino ma al telefono sì, grave se la voce è quasi assente e al telefono non si sente.",
      portare: ["Visita dello specialista (otorinolaringoiatra o foniatra)"],
      fonti: [LG("p. 107")],
    },
  },
  {
    id: "laringe", area: "bocca", nome: "Asportazione della laringe o di una corda vocale",
    parole: ["laringectomia", "laringe", "cordectomia"],
    domanda: "Cosa è stato asportato?",
    opzioni: [
      { testo: "Una corda vocale (cordectomia)", codice: "3102" },
      { testo: "Metà della laringe", codice: "3107" },
      { testo: "Tutta la laringe", codice: "3108" },
      { testo: "Tutta la laringe, con la tracheostomia definitiva", codice: "3109" },
    ],
  },
  {
    id: "denti", area: "bocca", nome: "Mancanza di denti",
    parole: ["denti", "edentulia", "edentulismo", "dentiera"],
    domanda: "Qual è la tua situazione?",
    opzioni: [
      { testo: "Mancano tutti i denti, ma una protesi si può mettere", codice: "6704" },
      { testo: "Mancano i denti posteriori dai due lati e la protesi non si può mettere", codice: "6702" },
      { testo: "Mancano tutti i denti e la protesi non si può mettere", codice: "6703" },
      { testo: "I denti non ci sono mai stati (anodontia)", codice: "6701" },
    ],
  },
  {
    id: "olfatto", area: "bocca", nome: "Olfatto ridotto o perso",
    parole: ["olfatto", "anosmia", "iposmia", "odori"],
    domanda: "Senti gli odori?",
    opzioni: [
      { testo: "Poco, da molto tempo (iposmia cronica)", codice: "6802" },
      { testo: "Per niente (anosmia)", codice: "6801" },
    ],
  },
  {
    id: "scalpo", area: "bocca", nome: "Perdita del cuoio capelluto (scalpo)",
    parole: ["scalpo", "cuoio capelluto"],
    domanda: "Quanto è esteso?",
    opzioni: [
      { testo: "Quasi totale", codice: "8010" },
      { testo: "Totale", codice: "8011" },
    ],
  },
  {
    id: "orecchio-esterno", area: "bocca", nome: "Perdita o gravissima deformazione dell'orecchio esterno (udito normale)",
    parole: ["padiglione auricolare", "orecchio deformato"],
    domanda: "Quante orecchie?",
    opzioni: [
      { testo: "Un orecchio", codice: "8013" },
      { testo: "Tutte e due", codice: "8012" },
    ],
  },
  {
    id: "labbro", area: "bocca", nome: "Labbro leporino o palato diviso",
    parole: ["labbro leporino", "palatoschisi", "cheiloschisi", "gola lupina"],
    domanda: "Cosa dice la diagnosi?",
    opzioni: [
      { testo: "Labbro leporino (cheiloschisi)", codice: "8003" },
      { testo: "Labbro e palato divisi (cheilognatopalatoschisi, gola lupina)", codice: "8002" },
    ],
  },
  // Tumori
  {
    id: "tumore", area: "tumori", nome: "Tumore",
    parole: ["tumore", "cancro", "neoplasia", "carcinoma", "chemioterapia", "radioterapia", "metastasi", "oncologico", "sarcoma", "melanoma", "leucemia", "linfoma"],
    domanda: "Cosa dicono i medici del tuo tumore?",
    opzioni: [
      { testo: "La prognosi è favorevole e la malattia mi limita poco", codice: "9322" },
      { testo: "La prognosi è favorevole, ma la malattia o le cure mi limitano molto", codice: "9323" },
      { testo: "La prognosi è sfavorevole o probabilmente sfavorevole, anche dopo l'operazione", codice: "9325" },
    ],
    avviso: "Gli esiti delle cure (per esempio una stomia, l'asportazione del seno, di un polmone o di un rene) possono avere voci proprie nelle altre parti del corpo: la commissione decide se valutarle insieme al tumore.",
  },
  // Immunitario
  {
    id: "hiv", area: "immunitario", nome: "Infezione da HIV o altra immunodeficienza acquisita",
    parole: ["hiv", "aids", "sieropositivo", "cd4", "immunodeficienza"],
    domanda: "Cosa dicono gli esami?",
    opzioni: [
      { testo: "Nessun sintomo, linfociti CD4 sopra 500", codice: "9331" },
      { testo: "Nessun sintomo, linfociti CD4 sotto 500", codice: "9332" },
      { testo: "Malattia conclamata, con infezioni opportunistiche o tumori collegati", codice: "9333" },
    ],
  },
];

/** Prima le condizioni della tabella di legge (DM 1992), poi quelle con le sole voci INPS. */
export const CONDIZIONI: Condizione[] = [...CONDIZIONI_DM, ...CONDIZIONI_INPS];

/** Nome semplice di ognuna delle 428 voci del DM 1992 (il nome ufficiale resta visibile accanto). */
export const NOMI: Record<string, string> = {
  // Cuore e circolazione
  "6001": "Angina pectoris stabile (dolore al petto dovuto al cuore)",
  "6002": "Aritmia grave, con il pacemaker che non si può mettere",
  "6409": "Valvola aortica sostituita con una protesi",
  "6410": "Valvola del cuore (non aortica) sostituita con una protesi",
  "6414": "Valvola polmonare ristretta dalla nascita, forma grave (III classe)",
  "6415": "Aorta ristretta dalla nascita, forma moderata (II classe)",
  "6416": "Aorta ristretta dalla nascita, forma serrata (III classe)",
  "6441": "Malattia del muscolo o delle valvole del cuore con scompenso lieve: nessun limite nelle attività di tutti i giorni (I classe)",
  "6442": "Malattia del muscolo o delle valvole del cuore con scompenso moderato: solo sforzi leggeri (II classe)",
  "6443": "Malattia del muscolo o delle valvole del cuore con scompenso grave: solo attività da seduti (III classe)",
  "6444": "Malattia del muscolo o delle valvole del cuore con scompenso gravissimo: disturbi anche a riposo (IV classe)",
  "6445": "Malattia delle coronarie lieve (I classe)",
  "6446": "Malattia delle coronarie moderata (II classe)",
  "6447": "Malattia delle coronarie grave (III classe)",
  "6448": "Malattia delle coronarie gravissima (IV classe)",
  "6453": "Valvola polmonare ristretta dalla nascita, forma moderata (II classe)",
  "9201": "Pacemaker a frequenza fissa",
  "9202": "Pacemaker che regola la frequenza secondo lo sforzo",
  "9328": "Trapianto di cuore senza complicanze",
  // Respiro
  "6003": "Asma allergico",
  "6004": "Asma non allergico (intrinseco)",
  "6005": "Enfisema di un lobo del polmone, dalla nascita",
  "6009": "Rinite cronica atrofica",
  "6010": "Rinite cronica ipertrofica con il naso chiuso dai due lati",
  "6011": "Rinite cronica allergica o vasomotoria",
  "6012": "Sinusite cronica con radiografia chiaramente positiva",
  "6013": "Esiti di tubercolosi ai polmoni con insufficienza respiratoria lieve",
  "6014": "Esiti di tubercolosi ai polmoni con insufficienza respiratoria moderata",
  "6015": "Esiti di tubercolosi ai polmoni con insufficienza respiratoria grave",
  "6016": "Esiti di tubercolosi ai polmoni con affanno anche a riposo",
  "6403": "Asportazione di due lobi del polmone (bilobectomia)",
  "6404": "Bronchiectasie acquisite (bronchi dilatati)",
  "6405": "Bronchiectasie dalla nascita",
  "6406": "Bronchiectasie dalla nascita con fibrosi cistica (mucoviscidosi)",
  "6407": "Bronchite asmatica cronica",
  "6413": "Cisti dei bronchi o dei polmoni, dalla nascita",
  "6431": "Fibrosi polmonare diffusa idiopatica (di causa sconosciuta)",
  "6449": "Polmone poco sviluppato o assente da un lato, dalla nascita",
  "6456": "BPCO con prevalenza di bronchite cronica",
  "6457": "BPCO con prevalenza di enfisema",
  "6468": "Asportazione di un polmone (pneumonectomia)",
  "6469": "Asportazione di un polmone con insufficienza respiratoria media",
  "6470": "Asportazione di un polmone con insufficienza respiratoria grave",
  "9329": "Sarcoidosi in cura",
  // Stomaco, intestino e fegato
  "6101": "Emorroidi",
  "6408": "Calcoli della colecisti senza peggioramento dello stato generale",
  "6411": "Cirrosi del fegato con encefalopatia epatica a fasi (disturbi della personalità)",
  "6412": "Cirrosi del fegato con ipertensione portale",
  "6417": "Esiti di intervento di colecisto-digiunostomia",
  "6418": "Colite ulcerosa, III classe",
  "6419": "Colite ulcerosa, IV classe",
  "6420": "Diverticolosi del colon, II classe",
  "6421": "Diverticolosi del colon, III classe",
  "6424": "Epatite cronica attiva",
  "6425": "Epatite cronica attiva autoimmune",
  "6426": "Epatite cronica attiva in un bambino",
  "6427": "Esiti di intervento per ernia del diaframma dalla nascita",
  "6428": "Esiti di intervento per atresia dell'esofago, II classe",
  "6429": "Esiti di intervento per atresia dell'esofago, III classe",
  "6432": "Fistola anale (ano-rettale)",
  "6433": "Fistola tra stomaco, intestino e colon, II classe",
  "6434": "Fistola tra stomaco, intestino e colon, III classe",
  "6435": "Fistola tra stomaco, intestino e colon, IV classe",
  "6436": "Gastroenterostomia funzionante, II classe",
  "6437": "Gastroenterostomia funzionante, III classe",
  "6452": "Asportazione del lobo destro del fegato",
  "6454": "Ulcera dello stomaco o del duodeno, II classe",
  "6455": "Ulcera dello stomaco o del duodeno, III classe",
  "6458": "Morbo di Crohn, I classe",
  "6459": "Morbo di Crohn, II classe",
  "6460": "Morbo di Crohn, III classe",
  "6461": "Morbo di Crohn, IV classe",
  "6464": "Pancreatite cronica, I classe",
  "6465": "Pancreatite cronica, II classe",
  "6466": "Pancreatite cronica, III classe",
  "6467": "Pancreatite cronica, IV classe",
  "6471": "Procidenza del retto",
  "6472": "Prolasso del retto",
  "6484": "Disturbi dopo i pasti per asportazione dello stomaco, I classe",
  "6485": "Disturbi dopo i pasti per asportazione dello stomaco, II classe",
  "8201": "Ano artificiale sul fianco sinistro (colostomia, ano iliaco sinistro)",
  "8203": "Megacolon con colostomia, II classe",
  "8204": "Megacolon con colostomia, III classe",
  "8205": "Esofagostomia al collo con gastrostomia",
  "9334": "Malassorbimento intestinale con stato generale compromesso",
  // Reni e vie urinarie
  "6201": "Uretra ristretta (2 dilatazioni al mese)",
  "6202": "Asportazione della vescica con derivazione nell'intestino (sigma)",
  "6203": "Cistite cronica",
  "6204": "Prostatite cronica o prostata ingrossata",
  "6205": "Ritenzione urinaria cronica con catetere fisso",
  "6206": "Ritenzione urinaria cronica con catetere ogni tanto",
  "6207": "Ritenzione urinaria cronica plurisettimanale",
  "6208": "Vescica dilatata (megavescica)",
  "6401": "Un rene assente dalla nascita, senza complicanze",
  "6402": "Anomalie della pelvi del rene, senza complicanze",
  "6422": "Uretere doppio o fuori posto da entrambi i lati",
  "6423": "Uretere doppio o fuori posto da un lato",
  "6438": "Glomerulonefrite da immunocomplessi con insufficienza renale lieve",
  "6439": "Glomerulonefrite ereditaria",
  "6440": "Idronefrosi di entrambi i reni",
  "6450": "Reni poco sviluppati da entrambi i lati",
  "6451": "Rene poco sviluppato in una parte, senza disturbi",
  "6462": "Asportazione di un rene, con l'altro sano",
  "6463": "Calcoli ai reni con dieta rigida e almeno 2 controlli o cure l'anno",
  "6473": "Reni abbassati (ptosi) da entrambi i lati, senza complicanze",
  "6474": "Rene a ferro di cavallo con calcoli",
  "6475": "Rene a ferro di cavallo con idronefrosi",
  "6476": "Rene a ferro di cavallo senza complicanze",
  "6477": "Rene nel bacino (ectopico)",
  "6478": "Tumore di Wilms",
  "6479": "Rene multicistico da un lato, senza complicanze",
  "6480": "Reni policistici",
  "6481": "Sindrome nefrosica con insufficienza renale grave",
  "6482": "Sindrome nefrosica con insufficienza renale lieve",
  "6483": "Pielonefrite cronica",
  "8202": "Cistostomia con catetere fisso",
  "8206": "Estrofia della vescica",
  "8207": "Fistola dell'uretra",
  "8208": "Asportazione della vescica con derivazione esterna o neovescica, e scarso controllo delle urine",
  "9203": "Dialisi permanente",
  "9330": "Trapianto di rene",
  // Diabete e ormoni
  "1004": "Ipotiroidismo grave con disabilità intellettiva (nella tabella: ritardo mentale)",
  "7102": "Acromegalia senza limitazioni importanti",
  "7104": "Nanismo ipofisario",
  "7105": "Obesità (indice di massa corporea tra 35 e 40) con artrosi",
  "9305": "Gotta con grave danno ai reni",
  "9308": "Diabete insipido renale",
  "9309": "Diabete con complicanze di medio grado (classe III)",
  "9310": "Diabete con insulina controllato in modo mediocre nonostante la cura giusta seguita bene, con grassi alti o ipoglicemie frequenti (classe III)",
  "9311": "Diabete con complicanze gravi (classe IV)",
  "9313": "Ipercortisolismo (troppo cortisolo) con sintomi evidenti",
  "9314": "Iperparatiroidismo primario",
  "9315": "Ipoparatiroidismo che non migliora con le cure",
  "9316": "Iposurrenalismo grave (surreni che non funzionano)",
  // Gambe
  "7202": "Anca bloccata in una buona posizione",
  "7203": "Ginocchio bloccato piegato più di 40°",
  "7204": "Ginocchio bloccato piegato tra 35° e 40°",
  "7205": "Ginocchio bloccato dritto",
  "7210": "Caviglia (tibiotarsica o sottoastragalica) bloccata in una posizione sfavorevole",
  "7211": "Articolazioni del metatarso bloccate",
  "7214": "Piede bloccato o rigido oltre il 70%",
  "7217": "Anca rigida oltre il 50%",
  "7218": "Ginocchio rigido o instabile oltre il 50%",
  "7220": "Articolazione sottoastragalica bloccata (solo questa)",
  "7221": "Protesi del ginocchio",
  "7223": "Protesi dell'anca",
  "7225": "Piedi piatti, tutti e due, senza complicanze",
  "7226": "Piede piatto, uno solo, senza complicanze",
  "7408": "Amputazione della coscia",
  "7409": "Amputazione della gamba senza possibilità di protesi",
  "7410": "Amputazione della gamba a metà, con la protesi possibile",
  "7411": "Amputazione della gamba nella parte alta",
  "7412": "Amputazione al ginocchio",
  "7415": "Amputazione del piede a livello del tarso-metatarso",
  "7418": "Disarticolazione dell'anca",
  "7419": "Disarticolazione del ginocchio",
  "7423": "Asportazione di metà bacino con la gamba (emipelvectomia)",
  "7427": "Perdita dei due alluci",
  "7428": "Perdita dei due piedi",
  "7431": "Perdita di un piede",
  // Braccia
  "7201": "Articolazioni della mano bloccate in una posizione favorevole",
  "7206": "Gomito bloccato in una posizione favorevole",
  "7207": "Polso bloccato piegato",
  "7208": "Spalla bloccata in una posizione favorevole",
  "7209": "Spalla bloccata in una posizione sfavorevole",
  "7212": "Gomito bloccato o rigido oltre il 70%",
  "7213": "Mano bloccata o rigida oltre il 70%",
  "7215": "Spalla bloccata o rigida oltre il 70%, in una posizione favorevole",
  "7216": "Spalla bloccata o rigida oltre il 70%, in una posizione sfavorevole",
  "7219": "Polso bloccato (articolazione radiocarpica)",
  "7222": "Protesi del gomito",
  "7224": "Protesi della spalla",
  "7401": "Amputazione del pollice",
  "7402": "Amputazione dell'indice",
  "7403": "Amputazione del medio",
  "7404": "Amputazione dell'anulare",
  "7405": "Amputazione del mignolo",
  "7406": "Amputazione dell'avambraccio",
  "7407": "Amputazione del braccio",
  "7413": "Amputazione della spalla",
  "7414": "Amputazione della mano al metacarpo (palmo)",
  "7417": "Braccio assente dalla nascita",
  "7420": "Disarticolazione del gomito",
  "7421": "Disarticolazione del polso",
  "7422": "Disarticolazione della scapola",
  "7424": "Perdita delle due mani, o mani che non funzionano più",
  "7425": "Perdita del braccio nella parte alta o media",
  "7426": "Perdita dell'avambraccio a metà",
  "7429": "Perdita dei due pollici",
  "7430": "Perdita di tutte le dita di una mano",
  "7432": "Perdita di una mano",
  // Schiena
  "7001": "Colonna vertebrale tutta bloccata",
  "7002": "Collo bloccato o rigido del tutto, con la testa piegata in avanti o indietro",
  "7003": "Scoliosi a una curva di più di 40°",
  "7004": "Spondilite anchilosante (spondiloartrite anchilopoietica)",
  "7005": "Schisi vertebrale (vertebra non chiusa)",
  "7006": "Scoliosi a più curve di più di 60°",
  "7007": "Spondilolisi (interruzione nell'arco posteriore di una vertebra)",
  "7008": "Spondilolistesi (vertebra scivolata)",
  "7009": "Schiena bloccata nella parte alta, con una gobba accentuata (cifosi)",
  "7010": "Schiena bloccata nella parte bassa (lombare)",
  "8101": "Sacro e coccige assenti dalla nascita",
  "8102": "Articolazione sacro-iliaca assente dalla nascita",
  // Cervello
  "1001": "Alzheimer iniziato in età avanzata, con deliri o depressione",
  "1301": "Acalculia (difficoltà a fare i calcoli)",
  "2001": "Epilessia generalizzata con crisi circa una volta l'anno, in cura",
  "2002": "Epilessia generalizzata con crisi ogni mese, in cura",
  "2003": "Epilessia generalizzata con crisi più volte a settimana, in cura",
  "2004": "Epilessia generalizzata con crisi ogni giorno",
  "2005": "Epilessia focale con crisi circa una volta l'anno, in cura",
  "2006": "Epilessia focale con crisi ogni mese, in cura",
  "2007": "Epilessia focale con crisi più volte a settimana o ogni giorno, in cura",
  "2008": "Disturbi della coordinazione (sindrome cerebellare)",
  "2009": "Disturbi della coordinazione gravi (sindrome cerebellare grave)",
  "3001": "Afasia lieve (difficoltà a parlare o a capire)",
  "3002": "Afasia media",
  "3003": "Afasia grave",
  "5029": "Sindrome occipitale con perdita di metà del campo visivo",
  "5030": "Sindrome parietale con perdita di un quarto del campo visivo",
  "7302": "Metà del corpo paralizzata o molto debole, senza controllo di urina e feci",
  "7303": "Metà del corpo paralizzata o molto debole, lato della mano che usi di più",
  "7304": "Metà del corpo paralizzata o molto debole, lato dell'altra mano",
  "7305": "Metà del corpo debole (emiparesi), lato della mano che usi di più",
  "7306": "Metà del corpo debole (emiparesi), lato dell'altra mano",
  "7332": "Paralisi cerebrale infantile con emiplegia o atassia",
  "7346": "Parkinson o malattie simili, forma grave",
  "7348": "Parkinson o malattie simili (corea, coreoatetosi)",
  "7349": "Sindrome parietale con aprassia delle due mani (difficoltà a fare i gesti)",
  "8007": "Microcefalia (senza altri deficit)",
  "8014": "Idrocefalo con derivazione (valvola)",
  // Nervi
  "3004": "Lesione dei nervi cranici IX, X, XI e XII dai due lati, con gravi difficoltà a deglutire, a usare la voce e ad articolare le parole",
  "5110": "Paralisi dei muscoli che muovono l'occhio (III nervo cranico)",
  "5111": "Paralisi dei muscoli che muovono l'occhio (IV o VI nervo cranico)",
  "7103": "Mielomeningocele lombare (spina bifida)",
  "7301": "Atrofia muscolare cronica progressiva dell'infanzia",
  "7307": "Lesione del nervo sottoscapolare, braccio dell'altra mano",
  "7308": "Lesione del nervo circonflesso, braccio della mano che usi di più",
  "7309": "Lesione del nervo circonflesso, braccio dell'altra mano",
  "7310": "Lesione del nervo crurale",
  "7311": "Lesione del nervo mediano al braccio, braccio della mano che usi di più",
  "7312": "Lesione del nervo mediano al braccio, braccio dell'altra mano",
  "7313": "Lesione del nervo mediano al polso, mano che usi di più",
  "7314": "Lesione del nervo mediano al polso, altra mano",
  "7315": "Lesione del nervo muscolo-cutaneo, braccio della mano che usi di più",
  "7316": "Lesione del nervo muscolo-cutaneo, braccio dell'altra mano",
  "7317": "Lesione del nervo radiale sopra il ramo del tricipite, braccio della mano che usi di più",
  "7318": "Lesione del nervo radiale sopra il ramo del tricipite, braccio dell'altra mano",
  "7319": "Lesione del nervo radiale sotto il ramo del tricipite, braccio della mano che usi di più",
  "7320": "Lesione del nervo radiale sotto il ramo del tricipite, braccio dell'altra mano",
  "7321": "Lesione del nervo sciatico (tronco comune)",
  "7322": "Lesione del nervo sciatico-popliteo esterno",
  "7323": "Lesione del nervo sottoscapolare, braccio della mano che usi di più",
  "7324": "Lesione del nervo ulnare al braccio, braccio della mano che usi di più",
  "7325": "Lesione del nervo ulnare al braccio, braccio dell'altra mano",
  "7326": "Lesione del nervo ulnare al polso, mano che usi di più",
  "7327": "Lesione del nervo ulnare al polso, altra mano",
  "7328": "Lesione del plesso brachiale tipo Dejerine-Klumpke, braccio della mano che usi di più",
  "7329": "Lesione del plesso brachiale tipo Dejerine-Klumpke, braccio dell'altra mano",
  "7330": "Lesione del plesso brachiale tipo Erb-Duchenne, braccio della mano che usi di più",
  "7331": "Lesione del plesso brachiale tipo Erb-Duchenne, braccio dell'altra mano",
  "7333": "Paralisi o debolezza grave delle due gambe (paraplegia)",
  "7334": "Debolezza lieve delle due gambe (paraparesi)",
  "7335": "Debolezza media delle due gambe (paraparesi)",
  "7336": "Paralisi o debolezza grave di una gamba",
  "7337": "Paralisi o debolezza grave di una gamba, senza controllo di urina e feci",
  "7338": "Debolezza lieve di una gamba",
  "7339": "Debolezza media di una gamba",
  "7340": "Debolezza lieve del braccio della mano che usi di più",
  "7341": "Debolezza media del braccio della mano che usi di più",
  "7342": "Paralisi o debolezza grave del braccio della mano che usi di più",
  "7343": "Debolezza lieve dell'altro braccio",
  "7344": "Debolezza media dell'altro braccio",
  "7345": "Paralisi o debolezza grave dell'altro braccio",
  "7350": "Debolezza media di braccia e gambe (tetraparesi)",
  "7351": "Paralisi o debolezza grave di braccia e gambe (tetraplegia)",
  "9101": "Sindrome della cauda equina completa, con disturbi di urina e feci e insensibilità della zona tra le gambe (anestesia a sella)",
  // Mente
  "1002": "Demenza iniziale",
  "1003": "Demenza grave",
  "1005": "Disabilità intellettiva lieve",
  "1006": "Disabilità intellettiva media",
  "1007": "Disabilità intellettiva grave",
  "1101": "Lievi disturbi della memoria da danno al cervello dimostrato con esami",
  "1102": "Disturbi della memoria di media entità da danno al cervello dimostrato con esami",
  "1103": "Gravi disturbi della memoria da danno al cervello dimostrato con esami",
  "1201": "Nevrosi fobico-ossessiva o ipocondriaca di media entità",
  "1202": "Nevrosi fobico-ossessiva lieve",
  "1203": "Nevrosi fobico-ossessiva grave",
  "1204": "Psicosi ossessiva",
  "1205": "Nevrosi isterica lieve",
  "1206": "Nevrosi isterica grave",
  "1207": "Disturbo delirante cronico grave, con terapia continua",
  "1208": "Schizofrenia cronica con affettività e attività pratiche ridotte",
  "1209": "Schizofrenia cronica grave, con chiusura in sé ('autismo' nel linguaggio del 1992), deliri o vita sociale molto disorganizzata",
  "1210": "Schizofrenia cronica con disturbi del comportamento e delle relazioni, e capacità intellettive conservate solo in parte",
  "1211": "Disturbo delirante cronico",
  "2201": "Disturbi ciclotimici con crisi continue o forma cronica grave, con terapia continua",
  "2202": "Disturbi ciclotimici che permettono un'attività di lavoro e sociale limitata",
  "2203": "Disturbi ciclotimici con ripercussioni sulla vita sociale",
  "2204": "Depressione endoreattiva lieve",
  "2205": "Depressione endoreattiva media",
  "2206": "Depressione endoreattiva grave",
  "2207": "Nevrosi ansiosa (disturbo d'ansia)",
  "2208": "Depressione endogena lieve",
  "2209": "Depressione endogena media",
  "2210": "Depressione endogena grave",
  "2301": "Disturbi del comportamento di media entità da danno al cervello dimostrato con esami",
  "2302": "Gravi disturbi del comportamento da danno al cervello dimostrato con esami",
  "2303": "Lievi disturbi del comportamento da danno al cervello dimostrato con esami",
  // Udito ed equilibrio
  "4001": "Acufeni (fischi o ronzii) forti, continui o quasi continui, da più di tre anni",
  "4002": "Lesione delle due orecchie esterne che impedisce l'apparecchio acustico, quando l'apparecchio serve",
  "4003": "Lesione di un orecchio esterno che impedisce l'apparecchio acustico, quando l'apparecchio serve",
  "4004": "Sordità grave delle due orecchie (oltre 275 dB sull'orecchio migliore)",
  "4005": "Perdita dell'udito (punteggio dalla tabella dell'udito)",
  "4006": "Recruitment delle due orecchie accertato con esami",
  "4007": "Soglia uditiva a forte pendenza delle due orecchie, con più di 40 dB di differenza tra due frequenze vicine",
  "4008": "Sordità grave delle due orecchie, dalla nascita o comparsa da bambino, che ha reso difficile imparare a parlare (sordità prelinguale)",
  "4009": "Condotto dell'orecchio molto ristretto in modo permanente dai due lati, che impedisce l'apparecchio acustico, quando l'apparecchio serve",
  "4010": "Condotto dell'orecchio molto ristretto in modo permanente da un lato, che impedisce l'apparecchio acustico, quando l'apparecchio serve",
  "4012": "Timpano malato da tempo dai due lati (timpanopatia cronica), che impedisce l'apparecchio acustico, quando l'apparecchio serve",
  "4013": "Timpano malato da tempo da un lato (timpanopatia cronica), che impedisce l'apparecchio acustico, quando l'apparecchio serve",
  "4201": "Otite cronica delle due orecchie, con timpano perforato e orecchio che cola di continuo",
  "4202": "Otite cronica di un orecchio, con timpano perforato e orecchio che cola di continuo",
  "4203": "Condotto dell'orecchio molto ristretto in modo permanente dai due lati",
  "4204": "Condotto dell'orecchio molto ristretto in modo permanente da un lato",
  "4205": "Sinusite cronica con referto radiologico significativo",
  "4101": "Sindrome vestibolare centrale",
  "4102": "Deficit dell'equilibrio dei due lati (vestibolare bilaterale)",
  "4103": "Deficit dell'equilibrio di un lato, ben compensato",
  "4104": "Deficit dell'equilibrio di un lato, mal compensato",
  "4105": "Vertigine ben sistematizzata",
  "4106": "Vertigine di posizione (otoliti)",
  "4107": "Vertigini in grandi crisi",
  // Vista
  "5001": "Occhio asportato, con protesi estetica possibile",
  "5002": "Occhio asportato, senza protesi estetica possibile",
  "5003": "Cataratta senza calo della vista, operabile",
  "5004": "Cecità dei due occhi",
  "5005": "Cecità di un occhio",
  "5006": "Cecità di un occhio, l'altro vede tra 1/20 e 3/50",
  "5007": "Cecità di un occhio, l'altro vede tra 3/50 e 1/10 con il campo visivo ridotto di 30°",
  "5008": "Cecità di un occhio, l'altro vede meno di 1/20",
  "5009": "Cheratocono correggibile con occhiali o lenti",
  "5010": "Vista doppia guardando dritto",
  "5011": "Vista doppia guardando in alto",
  "5012": "Vista doppia guardando in basso",
  "5013": "Vista doppia guardando di lato",
  "5014": "Difficoltà a distinguere i colori (discromatopsia)",
  "5015": "Emianopsia binasale",
  "5016": "Emianopsia bitemporale",
  "5017": "Emianopsia inferiore",
  "5018": "Emianopsia nasale",
  "5019": "Emianopsia omonima (la stessa metà nei due occhi)",
  "5020": "Emianopsia superiore",
  "5021": "Emianopsia di un occhio, con la vista centrale conservata",
  "5022": "Emianopsia di un occhio, senza la vista centrale",
  "5023": "Malattie del vitreo con la vista sotto i 5/10",
  "5024": "Quadrantopsia (manca un quarto del campo visivo)",
  "5025": "Campo visivo ristretto tra 10° e 30° in un occhio",
  "5026": "Campo visivo ristretto tra 10° e 30° in tutti e due gli occhi",
  "5027": "Campo visivo ristretto sotto i 10° in un occhio",
  "5028": "Campo visivo ristretto sotto i 10° in tutti e due gli occhi",
  "5031": "Calo della vista (punteggio dai decimi dei due occhi)",
  "5101": "Coloboma (una parte dell'occhio non si è chiusa prima della nascita)",
  "5102": "Esiti di corioretinite senza calo della vista né del campo visivo",
  "5103": "Distacco di retina operato, con recupero",
  "5104": "Palpebra girata in fuori (ectropion)",
  "5105": "Palpebra girata in dentro (entropion)",
  "5106": "Glaucoma acquisito",
  "5107": "Glaucoma dalla nascita",
  "5108": "Occhio secco",
  "5109": "Paralisi del muscolo orbicolare dell'occhio",
  "8005": "Lacrimazione continua (epifora)",
  // Naso, bocca, voce e viso
  "6801": "Olfatto perso (anosmia)",
  "6802": "Olfatto ridotto da molto tempo (iposmia)",
  "8004": "Cicatrici che deturpano il viso",
  "8008": "Mutilazione grave del naso",
  "8010": "Perdita quasi totale del cuoio capelluto",
  "8011": "Perdita totale del cuoio capelluto",
  "8012": "Perdita o gravissima deformazione delle due orecchie esterne, udito normale",
  "8013": "Perdita o gravissima deformazione di un orecchio esterno, udito normale",
  "3101": "Voce persa del tutto e per sempre",
  "3102": "Asportazione di una corda vocale (cordectomia)",
  "3103": "Voce alterata, lieve (disfonia cronica)",
  "3104": "Voce alterata, media (disfonia cronica)",
  "3105": "Voce alterata, grave (disfonia cronica)",
  "3106": "Perdita totale della lingua",
  "3107": "Asportazione di metà della laringe",
  "3108": "Asportazione di tutta la laringe",
  "3109": "Asportazione di tutta la laringe con tracheostomia definitiva",
  "6701": "Denti mai spuntati (anodontia)",
  "6702": "Mancano i denti posteriori dai due lati, protesi non possibile",
  "6703": "Mancano tutti i denti, protesi non possibile",
  "6704": "Mancano tutti i denti, protesi possibile",
  "6705": "Lussazione ricorrente della mandibola",
  "6706": "Lingua ingrossata (macroglossia)",
  "6707": "Malocclusione completa dei denti",
  "8001": "Mascella o mandibola assente dalla nascita",
  "8002": "Labbro e palato divisi (gola lupina)",
  "8003": "Labbro leporino",
  "8009": "Oloprosencefalia o sindrome di Binder",
  // Seno e apparato riproduttivo
  "6601": "Assenza dei testicoli",
  "6602": "Testicolo non sceso (criptorchidia)",
  "6603": "Asportazione totale dell'utero in età fertile",
  "6604": "Asportazione delle due tube in età fertile",
  "8006": "Asportazione del seno (mastectomia)",
  // Malattie dalla nascita
  "1008": "Sindrome di Hartnup",
  "1009": "Sindrome di Down con disabilità intellettiva grave (nella tabella: ritardo mentale grave)",
  "6430": "Fibrosi cistica con malattia polmonare cronica",
  "9304": "Sindrome di Klinefelter",
  "9324": "Sindrome di Turner",
  "9336": "Trisomia 18 (sindrome di Edwards)",
  "9337": "Sindrome di Down (trisomia 21)",
  // Difese immunitarie, sangue e reumatismi
  "9302": "Anemia emolitica autoimmune",
  "9303": "Artrite reumatoide cronica",
  "9312": "Gammapatia monoclonale benigna",
  "9319": "Linfoma linfoblastico (non Hodgkin)",
  "9320": "Lupus eritematoso sistemico senza grave danno agli organi",
  "9331": "Immunodeficienza acquisita (per esempio HIV) senza sintomi, CD4 sopra 500",
  "9332": "Immunodeficienza acquisita (per esempio HIV) senza sintomi, CD4 sotto 500",
  "9333": "Immunodeficienza acquisita conclamata, con infezioni opportunistiche o tumori",
  "7101": "Acondroplasia",
  "9306": "Dermatomiosite o polimiosite",
  "9307": "Sindrome di Fanconi (diabete gluco-fosfo-aminico)",
  "9317": "Talassemia major (morbo di Cooley)",
  "9326": "Sclerodermia con lieve danno agli organi",
  "9327": "Poliarterite nodosa senza grave danno agli organi",
  // Tumori
  "9322": "Tumore con prognosi favorevole e pochi limiti",
  "9323": "Tumore con prognosi favorevole ma limiti gravi",
  "9325": "Tumore con prognosi sfavorevole, anche dopo l'operazione",
};

/** Parole comuni per le voci che non stanno in una condizione. */
export const PAROLE: Record<string, string[]> = {
  "6001": ["angina"],
  "8201": ["colostomia", "ano artificiale", "stomia"],
  "9328": ["trapianto di cuore", "trapianto cardiaco"],
  "6431": ["fibrosi polmonare idiopatica"],
  "9329": ["sarcoidosi"],
  "6012": ["sinusite"],
  "4205": ["sinusite"],
  "6101": ["emorroidi"],
  "6408": ["calcoli colecisti", "calcolosi biliare", "cistifellea"],
  "9203": ["dialisi", "emodialisi"],
  "9330": ["trapianto di rene", "trapianto renale"],
  "6480": ["rene policistico", "reni policistici"],
  "6462": ["nefrectomia", "rene asportato", "un rene solo"],
  "6463": ["calcoli renali", "nefrolitiasi", "coliche renali"],
  "6204": ["prostata", "ipertrofia prostatica"],
  "7105": ["obesità", "obeso"],
  "9305": ["gotta con danno ai reni"],
  "9313": ["cushing"],
  "9316": ["addison", "insufficienza surrenalica"],
  "7004": ["spondilite anchilosante", "spondilite"],
  "7008": ["spondilolistesi"],
  "1001": ["alzheimer"],
  "8014": ["idrocefalo", "derivazione ventricolare"],
  "7332": ["paralisi cerebrale infantile"],
  "7103": ["spina bifida", "mielomeningocele"],
  "7321": ["nervo sciatico"],
  "7322": ["sciatico popliteo esterno", "nervo peroneo", "piede cadente"],
  "7310": ["nervo crurale", "nervo femorale"],
  "9101": ["cauda equina"],
  "2207": ["ansia", "attacchi di panico", "panico", "disturbo d'ansia", "nevrosi ansiosa"],
  "4001": ["acufeni", "fischi alle orecchie", "ronzii"],
  "5004": ["cecità totale", "non vedente", "cieco"],
  "5108": ["occhio secco"],
  "3106": ["lingua asportata", "glossectomia"],
  "8006": ["mastectomia", "seno asportato"],
  "6603": ["isterectomia", "utero asportato"],
  "6604": ["salpingectomia", "tube"],
  "9303": ["artrite reumatoide"],
  "9320": ["lupus", "les"],
  "9319": ["linfoma linfoblastico", "non hodgkin"],
  "9317": ["talassemia major", "cooley"],
  "9326": ["sclerodermia", "sclerosi sistemica"],
  "9306": ["dermatomiosite", "polimiosite"],
  "9337": ["sindrome di down", "down", "trisomia 21"],
  "1009": ["sindrome di down", "down", "trisomia 21"],
  "9324": ["turner"],
  "9304": ["klinefelter"],
  "6430": ["fibrosi cistica"],
  "9302": ["anemia emolitica"],
  "9312": ["gammapatia", "mgus"],
  "7101": ["acondroplasia", "nanismo"],
  "8007": ["microcefalia"],
  "6478": ["tumore di wilms"],
  "5003": ["cataratta"],
  "5009": ["cheratocono"],
  "5014": ["daltonismo", "colori"],
  "5103": ["distacco di retina"],
  "8005": ["lacrimazione", "epifora"],
  "6705": ["mandibola", "lussazione mandibola"],
  "8004": ["cicatrici viso"],
};
