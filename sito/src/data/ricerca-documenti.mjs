// Barra di ricerca dei documenti online (richiesta di Antonio del 23/12/2026): parole con cui le persone chiamano ogni
// documento. Una riga = una voce di PREZZI (sito/api/_documenti/ordini.py), con l'eventuale scelta già fatta nel modulo.
// Prezzi e pagine NON stanno qui: li aggiunge RicercaDocumenti.astro. Prove: scripts/controlli/ricerca-documenti.mjs.
const V = (id, nome, parole, tipo) => ({ id, nome, parole, ...(tipo ? { tipo } : {}) });
const CASA = "casa immobile appartamento catasto catastale rendita";
const DITTA = "camera di commercio registro imprese camerale azienda impresa";

export const VOCI = [
  V("catasto-visura-immobile", "Visura catastale di un immobile", `${CASA} foglio particella subalterno attuale ordinaria intestatari proprietario`, "ordinaria"),
  V("catasto-visura-immobile", "Visura catastale storica di un immobile", `${CASA} foglio particella subalterno passaggi vecchi proprietari storico`, "storica"),
  V("catasto-visura-soggetto", "Visura catastale di una persona", `${CASA} soggetto codice fiscale attuale ordinaria intestatario defunto successione nominativa`, "ordinaria"),
  V("catasto-visura-soggetto", "Visura catastale storica di una persona", `${CASA} soggetto codice fiscale passaggi storico defunto successione nominativa`, "storica"),
  V("catasto-ricerca-nazionale", "Ricerca nazionale immobili", `${CASA} case terreni intestati italia tutta codice fiscale persona defunto successione eredita proprieta`),
  V("catasto-ricerca-persona", "Elenco immobili di una persona in una provincia", `${CASA} case terreni intestati ricerca codice fiscale defunto successione eredita proprieta`),
  V("IT-planimetria-catastale", "Planimetria catastale", `${CASA} pianta piantina disegno stanze mappa`),
  V("catasto-estratto-mappa", "Estratto di mappa catastale", `${CASA} terreno particella confini wegis`),
  V("catasto-elaborato-planimetrico", "Elaborato planimetrico", `${CASA} condominio subalterni parti comuni palazzo`),
  V("catasto-ipoteche-soggetto", "Ispezione ipotecaria per persona", "ipoteca ipoteche conservatoria pignoramento casa immobili visura mutuo codice fiscale trascrizioni"),
  V("catasto-ipoteche-immobile", "Ispezione ipotecaria per immobile", "ipoteca ipoteche conservatoria pignoramento casa visura mutuo foglio particella trascrizioni"),
  V("catasto-ipoteche-nazionale", "Ispezione ipotecaria nazionale", "ipoteca ipoteche conservatoria pignoramento casa visura mutuo italia tutta persona"),
  V("catasto-nota", "Dettaglio di una nota di conservatoria", "ipoteca ipotecaria trascrizione iscrizione atto rogito"),
  V("IT-visura-targa-pra", "Visura PRA per targa", "auto macchina moto veicolo proprietario intestatario fermo amministrativo aci storica"),
  V("ve-89031e957e9cebc4f6e64948f2353727", "Veicoli intestati a una persona (PRA)", "auto macchine moto veicolo visura nominativa codice fiscale defunto successione proprietari"),
  V("IT-visura-bolli", "Visura bolli auto", "bollo macchina moto targa pagati arretrati tassa automobilistica"),
  V("IT-visura-ordinaria-impresa-individuale", "Visura camerale ordinaria: ditta individuale", `${DITTA} partita iva artigiano negozio attuale`),
  V("IT-visura-ordinaria-societa-persone", "Visura camerale ordinaria: snc e sas", `${DITTA} societa di persone attuale`),
  V("IT-visura-ordinaria-societa-capitale", "Visura camerale ordinaria: srl e spa", `${DITTA} societa di capitali srls attuale`),
  V("IT-visura-storica-impresa-individuale", "Visura camerale storica: ditta individuale", `${DITTA} partita iva artigiano negozio modifiche`),
  V("IT-visura-storica-societa-persone", "Visura camerale storica: snc e sas", `${DITTA} societa di persone modifiche`),
  V("IT-visura-storica-societa-capitale", "Visura camerale storica: srl e spa", `${DITTA} societa di capitali srls modifiche`),
  V("IT-certificato-di-iscrizione", "Certificato camerale di iscrizione", `${DITTA} ditta societa srl certificati`),
  V("IT-bilancio-ottico", "Bilancio di un'impresa", `${DITTA} societa srl spa bilanci depositato utile fatturato`),
  V("IT-visura-protesti-persona", "Visura protesti", "protesto protestato assegno assegni cambiale cambiali debiti banca"),
  V("ve-526b6c8415936433f5a217d2bf7d2a72", "Centrale Rischi Banca d'Italia", "centrale dei rischi segnalazione segnalato debiti prestiti finanziaria crif cattivo pagatore"),
  // Pacchetti: RicercaDocumenti.astro li toglie finché sono spenti.
  V("pacchetto-eredita", "Pacchetto Eredità", "pacchetto eredita successione defunto morto erede eredi"),
  V("pacchetto-casa-sicura", "Pacchetto Casa sicura", "pacchetto sicura comprare compro acquisto controllo compromesso proposta"),
  V("pacchetto-impresa", "Pacchetto Impresa", "pacchetto impresa controllo controllare fornitore cliente affidabile societa"),
];

