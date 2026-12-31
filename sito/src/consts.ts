/**
 * Single source of truth per dati ufficio Centro Pratiche Flaiano.
 * Importato da JSON-LD, Footer, Contatti, Disclaimer articolo, ecc.
 */

/** Indirizzo pubblico del portale NASpI (vedi nota in EXTERNAL_PORTALS). */
export const NASPI_URL = "https://domandedisoccupazione.it";

export const SITE = {
  name: "Centro Pratiche Flaiano",
  shortName: "Pratiche Flaiano",
  legalName: "Centro Pratiche Flaiano",
  url:
    import.meta.env.PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://praticheflaiano.it",
  locale: "it-IT",
  language: "it",
  claim: "Risparmia tempo, ci pensiamo noi",
  tagline:
    "CAF UNSIC e Patronato ENASC a Roma Nord. Servizi fiscali, previdenziali e amministrativi per famiglie, lavoratori e pensionati.",
  defaultDescription:
    "Centro Pratiche Flaiano: CAF UNSIC e Patronato ENASC a Roma Vigne Nuove. 730, ISEE, IMU, successioni, pensioni, NASpI, invalidità civile, assegno unico. Prenota appuntamento.",
  ogImage: "/og-default.png",
  themeColor: "#5B3DF5",
} as const;

/** Ente che gestisce il Centro Pratiche Flaiano (certificato di attribuzione della partita IVA, Agenzia delle Entrate;
 *  Antonio 21/12/2026). Sede = indirizzo di CONTACT. Usato da piè di pagina, note legali, privacy e condizioni dei documenti online. */
export const ENTE = {
  denominazione: "Associazione Territoriale U.N.S.I.C. di Roma - RM/326",
  codiceFiscale: "97956680587",
  partitaIva: "16217401005",
} as const;

export const CONTACT = {
  address: {
    street: "Via Filoteo Alberini 25, int. 10",
    locality: "Roma",
    postalCode: "00139",
    region: "RM",
    country: "IT",
    countryCode: "IT",
    landmark: "Centro Acquisti Flaiano - quartiere Vigne Nuove",
    municipality: "Municipio III Montesacro",
  },
  phone: {
    landline: "+39 06 9784 5429",
    landlineRaw: "+390697845429",
    mobile: "+39 371 6230 690",
    mobileRaw: "+393716230690",
  },
  email: "info@praticheflaiano.it",
  whatsapp: {
    number: "+393716230690",
    link: "https://wa.me/393716230690",
    channel: "https://whatsapp.com/channel/0029VaVaZQKDDmFc54xFmA2d",
  },
  geo: {
    latitude: 41.9599639,
    longitude: 12.539951,
  },
  mapsUrl: "https://maps.app.goo.gl/HBKDcNoEWpPyy9x69",
  /** Link diretto "scrivi una recensione" della scheda Google (preso dalla scheda il 14/11/2026). */
  reviewWriteUrl: "https://g.page/r/CYs2X6cuciDIEBM/review",
} as const;

export const HOURS = [
  { day: "Lunedì", open: "09:30", close: "13:00", afternoon: { open: "15:30", close: "18:00" } },
  { day: "Martedì", open: "09:30", close: "13:00", afternoon: { open: "15:30", close: "18:00" } },
  { day: "Mercoledì", open: "09:30", close: "13:00", afternoon: { open: "15:30", close: "18:00" } },
  { day: "Giovedì", open: "09:30", close: "13:00", afternoon: { open: "15:30", close: "18:00" } },
  { day: "Venerdì", open: "09:30", close: "14:00", afternoon: null },
  { day: "Sabato", open: null, close: null, afternoon: null },
  { day: "Domenica", open: null, close: null, afternoon: null },
] as const;

/**
 * Chiusure straordinarie (confermate da Antonio il 10/11/2026; il 4/12/2026 aggiunto lunedì 7 dicembre; il 21/12/2026 Antonio:
 * "il 23 dicembre siamo aperti", quindi la chiusura delle feste parte dal 24). Date in formato AAAA-MM-GG, estremi compresi.
 * Usate da: avviso in cima al sito, stato "aperti ora", pagina contatti, dati strutturati.
 * "avviso" = quanti giorni prima mostrare l'avviso in cima alle pagine.
 */
