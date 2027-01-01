/**
 * Fatti verificati per il percorso guidato di /calcolo-percentuale-invalidita: cecità, sordità, minori, over 67,
 * criteri del DM 94/2025 (diabete di tipo 2, autismo, sclerosi multipla), domanda a Roma, over 70, legge 104.
 * Letto sulle fonti il 29/11/2026. Ogni fatto con la sua riga (fonte, URL, citazione) in
 * vault/riferimenti/invalidita-casi/verifica-2026-11-29.md. Un fatto non verificato non è scritto qui.
 *
 * Importi 2027 (aggiornati il 31/12/2026): INPS, circolare n. 134 del 30/12/2026, par. 3.2 e allegato 2, tabella M
 * (pp. 38-44 del PDF), con la perequazione provvisoria 2027. M.1 ciechi (pp. 38-40): pensione 351,62 € (non ricoverati
 * assoluti 380,26 €), accompagnamento ciechi assoluti 1.089,37 €, indennità speciale 241,64 €, limite 20.370,06 €.
 * M.2 sordi (p. 41): pensione 351,62 €, indennità di comunicazione 274,50 €. M.3 invalidi (pp. 42-43): accompagnamento
 * 556,76 €, frequenza 351,62 € con limite 6.039,54 €. Valori 2026 (messaggio 628/2026 e circolare 153/2025):
 * 368,46 / 340,71 / 1.064,98 / 237,14 / 272,13 / 551,53 €, limiti 20.029,55 e 5.852,21 €.
 * Età dell'assegno sociale sostitutivo dal 2027: 67 anni e 1 mese (circolare 134/2026, par. 10.3).
 * Cambiano ogni gennaio: riga in docs/aggiornamenti-programmati.md.
 *
 * Fonti:
 * - L. 138/2001 artt. 2 e 3 (ciechi totali e parziali), L. 508/1988 art. 3 e L. 131/2001 art. 1 (indennità speciale,
 *   "non superiore ad un ventesimo"; la scheda INPS scrive "inferiore": fa fede la legge) - normattiva.it.
 * - L. 381/1970 art. 1 come cambiato dalla L. 95/2006 (definizione di sordo) - normattiva.it. Le soglie 75 dB e 60 dB
 *   non stanno nel testo di legge: vengono dalle linee guida INPS (1444KEY) e dalle schede INPS "Pensione ai sordi" e
 *   "Indennità di comunicazione ai sordi" (aggiornate al 20/7/2026).
 * - Schede INPS (aggiornate al 20/7/2026): pensione ai ciechi assoluti, ai ciechi parziali, accompagnamento ai ciechi
 *   assoluti, accompagnamento agli invalidi civili, indennità mensile di frequenza, pensione di inabilità.
 * - L. 118/1971 art. 2, L. 508/1988 art. 1, L. 289/1990 art. 1, L. 335/1995 art. 3 c. 6 (assegno sociale, senza importo).
 * - DM Salute 10/4/2025 n. 94, allegati (GU n. 147 del 27/6/2025): tabelle di percentuale e soglie del sostegno intensivo,
 *   lette su immagine e controllate a vista. Si applica anche a Roma dal 1/3/2026: DL 19/2026 art. 7 c. 1, fino
 *   al regolamento generale dell'art. 12 c. 1 del D.Lgs. 62/2024 (da ricontrollare se è uscito).
 * - msg INPS 637 del 23/2/2026 (Roma dal 1/3/2026), msg INPS 1750 del 27/5/2026 (over 70; notizia e PDF), msg INPS 4465 del
 *   27/12/2024 (domanda a Roma), D.Lgs. 62/2024 artt. 4, 5, 6, 8, L. 104/1992 artt. 3 e 33, D.Lgs. 151/2001 art. 42
 *   (congedo: scheda INPS aggiornata al 21/10/2026), D.Lgs. 509/1988 art. 5.
 * - Cecità e invalidità civile: L. 118/1971 art. 2 esclude dagli invalidi civili i ciechi "per i quali provvedono altre leggi":
 *   il percorso non conta la vista tra le malattie quando per la legge sei cieco civile (src/lib/invalidita-percorso.ts).
 */

export const STATI_AGGIORNATO = "1 gennaio 2027";

export interface Fonte {
  t: string;
  url: string;
}

export type IdStato = "cieco-assoluto" | "cieco-parziale" | "sordo" | "sordo-comunicazione" | "non-sordo" | "udito-da-misurare";

export interface Scheda {
  titolo: string;
  testo: string;
  fonti: Fonte[];
}

const N = "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:";
const INPS = "https://www.inps.it/it/it/";

