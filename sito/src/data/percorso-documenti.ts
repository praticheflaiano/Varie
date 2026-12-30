// Percorso di scelta nel modulo dei documenti online (Antonio, 23/12/2026: pulsanti al posto dei menu a tendina, facile
// anche per chi non è del mestiere). Ogni documento ha le sue domande; le risposte portano alla voce di PREZZI da ordinare
// (sito/api/_documenti/ordini.py). La build si ferma se una voce manca o se le risposte non coprono tutti i casi.
import { DOCUMENTI_ONLINE } from "./documenti-online";

export type Opzione = { valore: string; titolo: string; testo?: string };
export type Domanda = { chiave: string; domanda: string; opzioni: Opzione[] };
export type Percorso = {
  slug: string;
  nome: string;
  /** Una riga: a cosa serve, detta semplice. */
  testo: string;
  domande: Domanda[];
  /** Risposte unite con "|" (nell'ordine di `domande`) -> voce di PREZZI. Senza domande: { "": voce }. */
  voci: Record<string, string>;
  /** Pulsanti veloci sulla scheda in /documenti-online: aprono il modulo con la scelta già fatta. */
  rapidi?: { nome: string; cerca: string }[];
  /** Se il cliente non ha i dati di un immobile: cosa fare al posto. `risposte` = resta qui e cambia risposta. */
  senzaDati?: { testo: string; pulsante: string; risposte?: Record<string, string>; href?: string };
};

const SENZA_FOGLIO = { testo: "Non hai foglio e particella? Li trovi con una visura catastale, che si chiede anche solo con il codice fiscale del proprietario.", pulsante: "Trova i dati con il codice fiscale", href: "/documenti-online/visura-catastale?doc=catasto-visura-soggetto#richiedi" };
const TIPI = [["individuale", "impresa-individuale"], ["persone", "societa-persone"], ["capitali", "societa-capitale"]];