export const CLOSURES = [
  { from: "2026-12-07", to: "2026-12-08", avviso: 7, testo: "Lunedì 7 e martedì 8 dicembre siamo chiusi. Riapriamo mercoledì 9.", breve: "7 e 8 dicembre 2026 (riapriamo mercoledì 9)" },
  { from: "2026-12-24", to: "2027-01-10", avviso: 14, testo: "Chiusi per le feste dal 24 dicembre al 10 gennaio. Riapriamo lunedì 11 gennaio.", breve: "dal 24 dicembre 2026 al 10 gennaio 2027 (riapriamo lunedì 11 gennaio)" },
] as const;

/** Schema.org openingHoursSpecification format */
export const HOURS_SCHEMA = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"],
    opens: "09:30",
    closes: "13:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"],
    opens: "15:30",
    closes: "18:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Friday"],
    opens: "09:30",
    closes: "14:00",
  },
] as const;

/** Valutazione Google verificata il 10/11/2026 (5,0 con 298 recensioni). Aggiornare a mano. */
export const REVIEWS = { rating: "5,0", label: "oltre 300 recensioni" } as const;

export const BOOKING = {
  /** ISEE 2027 (21/12/2026): tutti i pulsanti ISEE vanno a questa pagina, che contiene il calendario GHL qui sotto. */
  isee2027: "/prenota-isee",
  isee2027Calendario: "https://link.arcanis.it/widget/booking/PcX3eqVyShnXdizbkN1G",
  arcanisGroup: "https://link.arcanis.it/widget/group/bklXY9sZUszt8V2GpkU1",
  /** Calendario GHL "Centro pratiche Flaiano" (in sede): da usare per le dimissioni (Antonio, 15/11/2026) e per il caregiver (Antonio, 31/12/2026). */
  centroPratiche: "https://link.arcanis.it/widget/booking/K5geXmjt2N7PefI1LOqM",
  /** Calendario GHL "Patronato" (invalidità e 104, solo mattina): lo stesso dei pulsanti di fragments/invalidita-104.html. */
  patronato: "https://link.arcanis.it/widget/booking/jQuQoR920Pc9umdvJnlI",
  /** Calendario GHL "CAF" (in sede): tributi, affitti e altre pratiche fiscali (/prenota, 26/12/2026). */
  caf: "https://link.arcanis.it/widget/booking/zHBu5s4PxMYtIC18QbIz",
  /** Calendario GHL "730 - Dichiarazione dei redditi": lo stesso dei pulsanti di fragments/730.html. */
  redditi: "https://link.arcanis.it/widget/booking/W6KySowd6spufdBQ71te",
  /** Calendario GHL "Successioni, primo colloquio": lo stesso di fragments/successioni.html. */
  successioni: "https://link.arcanis.it/widget/booking/x0NLn4wxxP5tXclgapAk",
  /** Calendario GHL "Consulenza da remoto" (30 min): riattivato, verificato il 15/12/2026 (si apre con il modulo dei dati). */
  arcanisRemote: "https://link.arcanis.it/widget/booking/B5HBTQ8m4c7Ab5Ok0zIH",
} as const;

export const SOCIAL = {
  facebook: "https://www.facebook.com/PRATICHEFLAIANO",
  whatsappChannel: "https://whatsapp.com/channel/0029VaVaZQKDDmFc54xFmA2d",
} as const;

/** Portali esterni del Centro Pratiche Flaiano. Cross-link bidirezionale. */
export const EXTERNAL_PORTALS = {
  naspi: {
    url: NASPI_URL,
    label: "Portale NASpI",
    description:
      "Calcolatore NASpI, anticipo, OCR documenti INPS, 30+ guide su disoccupazione, dimissioni, DIS-COLL.",
  },
} as const;

export const ZONE_SERVITE = [
  { name: "Vigne Nuove", primary: true },
  { name: "Tufello", primary: true },
  { name: "Conca d'Oro", primary: true },
  { name: "Bufalotta", primary: true },
  { name: "Porta di Roma", primary: true },
  { name: "Fidene", primary: false },
  { name: "Castel Giubileo", primary: false },
  { name: "Serpentara", primary: false },
  { name: "Talenti", primary: false },
  { name: "Nuovo Salario", primary: false },
  // Labaro (Antonio, 19/12/2026): zona servita ma nel Municipio XV, non nel III; nessuno sportello, ufficio a Vigne Nuove.
  { name: "Labaro", primary: false, municipio: "XV" },
] as const;