const F = {
  l138art2: { t: "Legge 138/2001, art. 2 (ciechi totali)", url: `${N}legge:2001-04-03;138~art2` },
  l138art3: { t: "Legge 138/2001, art. 3 (ciechi parziali)", url: `${N}legge:2001-04-03;138~art3` },
  l508art3: { t: "Legge 508/1988, art. 3 (indennità speciale ai ciechi parziali)", url: `${N}legge:1988-11-21;508~art3` },
  l508art1: { t: "Legge 508/1988, art. 1 (indennità di accompagnamento)", url: `${N}legge:1988-11-21;508~art1` },
  l381art1: { t: "Legge 381/1970, art. 1, come cambiato dalla legge 95/2006 (sordo)", url: `${N}legge:1970-05-26;381~art1` },
  l118art2: { t: "Legge 118/1971, art. 2 (chi è invalido civile)", url: `${N}legge:1971-03-30;118~art2` },
  l289art1: { t: "Legge 289/1990, art. 1 (indennità di frequenza)", url: `${N}legge:1990-10-11;289~art1` },
  l335art3: { t: "Legge 335/1995, art. 3, comma 6 (assegno sociale)", url: `${N}legge:1995-08-08;335~art3` },
  d509art5: { t: "D.Lgs. 509/1988, art. 5 (minorazioni fino al 10%)", url: `${N}decreto.legislativo:1988-11-23;509~art5` },
  lineeGuida: {
    t: "INPS, linee guida per l'accertamento degli stati invalidanti (sordo e indennità di comunicazione)",
    url: "https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1444KEY-linee_guida_accertamento_degli_stati_invalidanti.pdf",
  },
  inpsCiechiAss: { t: "INPS, scheda Pensione ai ciechi civili assoluti", url: `${INPS}dettaglio-approfondimento.schede-informative.pensione-ai-ciechi-civili-assoluti.html` },
  inpsCiechiParz: { t: "INPS, scheda Pensione ai ciechi civili parziali (ventesimisti)", url: `${INPS}dettaglio-approfondimento.schede-informative.pensione-ai-ciechi-civili-parziali-ventesimisti-.html` },
  inpsAccCiechi: { t: "INPS, scheda Indennità di accompagnamento ai ciechi civili assoluti", url: `${INPS}dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.50081.indennit-di-accompagnamento-ai-ciechi-civili-assoluti.html` },
  inpsSordi: { t: "INPS, scheda Pensione ai sordi", url: `${INPS}dettaglio-approfondimento.schede-informative.pensione-ai-sordi.html` },
  inpsComunicazione: { t: "INPS, scheda Indennità di comunicazione ai sordi", url: `${INPS}dettaglio-approfondimento.schede-informative.indennit-di-comunicazione-ai-sordi.html` },
  inpsCongedi: { t: "INPS, scheda Indennità per congedi straordinari per assistenza familiari disabili (aggiornata al 21/10/2026)", url: `${INPS}dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.50097.indennit-per-congedi-straordinari-assistenza-familiari-disabili-.html` },
  inpsFrequenza: { t: "INPS, scheda Indennità mensile di frequenza", url: `${INPS}dettaglio-approfondimento.schede-informative.indennit-mensile-di-frequenza.html` },
  inpsAccInv: { t: "INPS, scheda Indennità di accompagnamento agli invalidi civili", url: `${INPS}dettaglio-approfondimento.schede-informative.indennit-di-accompagnamento-agli-invalidi-civili.html` },
  inpsAssegnoMensile: { t: "INPS, scheda Assegno mensile di assistenza (aggiornata al 2/11/2026)", url: `${INPS}dettaglio-approfondimento.schede-informative.assegno-mensile-di-assistenza.html` },
  inpsInabilita: { t: "INPS, scheda Pensione di inabilità agli invalidi civili", url: `${INPS}dettaglio-approfondimento.schede-informative.pensione-di-inabilit-agli-invalidi-civili.html` },
  inpsAccertamento: { t: "INPS, scheda Domanda di invalidità civile e accertamento sanitario", url: `${INPS}dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.domanda-invalidita-civile-e-accertamento-sanitario-50004.accertamento-sanitario.html` },
  circ134: {
    t: "INPS, circolare n. 134 del 30/12/2026, allegato 2, tabella M (importi 2027)",
    url: "https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/12/Circolare_16459/Allegati/18149_Circolare-numero-134-del-30-12-2026_Allegato-n-2.pdf",
  },
  circ134testo: {
    t: "INPS, circolare n. 134 del 30/12/2026 (rinnovo 2027, par. 10.3: età dell'assegno sociale)",
    url: "https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.12.circolare-numero-134-del-30-12-2026_16459.html",
  },
  msg637: { t: "INPS, messaggio 637 del 23/2/2026 (terza fase della riforma, Roma dal 1/3/2026)", url: `${INPS}inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.02.messaggio-numero-637-del-23-02-2026_15175.html` },
  msg1750pdf: {
    t: "INPS, messaggio 1750 del 27/5/2026 (PDF)",
    url: "https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/05/Circolare_15269/Allegati/16790_Messaggio-numero-1750-del-27-05-2026.pdf",
  },
  msg4115: { t: "INPS, messaggio n. 4115 del 9 dicembre 2026 (riforma in tutta Italia dal 1° gennaio 2027)", url: "https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.12.messaggio-numero-4115-del-09-12-2026_16436.html" },
  milleproroghe2027: { t: "Decreto-legge 31 dicembre 2026, n. 244 (Milleproroghe), art. 4, comma 4, Gazzetta Ufficiale n. 303 del 31/12/2026", url: "https://www.gazzettaufficiale.it/eli/gu/2026/12/31/303/sg/pdf" },
  msg1750: { t: "INPS, Disabilità over 70: le novità dal 1° giugno (messaggio n. 1750 del 27 maggio 2026)", url: "https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.05.disabilit-over-70-le-novit-dal-1-giugno.html" },
  msg4465: {
    t: "INPS, messaggio 4465 del 27/12/2024, allegato 1",
    url: "https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2024/12/Circolare_14751/Allegati/15739_Messaggio-numero-4465-del-27-12-2024_Allegato-n-1.pdf",
  },
  inpsNewsTerzaFase: {
    t: "INPS, notizia del 12/3/2026: avviata la terza fase della riforma della disabilità",
    url: "https://www.inps.it/content/inps-site/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.03.avviata-la-terza-fase-sperimentale-della-riforma-della-disabilit.html",
  },
  dl19art7: { t: "Decreto-legge 19/2026, art. 7 (terza fase e DM 94/2025)", url: `${N}decreto.legge:2026-02-19;19~art7` },
  dm94: { t: "DM Salute 10/4/2025 n. 94, Gazzetta Ufficiale n. 147 del 27/6/2025 (allegati)", url: "https://www.gazzettaufficiale.it/eli/gu/2025/06/27/147/sg/pdf" },
  d62art4: { t: "D.Lgs. 62/2024, art. 4 (parole nuove: sostegno elevato o molto elevato)", url: `${N}decreto.legislativo:2024-05-03;62~art4` },
  d62art5: { t: "D.Lgs. 62/2024, art. 5 (valutazione di base)", url: `${N}decreto.legislativo:2024-05-03;62~art5` },
  d62art6: { t: "D.Lgs. 62/2024, art. 6 (procedimento, una sola visita, tempi)", url: `${N}decreto.legislativo:2024-05-03;62~art6` },
  d62art8: { t: "D.Lgs. 62/2024, art. 8 (certificato medico introduttivo)", url: `${N}decreto.legislativo:2024-05-03;62~art8` },
  l104art3: { t: "Legge 104/1992, art. 3 (testo in vigore)", url: `${N}legge:1992-02-05;104~art3` },
  l104art33: { t: "Legge 104/1992, art. 33 (permessi)", url: `${N}legge:1992-02-05;104~art33` },
  d151art42: { t: "D.Lgs. 151/2001, art. 42 (congedo straordinario)", url: `${N}decreto.legislativo:2001-03-26;151~art42` },
} satisfies Record<string, Fonte>;