const PERCORSI_SCRITTI: Record<string, Omit<Percorso, "slug" | "nome">> = {
  "visura-catastale": {
    testo: "Rendita, categoria, proprietari e quote di una casa o di un terreno.",
    domande: [{ chiave: "con", domanda: "Cosa hai a portata di mano?", opzioni: [
      { valore: "immobile", titolo: "I dati della casa", testo: "Comune, foglio e particella. Sono nel rogito o in una vecchia visura." },
      { valore: "persona", titolo: "Il codice fiscale del proprietario", testo: "Vedi tutti i suoi immobili in una provincia." },
    ] }],
    voci: { immobile: "catasto-visura-immobile", persona: "catasto-visura-soggetto" },
    rapidi: [{ nome: "Attuale", cerca: "?tipo=ordinaria" }, { nome: "Storica", cerca: "?tipo=storica" }],
    senzaDati: { testo: "Non hai foglio e particella? Va bene anche solo il codice fiscale del proprietario.", pulsante: "Usa il codice fiscale", risposte: { con: "persona" } },
  },
  "ricerca-immobili": {
    testo: "Scopri quali case e terreni risultano a nome di una persona.",
    domande: [{ chiave: "dove", domanda: "Dove vuoi cercare?", opzioni: [
      { valore: "italia", titolo: "In tutta Italia", testo: "Ti dice in quali comuni ha immobili e quanti. Parti da qui se non sai dove cercare." },
      { valore: "provincia", titolo: "In una provincia", testo: "Ti dà l'elenco degli immobili con categoria, rendita e quota." },
    ] }],
    voci: { italia: "catasto-ricerca-nazionale", provincia: "catasto-ricerca-persona" },
    rapidi: [{ nome: "In tutta Italia", cerca: "?doc=catasto-ricerca-nazionale" }, { nome: "In una provincia", cerca: "?doc=catasto-ricerca-persona" }],
  },
  "planimetria-catastale": { testo: "Il disegno delle stanze di un appartamento.", domande: [], voci: { "": "IT-planimetria-catastale" } },
  "estratto-di-mappa": { testo: "La mappa del Catasto con i confini di un terreno.", domande: [], voci: { "": "catasto-estratto-mappa" }, senzaDati: SENZA_FOGLIO },
  "elaborato-planimetrico": { testo: "Come è diviso un palazzo: appartamenti e parti comuni.", domande: [], voci: { "": "catasto-elaborato-planimetrico" }, senzaDati: SENZA_FOGLIO },
  "ispezione-ipotecaria": {
    testo: "Ipoteche, pignoramenti e passaggi di proprietà.",
    domande: [{ chiave: "su", domanda: "Cosa vuoi controllare?", opzioni: [
      { valore: "immobile", titolo: "Una casa o un terreno", testo: "Servono foglio e particella." },
      { valore: "persona", titolo: "Una persona, in una zona", testo: "Servono il codice fiscale e la conservatoria." },
      { valore: "italia", titolo: "Una persona, in tutta Italia", testo: "Ti dice in quali conservatorie risulta qualcosa." },
      { valore: "nota", titolo: "Una nota che ho già trovato", testo: "Il testo completo di un atto, con il suo numero." },
    ] }],
    voci: { immobile: "catasto-ipoteche-immobile", persona: "catasto-ipoteche-soggetto", italia: "catasto-ipoteche-nazionale", nota: "catasto-nota" },
    rapidi: [{ nome: "Su una casa", cerca: "?doc=catasto-ipoteche-immobile" }, { nome: "Su una persona", cerca: "?doc=catasto-ipoteche-soggetto" }],
    senzaDati: SENZA_FOGLIO,
  },
  "visura-pra": { testo: "Proprietario, fermi e ipoteche di un veicolo.", domande: [], voci: { "": "IT-visura-targa-pra" } },
  "visura-bolli-auto": { testo: "I bolli pagati e quelli che non risultano.", domande: [], voci: { "": "IT-visura-bolli" } },
  "veicoli-intestati": { testo: "Tutte le auto e le moto a nome di una persona.", domande: [], voci: { "": "ve-89031e957e9cebc4f6e64948f2353727" } },
  "visura-camerale": {
    testo: "Sede, attività, titolare, soci e stato di un'impresa.",
    domande: [
      { chiave: "impresa", domanda: "Che impresa è?", opzioni: [
        { valore: "individuale", titolo: "Ditta individuale", testo: "Un artigiano, un negozio, una partita IVA iscritta alla Camera di Commercio." },
        { valore: "persone", titolo: "Snc o Sas", testo: "Società di persone." },
        { valore: "capitali", titolo: "Srl, Srls o Spa", testo: "Società di capitali." },
      ] },
      { chiave: "tipo", domanda: "Attuale o storica?", opzioni: [
        { valore: "ordinaria", titolo: "Attuale", testo: "La situazione di oggi." },
        { valore: "storica", titolo: "Storica", testo: "Anche i cambi di sede, soci e amministratori." },
      ] },
    ],
    voci: Object.fromEntries(TIPI.flatMap(([v, id]) => ["ordinaria", "storica"].map((t) => [`${v}|${t}`, `IT-visura-${t}-${id}`]))),
    rapidi: [{ nome: "Attuale", cerca: "?tipo=ordinaria" }, { nome: "Storica", cerca: "?tipo=storica" }],
  },
  "certificato-camerale": { testo: "Il certificato di iscrizione al Registro delle imprese.", domande: [], voci: { "": "IT-certificato-di-iscrizione" } },
  "bilancio-impresa": { testo: "L'ultimo bilancio depositato da una società.", domande: [], voci: { "": "IT-bilancio-ottico" } },
  "visura-protesti": { testo: "Assegni e cambiali non pagati a nome di una persona.", domande: [], voci: { "": "IT-visura-protesti-persona" } },
  "centrale-rischi": { testo: "I debiti segnalati da banche e finanziarie.", domande: [], voci: { "": "ve-526b6c8415936433f5a217d2bf7d2a72" } },
  "pacchetto-eredita": { testo: "Le case e i terreni del defunto: ricerca in tutta Italia più visura catastale.", domande: [], voci: { "": "pacchetto-eredita" } },
  "pacchetto-casa-sicura": { testo: "Prima di comprare: di chi è la casa e se ci sono ipoteche.", domande: [], voci: { "": "pacchetto-casa-sicura" }, senzaDati: SENZA_FOGLIO },
  "pacchetto-impresa": { testo: "Storia, ultimo bilancio e protesti: per controllare una srl o una spa.", domande: [], voci: { "": "pacchetto-impresa" } },
};

export const PERCORSI: Percorso[] = DOCUMENTI_ONLINE.map((d) => {
  const p = PERCORSI_SCRITTI[d.slug];
  if (!p) throw new Error(`percorso-documenti: manca ${d.slug}`);
  const casi = p.domande.reduce<string[]>((a, q) => a.flatMap((x) => q.opzioni.map((o) => (x ? `${x}|` : "") + o.valore)), [""]);
  const buchi = casi.filter((c) => !d.ids.includes(p.voci[c]));
  const persi = d.ids.filter((id) => !Object.values(p.voci).includes(id));
  if (buchi.length || persi.length) throw new Error(`percorso-documenti ${d.slug}: ${[...buchi.map((b) => `caso "${b}" senza voce`), ...persi.map((x) => `${x} non raggiungibile`)].join("; ")}`);
  return { slug: d.slug, nome: d.nome, ...p };
});
export const percorso = (slug: string) => PERCORSI.find((p) => p.slug === slug)!;