/* La tessera vale per l'anno solare, non per 12 mesi dal pagamento (Antonio, 23/12/2026; uguale al prodotto GHL
   "Tessera annuale 2027"). A dicembre 2027 cambiare anno: riga in docs/aggiornamenti-programmati.md. */
export const TESSERAMENTO = {
  annual: { price: 30, label: "Annuale", year: 2027, validity: "dal 1° gennaio al 31 dicembre 2027", recommended: true },
  /* Non pubblicizzata (decisione di Antonio 19/11/2026): possibile promozione da settembre 2027. */
  semester: { price: 20, label: "Semestrale", validity: "6 mesi", recommended: false },
  scope: "Per tutto il nucleo familiare",
  currency: "EUR",
} as const;

/**
 * Le pagine servizio-funnel (collegate a calendari e form GHL).
 * `area` (27/11/2026) divide le colonne del piè di pagina, come le pagine /servizi/caf, /servizi/patronato
 * e /servizi/servizi-vari: "caf", "patronato" o "vari" (pratiche generali: bollette, cartelle, SEND).
 * Dimissioni online: patronato (nell'elenco degli intermediari del Ministero ci sono i patronati, non i CAF).
 */
export const LANDING = [
  { label: "ISEE", href: "/isee", tag: "0 €", area: "caf" },
  { label: "Modello 730", href: "/730", tag: "da 30 €", area: "caf" },
  { label: "Invalidità e 104", href: "/invalidita-104", tag: "1° incontro gratis", area: "patronato" },
  { label: "NASpI", href: "/naspi", tag: "Domanda gratis", area: "patronato" },
  { label: "SIISL dopo la NASpI", href: "/siisl", tag: "", area: "patronato" },
  { label: "Assegno Unico", href: "/assegno-unico", tag: "da 10 €", area: "patronato" },
  { label: "Successioni", href: "/successioni", tag: "", area: "caf" },
  { label: "Pensioni", href: "/pensioni", tag: "", area: "patronato" },
  { label: "ADI e SFL", href: "/adi-sfl", tag: "", area: "patronato" },
  { label: "Dimissioni online", href: "/dimissioni-online", tag: "", area: "patronato" },
  { label: "Colf e badanti", href: "/colf-badanti", tag: "", area: "patronato" },
  { label: "Contratti d'affitto", href: "/contratti-affitto", tag: "", area: "caf" },
  { label: "IMU e TARI", href: "/imu-tari", tag: "", area: "caf" },
  { label: "Bonus famiglia", href: "/bonus-famiglia", tag: "", area: "patronato" },
  { label: "RED e INVCIV", href: "/red-invciv", tag: "", area: "patronato" },
  { label: "Cartelle e rate", href: "/cartelle-rateizzazione", tag: "", area: "vari" },
  { label: "Raccomandate SEND", href: "/raccomandata-send", tag: "", area: "vari" },
  { label: "Luce e gas", href: "/luce-gas", tag: "", area: "vari" },
  { label: "Disability Card", href: "/disability-card", tag: "", area: "patronato" },
  { label: "Contrassegno CUDE", href: "/cude", tag: "", area: "patronato" },
  { label: "Caregiver familiare", href: "/caregiver", tag: "", area: "patronato" },
] as const;

/** "Fallo online" (/richiesta: scelta della pratica, poi modulo generico solo se non c'è un percorso suo) e calendario generale GHL sul dominio principale. */
export const GHL = {
  richiesta: "/richiesta",
  prenotazioniFunnel: "https://praticheflaiano.it/prenotazioni918656",
  tesseraFunnel: "/richiesta?servizio=tessera",
} as const;

/** Acquisti online (22/12/2026, ok di Antonio): SIISL pagato dal sito e pulsanti "Fatelo voi" negli articoli.
 *  Spenti finché `PUBLIC_ACQUISTI_ONLINE` non è "1" nel progetto Vercel info-praticheflaiano. Procedura 10. */
export const ACQUISTI_ONLINE_ATTIVI = import.meta.env.PUBLIC_ACQUISTI_ONLINE === "1";
/** Link di pagamento GHL "SIISL fatto da noi, online" (prodotto SIISL, 25 €); dopo il pagamento torna a /siisl/pagato. */
export const PAGA_SIISL = "https://link.arcanis.it/payment-link/6b2aef89a17ab0498e058889";