/** Scheda di uno stato (cecità, sordità) con il nome breve in terza persona per il riepilogo WhatsApp. */
export interface SchedaStato extends Scheda {
  breve: string;
}

export const STATI: Record<IdStato, SchedaStato> = {
  "cieco-assoluto": {
    titolo: "Cieco assoluto",
    breve: "cieco assoluto",
    testo:
      "Per la legge sei cieco assoluto se non vedi per niente, se percepisci solo ombra e luce o il movimento della mano (in entrambi gli occhi o nell'occhio migliore), oppure se il campo visivo con i due occhi è sotto il 3%. Per la cecità non si calcola una percentuale di invalidità: è uno stato a parte. Nel 2027 spettano l'indennità di accompagnamento, 1.089,37 € al mese per 12 mesi, senza limiti di reddito e di età, e la pensione ai ciechi assoluti, 380,26 € al mese per 13 mesi (351,62 € se sei ricoverato), se sei maggiorenne e il tuo reddito personale è fino a 20.370,06 € l'anno. La pensione resta anche dopo i 67 anni.",
    fonti: [F.l138art2, F.inpsAccCiechi, F.inpsCiechiAss, F.circ134],
  },
  "cieco-parziale": {
    titolo: "Cieco parziale",
    breve: "cieco parziale",
    testo:
      "Sei cieco parziale se il residuo visivo è 1/20 o meno (1/20 compreso) in entrambi gli occhi o nell'occhio migliore, anche con occhiali o lenti, oppure se il campo visivo con i due occhi è sotto il 10%. Anche qui non si calcola una percentuale: è uno stato a parte. Nel 2027 spettano la pensione ai ciechi parziali, 351,62 € al mese per 13 mesi, con reddito personale fino a 20.370,06 € l'anno, e l'indennità speciale, 241,64 € al mese per 12 mesi, che non dipende dal reddito. La pensione resta anche dopo i 67 anni.",
    fonti: [F.l138art3, F.l508art3, F.inpsCiechiParz, F.circ134],
  },
  sordo: {
    titolo: "Sordo",
    breve: "sordo",
    testo:
      "Per la legge e per l'INPS sei sordo se la sordità c'è dalla nascita o è arrivata entro i 12 anni, ti ha reso difficile imparare a parlare e nell'orecchio che senti meglio perdi almeno 75 dB (media delle frequenze 500, 1000 e 2000 Hz). Non vale se la sordità è solo psichica o se dipende da guerra, lavoro o servizio. Per l'indennità di comunicazione, sotto i 12 anni basta una perdita di 60 dB. Nel 2027 spettano l'indennità di comunicazione, 274,50 € al mese per 12 mesi, senza limiti di età e di reddito, e la pensione ai sordi, 351,62 € al mese per 13 mesi, dai 18 anni e con reddito personale fino a 20.370,06 € l'anno. Dal 2027 a 67 anni e 1 mese la pensione diventa assegno sociale.",
    fonti: [F.l381art1, F.lineeGuida, F.inpsSordi, F.inpsComunicazione, F.circ134, F.circ134testo],
  },
  "sordo-comunicazione": {
    titolo: "Sotto i 12 anni può spettare l'indennità di comunicazione",
    breve: "minore con perdita di udito di almeno 60 dB (indennità di comunicazione)",
    testo:
      "Sotto i 12 anni basta una perdita di almeno 60 dB nell'orecchio che sente meglio (media delle frequenze 500, 1000 e 2000 Hz) per l'indennità di comunicazione: 274,50 € al mese nel 2027, per 12 mesi. Dai 12 anni servono 75 dB e che la sordità sia iniziata prima dei 12 anni. Porta l'audiometria fatta in una struttura pubblica.",
    fonti: [F.lineeGuida, F.circ134, F.inpsComunicazione],
  },
  "non-sordo": {
    titolo: "Non sei sordo per la legge",
    breve: "non sordo per la legge",
    testo:
      "Se la sordità è arrivata dopo i 12 anni, oppure la perdita di udito è sotto la soglia (75 dB nell'orecchio migliore, 60 dB sotto i 12 anni per l'indennità di comunicazione), per la legge non sei sordo. Non hai la pensione ai sordi né l'indennità di comunicazione. Il tuo udito si valuta come invalidità civile: la commissione usa la tabella dell'udito con l'audiometria.",
    fonti: [F.lineeGuida, F.l381art1],
  },
  "udito-da-misurare": {
    titolo: "Serve misurare l'udito",
    breve: "udito da misurare",
    testo:
      "Per sapere se arrivi alla soglia serve l'esame dell'udito (audiometria): la perdita in decibel (dB) alle frequenze 500, 1000 e 2000 Hz per ciascun orecchio. Conta la media di queste tre frequenze nell'orecchio che senti meglio. Se la sordità è arrivata entro i 12 anni, contano i documenti medici di strutture pubbliche di quegli anni.",
    fonti: [F.lineeGuida, F.inpsSordi],
  },
};