const VUOTE = new Set("a al alla allo ai alle da dal dalla dei del della delle di e ed il la le lo i gli in per con su un una uno mi ti mia mio serve servono vorrei voglio devo come avere richiedere richiesta chiedere online documento documenti d l".split(" "));
export const normale = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Una lettera sbagliata, mancante o in più, o due scambiate. */
function vicine(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
/** 3 = parola uguale, 2 = inizio o stessa radice (visura/visure), 1 = errore di battitura, 0 = no. */
function somiglia(cercata, parole) {
  let meglio = 0;
  for (const p of parole) {
    if (p === cercata) return 3;
    if (p.startsWith(cercata) || (cercata.length >= 5 && p.length >= 5 && p.slice(0, -1) === cercata.slice(0, -1))) meglio = Math.max(meglio, 2);
    else if (cercata.length >= 5 && (vicine(cercata, p) || vicine(cercata, p.slice(0, cercata.length)))) meglio = Math.max(meglio, 1);
  }
  return meglio;
}

// Parole di documenti che non vendiamo o che stanno altrove nel sito: si contano, così si vede cosa chiedono le persone.
const ALTRE = "durc statuto fascicolo soci amministratori residenza nascita matrimonio morte stato famiglia cittadinanza casellario giudiziale carichi pendenti isee cu cud unica certificazione pensione inps contributivo estratto conto patente passaporto identita spid pec contratto affitto locazione registrazione testamento donazione eredi atto rogito compravendita agibilita abitabilita ape energetica cila scia condono multe cartelle debiti fiscale cassetto f24 successione voltura";
const CONTATE = new Set(normale(VOCI.map((v) => `${v.nome} ${v.parole}`).join(" ") + " " + ALTRE).split(" "));
/** Testo cercato, per le statistiche: restano solo parole di documenti. Nomi, codici fiscali, targhe, indirizzi e parole
 *  sconosciute diventano "altro", così nessun dato personale finisce nei conteggi. */
export function perStatistiche(testo) {
  const p = normale(testo).split(" ").filter((x) => x && !VUOTE.has(x)).map((x) => (CONTATE.has(x) ? x : "altro"));
  return p.filter((x, i) => p.indexOf(x) === i).slice(0, 6).join("-");
}

/** Voci che contengono tutte le parole scritte, dalla più vicina. Se nessuna le contiene tutte: quelle che ne contengono
 *  almeno metà ("parziale"). */
export function cerca(testo, voci = VOCI) {
  const cercate = normale(testo).split(" ").filter((p) => p && !VUOTE.has(p));
  if (!cercate.length) return { trovate: [], parziale: false };
  const punti = voci.map((v, ordine) => {
    const nome = normale(v.nome).split(" "), altre = normale(v.parole).split(" ");
    let trovate = 0, somma = 0;
    for (const p of cercate) {
      const n = somiglia(p, nome), a = somiglia(p, altre);
      if (n || a) { trovate++; somma += Math.max(n * 2, a); }
    }
    return { v, ordine, trovate, somma };
  }).filter((x) => x.trovate);
  const tutte = punti.filter((x) => x.trovate === cercate.length);
  const scelte = tutte.length ? tutte : punti.filter((x) => x.trovate * 2 >= cercate.length);
  scelte.sort((a, b) => b.trovate - a.trovate || b.somma - a.somma || a.ordine - b.ordine);
  return { trovate: scelte.map((x) => x.v), parziale: !tutte.length && scelte.length > 0 };
}