/** Documenti online (Antonio, 21/12/2026): la voce del menu e del piè di pagina compare da sola quando il servizio è
 *  acceso (`PUBLIC_DOCUMENTI_ATTIVO=1` nel progetto Vercel info-praticheflaiano); finché è in prova non c'è. */
export const DOCUMENTI_ONLINE_ATTIVO = import.meta.env.PUBLIC_DOCUMENTI_ATTIVO === "1";
/** Pacchetti di documenti (Antonio, 30/12/2026): accesi con `PUBLIC_PACCHETTI_ATTIVI=1`, solo dopo i link di pagamento GHL. */
export const PACCHETTI_ATTIVI = DOCUMENTI_ONLINE_ATTIVO && import.meta.env.PUBLIC_PACCHETTI_ATTIVI === "1";
const VOCE_DOCUMENTI_ONLINE = { label: "Documenti e visure online", href: "/documenti-online" };
export const VOCI_DOCUMENTI_ONLINE = DOCUMENTI_ONLINE_ATTIVO ? [VOCE_DOCUMENTI_ONLINE] : [];
/** Scheda in "Cosa ti è successo?" (home e /situazioni; Antonio, 23/12/2026): porta a /documenti-online, non è una pagina situazione. */
export const SITUAZIONE_DOCUMENTO = { nome: "Hai bisogno di un documento?", breve: "Visure catastali, ipoteche, PRA, Camera di Commercio: lo chiedi online e arriva in PDF.", href: "/documenti-online" };

export const NAV = [
  { label: "Home", href: "/" },
  {
    label: "Servizi",
    href: "/servizi",
    children: [
      { label: "ISEE", href: "/isee" },
      { label: "Modello 730", href: "/730" },
      { label: "NASpI", href: "/naspi" },
      { label: "Assegno Unico", href: "/assegno-unico" },
      { label: "Invalidità e 104", href: "/invalidita-104" },
      { label: "Successioni", href: "/successioni" },
      { label: "Volture dopo un decesso", href: "/volture-dopo-decesso" },
      { label: "Pensioni", href: "/pensioni" },
      { label: "ADI e SFL", href: "/adi-sfl" },
      { label: "Dimissioni online", href: "/dimissioni-online" },
      { label: "Colf e badanti", href: "/colf-badanti" },
      { label: "Contratti d'affitto", href: "/contratti-affitto" },
      ...VOCI_DOCUMENTI_ONLINE,
      { label: "Calcolatori gratuiti", href: "/calcolatori" },
      { label: "Tutti i servizi CAF", href: "/servizi/caf" },
      { label: "Tutti i servizi Patronato", href: "/servizi/patronato" },
      { label: "Servizi vari", href: "/servizi/servizi-vari" },
    ],
  },
  { label: "Chi siamo", href: "/chi-siamo" },
  { label: "Tesseramento", href: "/tesseramento" },
  { label: "Blog", href: "/blog" },
  {
    label: "Disoccupazione",
    href: "/naspi",
  },
  { label: "FAQ", href: "/faq" },
  { label: "Contatti", href: "/contatti" },
] as const;

/** Disclaimer obbligatorio sotto ogni articolo (regola ZERO invenzioni). */
export const DISCLAIMER = `Le informazioni contenute in questo articolo hanno valore puramente informativo e divulgativo e non sostituiscono la consulenza personalizzata di un professionista. Norme, importi e scadenze possono variare: verifica sempre le fonti ufficiali (Agenzia delle Entrate, INPS, Gazzetta Ufficiale) o prenota un appuntamento al Centro Pratiche Flaiano. L'articolo riporta la data di "ultimo aggiornamento" indicata in alto: dopo tale data le informazioni potrebbero non essere più valide.`;

export const ORG_CREDENTIALS = {
  caf: {
    network: "UNSIC",
    fullName: "UNSIC - Unione Nazionale Sindacale Italiana Cisal",
    role: "CAF (Centro di Assistenza Fiscale)",
  },
  patronato: {
    network: "ENASC",
    fullName: "ENASC - Ente Nazionale di Assistenza Sociale ai Cittadini",
    role: "Patronato",
  },
  legalReferences: [
    "D.Lgs. 9 luglio 1997, n. 241 - art. 32 e ss. (CAF)",
    "Legge 30 marzo 2001, n. 152 (Patronati)",
  ],
} as const;