export const ETA_MINORI: Scheda[] = [
  {
    titolo: "Indennità di frequenza",
    testo:
      "Se hai meno di 18 anni e difficoltà persistenti a fare i compiti e le funzioni della tua età (oppure perdi più di 60 dB nell'orecchio migliore), e frequenti una scuola, un centro di formazione o un centro di cura e riabilitazione, puoi avere l'indennità di frequenza. Nel 2027 sono 351,62 € al mese, per un massimo di 12 mesi, con reddito personale fino a 6.039,54 € l'anno. Non si somma all'indennità di accompagnamento: scegli la più conveniente.",
    fonti: [F.l289art1, F.inpsFrequenza, F.circ134],
  },
  {
    titolo: "Indennità di accompagnamento",
    testo:
      "Anche un minore può averla, se la commissione riconosce che non può camminare senza l'aiuto di un accompagnatore o non può fare gli atti quotidiani senza assistenza continua. Per un minore la commissione non guarda la capacità di lavoro, ma le difficoltà a fare le cose della sua età. Nel 2027 sono 556,76 € al mese per 12 mesi, senza limiti di reddito.",
    fonti: [F.l118art2, F.l508art1, F.inpsAccInv, F.circ134],
  },
];

export const ETA_OLTRE67: Scheda[] = [
  {
    titolo: "Indennità di accompagnamento",
    testo:
      "Dopo i 65 anni, per l'accompagnamento, la legge (L. 118/1971, art. 2, e L. 508/1988) guarda se hai difficoltà persistenti a fare le cose della tua età, non la capacità di lavoro. L'accompagnamento spetta anche se la domanda è dopo i 65 anni e non ha limiti di età né di reddito, ma servono le stesse condizioni di sempre: non riuscire a camminare senza l'aiuto di un accompagnatore o a fare gli atti quotidiani senza assistenza continua. Nel 2027 sono 556,76 € al mese per 12 mesi.",
    fonti: [F.l118art2, F.l508art1, F.inpsAccInv, F.circ134],
  },
  {
    titolo: "Assegno sociale",
    testo:
      "Dal 2027 a 67 anni e 1 mese (fino al 2026 a 67 anni) la pensione di inabilità, l'assegno mensile e la pensione ai sordi diventano assegno sociale sostitutivo. L'assegno sociale dipende dal tuo reddito. Le pensioni ai ciechi invece restano. L'importo dell'assegno sociale non lo scriviamo qui: lo trovi sul sito dell'INPS.",
    fonti: [F.l335art3, F.circ134testo, F.inpsInabilita, F.inpsAssegnoMensile, F.inpsSordi, F.inpsCiechiAss],
  },
];

export interface FasciaDm94 {
  id: string;
  testo: string;
  lo: number;
  hi: number;
}

export type IdDm94 = "diabete2" | "autismo" | "sclerosi";

export interface MalattiaDm94 {
  id: IdDm94;
  nome: string;
  domanda: string;
  fasce: FasciaDm94[];
  sostegno: string;
  fonti: Fonte[];
}

const NOTA_WHODAS =
  " Il punteggio WHODAS può anche spostare di poco la percentuale finale: la moltiplica per un numero tra 1 e 1,05 se è da 26 a 40, tra 1,06 e 1,10 se è da 41 a 100 (massimo 100%). La percentuale vale solo per chi ha tra 18 e 67 anni (dai 16 anni, a richiesta, solo per il collocamento mirato).";

export const DM94: MalattiaDm94[] = [
  {
    id: "diabete2",
    nome: "Diabete di tipo 2",
    domanda:
      "Come sta il diabete oggi, secondo i documenti del medico? Il compenso è buono con l'emoglobina glicata (HbA1c) fino al 7%, mediocre tra il 7% e il 10%, scompensato oltre il 10%. Le complicanze sono quelle ai reni, agli occhi, ai nervi e alla circolazione delle gambe: il medico le classifica in lievi, moderate o gravi.",
    fasce: [
      { id: "diabete2-i", testo: "Cura con pastiglie o insulina, compenso buono o mediocre, senza complicanze", lo: 0, hi: 30 },
      { id: "diabete2-ii", testo: "Cura con insulina, scompensato, senza complicanze; oppure buon compenso ma con complicanze solo viste agli esami o lievi", lo: 31, hi: 40 },
      { id: "diabete2-iii", testo: "Cura con insulina, compenso mediocre o scompensato, con complicanze lievi", lo: 41, hi: 60 },
      { id: "diabete2-iv", testo: "Cura con insulina, con complicanze moderate", lo: 61, hi: 90 },
      { id: "diabete2-v", testo: "Cura con insulina, con complicanze gravi", lo: 91, hi: 100 },
    ],
    sostegno:
      "Il sostegno intensivo (quello che prima si chiamava gravità della 104) c'è se il punteggio del questionario WHODAS 2.0 a 36 domande, compilato alla visita, è 40 o più. Sotto 40 il sostegno è lieve o medio." +
      NOTA_WHODAS,
    fonti: [F.dm94, F.dl19art7, F.inpsNewsTerzaFase],
  },
  {
    id: "autismo",
    nome: "Autismo (disturbo dello spettro autistico)",
    domanda:
      "Guarda la relazione dello specialista: il livello di gravità secondo il DSM-5-TR (1, 2 o 3) e il livello di funzionamento adattivo nella scala Vineland-II (1 adeguato, 2 moderatamente basso, 3 basso).",
    fasce: [
      { id: "autismo-46-73", testo: "Livello 1 del DSM-5-TR e livello 1 della Vineland-II", lo: 46, hi: 73 },
      { id: "autismo-74-99", testo: "Livello 2 del DSM-5-TR e livello 1 della Vineland-II, oppure livello 2 e livello 2, oppure livello 1 del DSM-5-TR e livello 2 della Vineland-II", lo: 74, hi: 99 },
      { id: "autismo-100", testo: "Livello 3 del DSM-5-TR oppure livello 3 della Vineland-II", lo: 100, hi: 100 },
    ],
    sostegno:
      "Il sostegno intensivo (quello che prima si chiamava gravità della 104) c'è se il livello del DSM-5-TR è 2 o 3, oppure se il funzionamento adattivo è basso o moderatamente basso, oppure, per gli adulti, se il punteggio WHODAS 2.0 a 36 domande è 40 o più. Il sostegno è lieve o medio se il livello del DSM-5-TR è 1, il funzionamento adattivo è almeno adeguato e, per gli adulti, il WHODAS è sotto 40." +
      NOTA_WHODAS,
    fonti: [F.dm94, F.dl19art7, F.inpsNewsTerzaFase],
  },
  {
    id: "sclerosi",
    nome: "Sclerosi multipla",
    domanda:
      "Guarda il punteggio EDSS (la scala che misura la disabilità nella sclerosi multipla) e se ci sono dolore neuropatico cronico, stanchezza (fatica) o altri sintomi della malattia scritti nei documenti.",
    fasce: [
      { id: "sclerosi-1", testo: "EDSS da 1 a 2", lo: 34, hi: 40 },
      { id: "sclerosi-2", testo: "EDSS da 2,5 a 3,5; oppure EDSS da 1 a 2 con dolore neuropatico cronico, fatica o altri sintomi documentati", lo: 41, hi: 60 },
      { id: "sclerosi-3", testo: "EDSS da 4 a 5; oppure EDSS da 2,5 a 3,5 con dolore neuropatico cronico, fatica o altri sintomi documentati", lo: 61, hi: 80 },
      { id: "sclerosi-4", testo: "EDSS 5,5; oppure EDSS da 4 a 5 con dolore neuropatico cronico, fatica o altri sintomi documentati", lo: 81, hi: 95 },
      { id: "sclerosi-5", testo: "EDSS 6 o più; oppure EDSS 5,5 con dolore neuropatico cronico, fatica o altri sintomi documentati", lo: 100, hi: 100 },
    ],
    sostegno:
      "Il sostegno intensivo (quello che prima si chiamava gravità della 104) c'è se il punteggio EDSS è 5 o più, oppure se il punteggio WHODAS 2.0 a 36 domande è 40 o più. Il sostegno è lieve o medio se l'EDSS è sotto 5 e il WHODAS è sotto 40." +
      NOTA_WHODAS,
    fonti: [F.dm94, F.dl19art7, F.inpsNewsTerzaFase],
  },
];

export type IdInfo = "domanda-roma" | "domanda-fuori" | "over70" | "legge104" | "esclusi";

export const INFO: Record<IdInfo, Scheda & { paragrafi: string[] }> = {
  "domanda-roma": {
    titolo: "Come fai la domanda a Roma e provincia",
    testo:
      "Dal 1 marzo 2026, a Roma e provincia, il certificato medico è la domanda: non serve la domanda amministrativa. Per ricevere i pagamenti l'INPS chiede poi i dati socio-economici, che puoi mandare anche tramite patronato. L'INPS fa una sola visita, la valutazione di base, per l'invalidità e per la legge 104.",
    paragrafi: [
      "Se vivi o hai il domicilio a Roma o in provincia, vai da un medico certificatore. Il medico manda il certificato all'INPS e da quel momento la pratica è avviata: non serve più la domanda amministrativa.",
      "La visita è una sola, davanti a una commissione dell'INPS (Unità di Valutazione di Base). Valuta insieme l'invalidità civile, la cecità, la sordità e le altre condizioni previste, e dice anche quanto sostegno ti serve (la legge 104).",
      "L'INPS deve chiudere la pratica in 90 giorni dal certificato: 15 giorni se hai un tumore, 30 se la persona è un minore.",
      "Il certificato finale non ha scadenza, tranne quando indica una revisione.",
      "Se hai 70 anni o più, guarda la scheda per chi ha 70 anni o più: per alcuni la procedura è ancora quella di prima.",
    ],
    fonti: [F.msg637, F.msg4465, F.inpsNewsTerzaFase, F.d62art5, F.d62art6, F.d62art8, F.l104art3],
  },
  "domanda-fuori": {
    titolo: "Se vivi fuori dalle province della riforma",
    testo:
      "Fuori dalle province in cui la riforma è già partita, fino al 31 dicembre 2026 vale la procedura di prima: certificato medico e domanda all'INPS. Dal 1 gennaio 2027 la riforma parte in tutta Italia.",
    paragrafi: [
      "Fino al 31 dicembre 2026, se non sei in una provincia della riforma, il medico manda il certificato introduttivo e tu devi presentare anche la domanda amministrativa all'INPS, entro 90 giorni dal certificato.",
      "Se hai già un certificato fatto con il vecchio sistema, la domanda va inviata entro il 31 dicembre 2026, anche se i 90 giorni finiscono dopo: altrimenti il certificato non vale più e ne serve uno nuovo.",
      "Dal 1 gennaio 2027 l'accertamento passa all'INPS in tutta Italia, con la valutazione di base: il certificato del medico diventerà l'unica richiesta, come già oggi a Roma.",
    ],
    fonti: [F.msg4115, F.inpsAccertamento, F.inpsAccInv, F.msg637, F.msg1750, F.msg1750pdf],
  },
  over70: {
    titolo: "Se hai 70 anni o più",
    testo:
      "A Roma e provincia, chi ha 70 anni o più, una malattia cronica e una perdita progressiva di autonomia segue ancora la procedura di prima: certificato medico e domanda all'INPS entro 90 giorni (messaggio INPS 1750 del 27/5/2026).",
    paragrafi: [
      "Dal 1 giugno 2026, quando il medico inserisce il tuo codice fiscale, il sistema vede che hai 70 anni o più. Il medico deve dire se hai almeno una malattia cronica e se hai condizioni di salute che riducono piano piano le funzioni del corpo e rischiano di farti perdere l'autonomia nelle attività di ogni giorno.",
      "Se la risposta è sì a tutte e due, si usa il certificato di prima e devi presentare anche la domanda amministrativa all'INPS, entro 90 giorni dal certificato. La puoi fare tu con SPID, CIE o CNS, oppure con un patronato o un'associazione di categoria (ANMIC, ENS, UIC, ANFFAS). Poi l'accertamento segue le regole di prima: invalidità civile, cecità, sordità e legge 104.",
      "Se la risposta è no a una delle due o a tutte e due, vale la procedura nuova: il certificato è l'unica richiesta.",
      "Fuori dalle province della riforma si segue la procedura di prima per tutti, a qualsiasi età.",
      "Il motivo: la riforma per gli anziani è stata rinviata. Il decreto Milleproroghe (D.L. 31/12/2026 n. 244, art. 4, comma 4) ha portato la sperimentazione a 24 mesi, ha spostato dal 1 gennaio 2028 al 1 gennaio 2029 una delle date dell'art. 27 del D.Lgs. 29/2024 e dice che dal 1 gennaio 2027, fino alla fine della sperimentazione, in tutta Italia per le visite medico-legali degli anziani non autosufficienti restano le regole di prima (legge 295/1990).",
    ],
    fonti: [F.msg1750, F.msg1750pdf, F.inpsAccertamento, F.milleproroghe2027],
  },
  legge104: {
    titolo: "La legge 104 non dà una percentuale",
    testo:
      "La legge 104 non ha percentuali: dice se sei una persona con disabilità e quanto sostegno ti serve. Con la gravità ci sono permessi sul lavoro per te e per chi ti assiste, e il congedo straordinario per i familiari. Dove la riforma è già attiva (Roma dal 1° marzo 2026) e in tutta Italia dal 1° gennaio 2027 si chiama sostegno intensivo; altrove, fino ad allora, il verbale dice ancora «connotazione di gravità» (art. 3, comma 3).",
    paragrafi: [
      "Invalidità civile e legge 104 sono due accertamenti diversi. L'invalidità civile ha una percentuale. La legge 104 no: guarda quanto sostegno ti serve.",
      "C'è la gravità quando la tua condizione ha ridotto l'autonomia in modo da rendere necessario un intervento assistenziale permanente, continuativo e globale, nella vita di ogni giorno o nelle relazioni. Con la riforma questo livello si chiama sostegno intensivo (elevato o molto elevato). Nelle norme, 'situazione di gravità' diventa 'necessità di sostegno elevato o molto elevato'.",
      "Con la gravità un lavoratore dipendente ha tre giorni di permesso retribuito al mese per assistere la persona, se non è ricoverata a tempo pieno. Il permesso è anche del lavoratore con disabilità maggiorenne. Le regole su chi può chiederlo (coniuge, convivente, parenti e affini) sono nell'articolo 33 della legge.",
      "Con la gravità c'è anche il congedo straordinario retribuito per chi ti assiste: fino a due anni in tutta la vita lavorativa di quel familiare, ed è il totale anche se assiste più di una persona.",
      "Senza la gravità non hai questi permessi e questo congedo. Quanto sostegno ti serve lo scrive il certificato della valutazione di base.",
    ],
    fonti: [F.l104art3, F.d62art4, F.l104art33, F.d151art42, F.inpsCongedi],
  },
  esclusi: {
    titolo: "Quando non c'è invalidità civile",
    testo:
      "Non sei invalido civile se la riduzione è sotto un terzo, se non è permanente, se nasce da guerra, lavoro o servizio, o se hai solo condizioni valutate fino al 10%.",
    paragrafi: [
      "Sotto un terzo: per la legge serve una riduzione permanente della capacità di lavoro di almeno un terzo. Per i minori si guardano invece le difficoltà persistenti a fare le cose della propria età; lo stesso vale per chi ha più di 65 anni, ma solo per l'indennità di accompagnamento e per l'assistenza socio-sanitaria.",
      "Non permanente: la riduzione deve essere permanente. Una condizione che passa non basta.",
      "Guerra, lavoro, servizio: gli invalidi per queste cause sono esclusi dall'invalidità civile, perché per loro ci sono altre regole.",
      "Fino al 10%: le condizioni valutate tra lo 0 e il 10% non si contano nel totale, a meno che siano \"concorrenti\", cioè riguardino lo stesso organo o apparato, tra loro o con condizioni di fasce più alte.",
    ],
    fonti: [F.l118art2, F.d509art5],
  },
};

function senzaDoppioni(fonti: Fonte[]): Fonte[] {
  const viste = new Set<string>();
  const out: Fonte[] = [];
  for (const f of fonti) {
    if (viste.has(f.url)) continue;
    viste.add(f.url);
    out.push(f);
  }
  return out;
}

export const FONTI_STATI: Fonte[] = senzaDoppioni([
  ...Object.values(STATI).flatMap((s) => s.fonti),
  ...ETA_MINORI.flatMap((s) => s.fonti),
  ...ETA_OLTRE67.flatMap((s) => s.fonti),
  ...DM94.flatMap((m) => m.fonti),
  ...Object.values(INFO).flatMap((s) => s.fonti),
]);

/** Errori nei dati: importo senza fonte, fasce non ordinate o sovrapposte, lo > hi, testo vuoto. Atteso: []. */
export function controllaStati(): string[] {
  const errori: string[] = [];
  const vuoto = (s: string | undefined) => !s || s.trim() === "";

  const controllaFonti = (dove: string, fonti: Fonte[]) => {
    for (const f of fonti) {
      if (vuoto(f.t)) errori.push(`${dove}: fonte senza titolo`);
      if (!/^https:\/\//.test(f.url)) errori.push(`${dove}: fonte senza indirizzo https (${f.t})`);
    }
  };
  const controllaScheda = (dove: string, s: Scheda) => {
    if (vuoto(s.titolo)) errori.push(`${dove}: titolo vuoto`);
    if (vuoto(s.testo)) errori.push(`${dove}: testo vuoto`);
    if (/€/.test(s.testo) && s.fonti.length === 0) errori.push(`${dove}: importo senza fonte`);
    controllaFonti(dove, s.fonti);
  };

  (Object.keys(STATI) as IdStato[]).forEach((id) => controllaScheda(`STATI.${id}`, STATI[id]));
  ETA_MINORI.forEach((s, i) => controllaScheda(`ETA_MINORI[${i}]`, s));
  ETA_OLTRE67.forEach((s, i) => controllaScheda(`ETA_OLTRE67[${i}]`, s));

  const idVisti = new Set<string>();
  for (const m of DM94) {
    const dove = `DM94.${m.id}`;
    if (idVisti.has(m.id)) errori.push(`${dove}: id doppio`);
    idVisti.add(m.id);
    if (vuoto(m.nome)) errori.push(`${dove}: nome vuoto`);
    if (vuoto(m.domanda)) errori.push(`${dove}: domanda vuota`);
    if (vuoto(m.sostegno)) errori.push(`${dove}: sostegno vuoto`);
    if (m.fonti.length === 0) errori.push(`${dove}: nessuna fonte`);
    controllaFonti(dove, m.fonti);
    if (m.fasce.length === 0) errori.push(`${dove}: nessuna fascia`);
    const fasceViste = new Set<string>();
    m.fasce.forEach((f, i) => {
      const f2 = `${dove}.${f.id}`;
      if (fasceViste.has(f.id)) errori.push(`${f2}: id doppio`);
      fasceViste.add(f.id);
      if (vuoto(f.testo)) errori.push(`${f2}: testo vuoto`);
      if (f.lo > f.hi) errori.push(`${f2}: lo maggiore di hi`);
      if (f.lo < 0 || f.hi > 100) errori.push(`${f2}: percentuale fuori da 0-100`);
      if (i > 0 && f.lo <= m.fasce[i - 1].hi) errori.push(`${f2}: fascia non ordinata o sovrapposta alla precedente`);
    });
  }

  (Object.keys(INFO) as IdInfo[]).forEach((id) => {
    const s = INFO[id];
    controllaScheda(`INFO.${id}`, s);
    if (s.paragrafi.length === 0) errori.push(`INFO.${id}: nessun paragrafo`);
    s.paragrafi.forEach((p, i) => {
      if (vuoto(p)) errori.push(`INFO.${id}: paragrafo ${i} vuoto`);
      if (/€/.test(p) && s.fonti.length === 0) errori.push(`INFO.${id}: importo senza fonte`);
    });
  });

  const urlFonti = new Set(FONTI_STATI.map((f) => f.url));
  if (urlFonti.size !== FONTI_STATI.length) errori.push("FONTI_STATI: doppioni");
  const tutte: Fonte[] = [
    ...Object.values(STATI).flatMap((s) => s.fonti),
    ...ETA_MINORI.flatMap((s) => s.fonti),
    ...ETA_OLTRE67.flatMap((s) => s.fonti),
    ...DM94.flatMap((m) => m.fonti),
    ...Object.values(INFO).flatMap((s) => s.fonti),
  ];
  for (const f of tutte) if (!urlFonti.has(f.url)) errori.push(`FONTI_STATI: manca ${f.url}`);

  return errori;
}
