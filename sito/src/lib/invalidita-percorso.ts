/**
 * Logica del percorso a passi di /calcolo-percentuale-invalidita (Per chi è, Malattie, Gravità, Risultato), senza interfaccia.
 * Le percentuali vengono solo da stima() (tabella del DM 5/2/1992); l'AI della chat propone codici, non calcola.
 * Cecità, sordità, schede per età e DM 94/2025: src/data/invalidita-stati.ts (fonti lì). Il DM 94 vale per adulti a Roma e
 * solo per le malattie che DM94 contiene: fuori da lì (o per i minori e gli over 67) quelle malattie non hanno percentuale.
 * Stati di cecità: cieco parziale se l'occhio migliore vede 1/20 o meno, o se la cecità di un occhio ha l'altro sotto 1/20 (5008);
 * cieco assoluto se si vede solo la luce o con la cecità binoculare (5004). L'assoluto vince.
 * Chi è cieco civile non ha una percentuale di invalidità (L. 118/1971 art. 2 esclude i ciechi "per i quali provvedono altre leggi"):
 * la voce che produce la cecità (vista, 5008, 5004) resta fuori da stima() e va tra quelle senza percentuale; le altre malattie contano.
 * All'import controlla i dati (controllaPercorso): se qualcosa non torna, la build si ferma.
 */
import { stima, VOCI, VISUS_TABELLA, VISUS_ETICHETTE, GRUPPI, percentuale, type Scelta } from "~/lib/invalidita";
import { AREE, CONDIZIONI, condizioneDi, condizioniDi, vociSingoleDi, nomeSemplice, spiegazioneDi, portarePer, cercaGuidata, senzaVoceTrovate, areaDiGruppo, SENZA_VOCE } from "~/lib/invalidita-guida";
import { BENEFICI } from "~/lib/invalidita-benefici";
import { CHAT_MAX_CARATTERI, type RispostaChat, type MessaggioChat } from "~/lib/invalidita-chat";
import { STATI, ETA_MINORI, ETA_OLTRE67, DM94, INFO, controllaStati, type Scheda, type SchedaStato, type IdDm94 } from "~/data/invalidita-stati";

export type Eta = "minore" | "adulto" | "oltre67";
export interface Profilo { eta: Eta; roma: boolean }
/** "c:<idCondizione>" | "v:<codice>" | "s:<id di SENZA_VOCE>" | "udito" | "vista" | "dm94:<IdDm94>" */
export type Chiave = string;
export interface Proposta { chiave: Chiave; nome: string; fascia: string; nota: string; pre?: string }
export interface Opz { id: string; testo: string; fascia: string; nota?: string }
export interface Domanda { id: string; chiave: Chiave; malattia: string; testo: string; opzioni: Opz[]; tipo: "scelta" | "visus"; avviso?: string; semplice: string; commissione: string }
export type StatoSoglia = "raggiunta" | "forse" | "manca" | "superata";
export interface Gradino { n: number; titoli: string[]; testi: string[]; stato: StatoSoglia; mancano: number }
export interface Riga { nome: string; valore: string; da: number; largo: number; spiega: string }
export interface Risultato {
  /** null = nessuna voce con percentuale */
  min: number | null; max: number | null;
  scala: Gradino[]; righe: Riga[]; stati: SchedaStato[]; etaSchede: Scheda[]; dm94: { nome: string; lo: number; hi: number }[];
  portare: string[]; info: (Scheda & { paragrafi: string[] })[]; sogliaPiuAlta: Gradino | null;
  /** Apparati con più di una voce contata: la commissione le valuta insieme, il conto è un'approssimazione. */
  concorso: string[];
  /** Per la legge la persona è cieca civile (parziale o assoluta): la cecità non entra nella percentuale. */
  cecita: boolean;
}

export const PAROLE_UDITO = /\b(sord\w*|udito|orecch\w*|apparecchi\w* acustic\w*|sento poco|sente poco)\b/i;
const PAROLE_DM94: Partial<Record<IdDm94, RegExp>> = { autismo: /\bautis\w*/i, sclerosi: /sclerosi multipla/i };
const GRUPPO_DM94: Record<IdDm94, string> = { diabete2: "Apparato endocrino", autismo: "Apparato psichico", sclerosi: "Sistema nervoso centrale" };
const MOTIVO_CECITA = "Con questa vista per la legge sei cieco civile: la cecità si valuta a parte, con le sue prestazioni (guarda la scheda qui sotto), non con la percentuale di invalidità.";
/** Motivo delle malattie di SENZA_VOCE (ADHD, DSA…): nel conto stanno tra le voci senza percentuale. */
export const MOTIVO_SENZA_VOCE = "senza voce nella tabella: la commissione la valuta per analogia";
const NESSUNA_VOCE_DM94 = "Nessuna voce propria nella tabella del 1992: la commissione valuta per analogia. Il calcolo qui non può stimarla.";

const voce = (codice: string) => VOCI.find((v) => v.c === codice);
const dm94Di = (id: string) => DM94.find((m) => m.id === id);
const dm94Attivo = (p: Profilo, id: IdDm94) => p.eta === "adulto" && p.roma && !!dm94Di(id);
const unici = <T,>(a: T[]) => [...new Set(a)];
const pct = (lo: number, hi: number) => (lo === hi ? `${lo}%` : `da ${lo}% a ${hi}%`);
const senzaVoceDi = (id: string) => SENZA_VOCE.find((x) => x.id === id);
const sordita = () => CONDIZIONI.find((c) => c.id === "sordita")!;

/** Nuovo elenco con la chiave in più (senza doppioni) o in meno. */
export const aggiungi = (scelte: Chiave[], chiave: Chiave): Chiave[] => (scelte.includes(chiave) ? [...scelte] : [...scelte, chiave]);
export const togli = (scelte: Chiave[], chiave: Chiave): Chiave[] => scelte.filter((c) => c !== chiave);

/** Codice della tabella → chiave del percorso (null se non esiste o è una voce speciale senza gestione). */
function chiaveDiCodice(codice: string): Chiave | null {
  if (codice === "5031") return "vista";
  const c = condizioneDi(codice);
  if (c) return c.id === "sordita" ? "udito" : `c:${c.id}`;
  const v = voce(codice);
  return v && !v.speciale ? `v:${codice}` : null;
}

/**
 * Link diretto a una malattia: `?malattia=<id di una condizione di CONDIZIONI>` e `?voce=<codice della tabella DM 1992>`
 * (più valori separati da virgola, anche ripetendo il parametro). Chiavi come con "Sì, ce l'ho", senza doppioni; valori non validi ignorati; al massimo 12.
 */
export function chiaviDaRicerca(ricerca: string): Chiave[] {
  const p = new URLSearchParams(ricerca);
  const valori = (n: string) => p.getAll(n).flatMap((x) => x.split(",")).map((x) => x.trim()).filter((x) => x && x.length <= 40);
  let out: Chiave[] = [];
  for (const id of valori("malattia")) if (CONDIZIONI.some((c) => c.id === id)) out = aggiungi(out, id === "sordita" ? "udito" : `c:${id}`);
  for (const codice of valori("voce")) { const k = chiaveDiCodice(codice); if (k) out = aggiungi(out, k); }
  return out.slice(0, 12);
}

function intervallo(chiave: Chiave): [number, number] | null {
  if (chiave.startsWith("c:")) {
    const vs = (CONDIZIONI.find((c) => c.id === chiave.slice(2))?.opzioni ?? []).flatMap((o) => (o.codice ? [voce(o.codice)!] : []));
    return vs.length ? [Math.min(...vs.map((v) => v.lo)), Math.max(...vs.map((v) => v.hi))] : null;
  }
  if (chiave.startsWith("v:")) { const v = voce(chiave.slice(2)); return v ? [v.lo, v.hi] : null; }
  return null;
}

function areaDi(chiave: Chiave): string | null {
  if (chiave === "udito" || chiave === "vista") return chiave;
  if (chiave.startsWith("c:")) return CONDIZIONI.find((c) => c.id === chiave.slice(2))?.area ?? null;
  if (chiave.startsWith("v:")) { const v = voce(chiave.slice(2)); return v ? areaDiGruppo(v.g).id : null; }
  return null;
}

export function propostaDi(chiave: Chiave): Proposta {
  if (chiave === "udito") return { chiave, nome: sordita().nome, fascia: "con l'audiometria", nota: "" };
  if (chiave === "vista") return { chiave, nome: "Calo della vista", fascia: "con i decimi dei due occhi", nota: "" };
  if (chiave.startsWith("s:")) {
    const sv = senzaVoceDi(chiave.slice(2));
    if (!sv) throw new Error(`Chiave sconosciuta: ${chiave}`);
    return { chiave, nome: sv.nome, fascia: "", nota: "" };
  }
  if (chiave.startsWith("dm94:")) {
    const m = dm94Di(chiave.slice(5));
    if (!m) throw new Error(`Chiave sconosciuta: ${chiave}`);
    return { chiave, nome: m.nome, fascia: "secondo i criteri del DM 94", nota: "Per gli adulti a Roma la valutazione usa i criteri del DM 94/2025." };
  }
  let nome: string;
  if (chiave.startsWith("c:")) {
    const c = CONDIZIONI.find((x) => x.id === chiave.slice(2));
    if (!c) throw new Error(`Chiave sconosciuta: ${chiave}`);
    nome = c.nome;
  } else if (chiave.startsWith("v:") && voce(chiave.slice(2))) nome = nomeSemplice(chiave.slice(2));
  else throw new Error(`Chiave sconosciuta: ${chiave}`);
  const r = intervallo(chiave);
  const fascia = !r ? "secondo la gravità" : r[0] === r[1] ? `${r[0]}%` : r[1] - r[0] <= 20 ? `dal ${r[0]} al ${r[1]}%` : "secondo la gravità";
  return { chiave, nome, fascia, nota: "" };
}

/** Proposta come la vede chi ha questo profilo: l'etichetta "criteri del DM 94" c'è solo dove il DM 94 vale (adulto a Roma). */
export function perProfilo(p: Proposta, profilo: Profilo): Proposta {
  if (!p.chiave.startsWith("dm94:") || dm94Attivo(profilo, p.chiave.slice(5) as IdDm94)) return p;
  return { ...p, fascia: "", nota: "" };
}

const dm94DaTesto = (testo: string): Chiave[] =>
  (Object.entries(PAROLE_DM94) as [IdDm94, RegExp][]).filter(([id, re]) => dm94Di(id) && re.test(testo)).map(([id]) => `dm94:${id}`);

export function proposteDaChat(r: RispostaChat, testoPersona: string): Proposta[] {
  const chiavi: Chiave[] = [];
  const pre = new Map<Chiave, string>();
  for (const x of r.voci) {
    const k = chiaveDiCodice(x.codice);
    if (!k) continue;
    if (k.startsWith("c:") && !pre.has(k)) pre.set(k, x.codice);
    if (!chiavi.includes(k)) chiavi.push(k);
  }
  if (PAROLE_UDITO.test(testoPersona) && !chiavi.includes("udito")) chiavi.push("udito");
  for (const k of dm94DaTesto(testoPersona)) if (!chiavi.includes(k)) chiavi.push(k);
  const proposte = chiavi.map((k) => ({ ...propostaDi(k), pre: pre.get(k) }));
  const variabile = (p: Proposta) => !/^\d+%$/.test(p.fascia);
  return proposte.map((p) => {
    const a = areaDi(p.chiave);
    const stessa = a && variabile(p) && proposte.some((q) => q !== p && variabile(q) && areaDi(q.chiave) === a);
    return stessa ? { ...p, nota: "Stessa parte del corpo di un'altra voce: di solito ne basta una, la commissione valuta insieme." } : p;
  });
}

const daChiavi = (chiavi: Chiave[]) => unici(chiavi).map((k) => propostaDi(k));

export function proposteDaArea(idArea: string): Proposta[] {
  const a = AREE.find((x) => x.id === idArea);
  if (!a) return [];
  const chiavi: Chiave[] = [];
  if (idArea === "vista") chiavi.push("vista");
  for (const c of condizioniDi(idArea)) chiavi.push(c.id === "sordita" ? "udito" : `c:${c.id}`);
  for (const v of vociSingoleDi(idArea)) chiavi.push(`v:${v.c}`);
  for (const s of a.senzaVoce ?? []) chiavi.push(...dm94DaTesto(s));
  return daChiavi(chiavi);
}

export function proposteDaRicerca(q: string): Proposta[] {
  const chiavi: Chiave[] = [];
  for (const v of cercaGuidata(q)) { const k = chiaveDiCodice(v.c); if (k) chiavi.push(k); }
  for (const s of senzaVoceTrovate(q)) chiavi.push(...dm94DaTesto(s.testo));
  return daChiavi(chiavi);
}

const fasceOpz = (id: IdDm94): Opz[] => dm94Di(id)!.fasce.map((f) => ({ id: f.id, testo: f.testo, fascia: pct(f.lo, f.hi) }));

function domandaDm94(id: IdDm94): Domanda {
  const m = dm94Di(id)!;
  return {
    id: `dm94:${id}`, chiave: `dm94:${id}`, malattia: m.nome, testo: m.domanda, opzioni: fasceOpz(id), tipo: "scelta",
    avviso: "Per gli adulti a Roma la percentuale segue i criteri del DM 94/2025, non la tabella del 1992.",
    semplice: "Dal 1 marzo 2026 a Roma e provincia questa malattia si valuta con tabelle nuove.", commissione: m.sostegno,
  };
}

function domandeUdito(): Domanda[] {
  const sp = spiegazioneDi("4004");
  const base = { chiave: "udito", malattia: sordita().nome, tipo: "scelta" as const, semplice: sp.semplice, commissione: sp.commissione };
  const o = (id: string, testo: string): Opz => ({ id, testo, fascia: "" });
  return [
    { ...base, id: "udito-quando", testo: "Quando è comparsa la sordità?", opzioni: [o("prima", "Dalla nascita o prima dei 12 anni"), o("dopo", "Dopo i 12 anni"), o("nonso", "Non so")] },
    { ...base, id: "udito-db", testo: "Quanto senti meno nell'orecchio che senti meglio? È la media dei decibel (dB) a 500, 1000 e 2000 Hz dell'audiometria.", opzioni: [o("meno60", "Meno di 60 dB"), o("60", "Da 60 a 74 dB"), o("75", "75 dB o più"), o("nonso", "Non so")] },
  ];
}

function domandeVista(): Domanda[] {
  const sp = spiegazioneDi("5031");
  const base = { chiave: "vista", malattia: "Calo della vista", semplice: sp.semplice, commissione: sp.commissione };
  const opz: Opz[] = VISUS_ETICHETTE.map((t, i) => ({ id: String(i), testo: t, fascia: "" }));
  return [
    { ...base, id: "vista", tipo: "visus", testo: "Quanto vede ogni occhio, con gli occhiali o le lenti? Scegli i decimi per l'occhio destro e per il sinistro.", opzioni: opz },
    { ...base, id: "vista-luce", tipo: "scelta", testo: "Con l'occhio che vede meglio, distingui solo la luce e l'ombra, o il movimento della mano, o niente?", opzioni: [{ id: "si", testo: "Sì, solo luce o ombra, o niente", fascia: "" }, { id: "no", testo: "No, vedo di più", fascia: "" }] },
  ];
}

function domandeCondizione(id: string, p: Profilo, risposte: Record<string, string>): Domanda[] {
  const c = CONDIZIONI.find((x) => x.id === id);
  if (!c) return [];
  if (id === "diabete" && dm94Attivo(p, "diabete2")) {
    const t = risposte["diabete-tipo"];
    const tipo: Domanda = {
      id: "diabete-tipo", chiave: "c:diabete", malattia: c.nome, tipo: "scelta", testo: "Che tipo di diabete hai?",
      opzioni: [{ id: "tipo2", testo: "Tipo 2", fascia: "" }, { id: "altro", testo: "Tipo 1 o un altro tipo", fascia: "" }],
      semplice: "A Roma il diabete di tipo 2 si valuta con i criteri del DM 94/2025, gli altri tipi con la tabella del 1992.", commissione: "",
    };
    if (t === undefined) return [tipo];
    if (t === "tipo2") return [tipo, domandaDm94("diabete2")];
    return [tipo, ...domandeCondizione2(c)];
  }
  return domandeCondizione2(c);
}

function domandeCondizione2(c: (typeof CONDIZIONI)[number]): Domanda[] {
  const sp = c.spieg ?? AREE.find((a) => a.id === c.area)!.spieg;
  const opzioni = c.opzioni.map((o, i): Opz => {
    const v = o.codice ? voce(o.codice) : undefined;
    return { id: o.codice ?? `n${i}`, testo: o.testo, fascia: v ? percentuale(v) : "nessuna voce nella tabella", nota: o.nota };
  });
  return [{ id: `c:${c.id}`, chiave: `c:${c.id}`, malattia: c.nome, testo: c.domanda, opzioni, tipo: "scelta", avviso: c.avviso, semplice: sp.semplice, commissione: sp.commissione }];
}

/** Domande per le malattie scelte, nell'ordine delle scelte. Le risposte di malattie tolte o di un altro profilo non contano. */
export function domandeDi(scelte: Chiave[], p: Profilo, risposte: Record<string, string>): Domanda[] {
  const out: Domanda[] = [];
  for (const k of unici(scelte)) {
    if (k === "udito") out.push(...domandeUdito());
    else if (k === "vista") out.push(...domandeVista());
    else if (k.startsWith("c:")) out.push(...domandeCondizione(k.slice(2), p, risposte));
    else if (k.startsWith("dm94:") && dm94Attivo(p, k.slice(5) as IdDm94)) out.push(domandaDm94(k.slice(5) as IdDm94));
  }
  return out;
}

interface Elemento { nome: string; scelta?: Scelta; motivo?: string; codice?: string }

function elementiDi(scelte: Chiave[], p: Profilo, risposte: Record<string, string>): Elemento[] {
  const out: Elemento[] = [];
  const cecita = new Set(cecitaDi(scelte, risposte).chiavi);
  const senza = (nome: string, motivo: string, codice?: string) => out.push({ nome, motivo, codice });
  const dm94 = (id: IdDm94) => {
    const m = dm94Di(id)!;
    const f = m.fasce.find((x) => x.id === risposte[`dm94:${id}`]);
    if (!f) return senza(m.nome, "Manca la risposta alla domanda.");
    const g = GRUPPI.findIndex((x) => x.startsWith(GRUPPO_DM94[id]));
    out.push({ nome: m.nome, scelta: { voce: { c: `DM94-${id}`, t: m.nome, g, lo: f.lo, hi: f.hi } } });
  };
  for (const k of unici(scelte)) {
    if (cecita.has(k)) {
      senza(propostaDi(k).nome, MOTIVO_CECITA, k === "vista" ? "5031" : k.startsWith("v:") ? k.slice(2) : risposte[k]);
      continue;
    }
    if (k === "udito") senza(sordita().nome, "La tabella che trasforma i decibel in percentuale è solo un'immagine nella Gazzetta Ufficiale: questa stima non la calcola. Portaci l'audiometria.", "4004");
    else if (k === "vista") {
      const dx = Number(risposte["vista-dx"]), sx = Number(risposte["vista-sx"]);
      const ok = (i: number) => Number.isInteger(i) && i >= 0 && i < VISUS_ETICHETTE.length;
      if (!ok(dx) || !ok(sx) || risposte["vista-dx"] === undefined || risposte["vista-sx"] === undefined) senza("Calo della vista", "Mancano i decimi di uno o di tutti e due gli occhi.", "5031");
      else {
        const val = VISUS_TABELLA[dx][sx];
        out.push({ nome: "Calo della vista", codice: "5031", scelta: { voce: { ...voce("5031")!, lo: val, hi: val }, valore: val } });
      }
    } else if (k.startsWith("c:")) {
      const c = CONDIZIONI.find((x) => x.id === k.slice(2));
      if (!c) continue;
      const primo = c.opzioni.find((o) => o.codice)?.codice;
      if (c.id === "diabete" && dm94Attivo(p, "diabete2")) {
        const t = risposte["diabete-tipo"];
        if (t === "tipo2") { dm94("diabete2"); continue; }
        if (t === undefined) { senza(c.nome, "Manca la risposta sul tipo di diabete.", primo); continue; }
      }
      const idx = c.opzioni.findIndex((o, i) => (o.codice ?? `n${i}`) === risposte[k]);
      const o = c.opzioni[idx];
      if (!o) senza(c.nome, "Manca la risposta alla domanda.", primo);
      else if (!o.codice) senza(c.nome, o.nota ?? NESSUNA_VOCE_DM94);
      else out.push({ nome: nomeSemplice(o.codice), codice: o.codice, scelta: { voce: voce(o.codice)! } });
    } else if (k.startsWith("v:")) {
      const v = voce(k.slice(2));
      if (v) out.push({ nome: nomeSemplice(v.c), codice: v.c, scelta: { voce: v } });
    } else if (k.startsWith("s:")) {
      const sv = senzaVoceDi(k.slice(2));
      if (sv) senza(sv.nome, MOTIVO_SENZA_VOCE);
    } else if (k.startsWith("dm94:")) {
      const id = k.slice(5) as IdDm94;
      if (!dm94Di(id)) continue;
      if (dm94Attivo(p, id)) dm94(id);
      else senza(dm94Di(id)!.nome, NESSUNA_VOCE_DM94);
    }
  }
  return out;
}

/** Cecità civile di chi risponde: stato (parziale/assoluto) e chiavi delle voci che l'hanno prodotta (fuori dal conto della percentuale). */
function cecitaDi(scelte: Chiave[], risposte: Record<string, string>): { assoluto: boolean; parziale: boolean; chiavi: Chiave[] } {
  let parziale = false, assoluto = false;
  const chiavi: Chiave[] = [];
  if (scelte.includes("vista")) {
    const dx = Number(risposte["vista-dx"]), sx = Number(risposte["vista-sx"]);
    let c = false;
    if (risposte["vista-dx"] !== undefined && risposte["vista-sx"] !== undefined && Math.min(dx, sx) >= VISUS_ETICHETTE.length - 2) { parziale = true; c = true; }
    if (risposte["vista-luce"] === "si") { assoluto = true; c = true; }
    if (c) chiavi.push("vista");
  }
  if (scelte.includes("c:cecita-mono") && risposte["c:cecita-mono"] === "5008") { parziale = true; chiavi.push("c:cecita-mono"); }
  if (scelte.includes("v:5004")) { assoluto = true; chiavi.push("v:5004"); }
  return { assoluto, parziale, chiavi };
}

function statiDi(scelte: Chiave[], risposte: Record<string, string>, p: Profilo): SchedaStato[] {
  const out: SchedaStato[] = [];
  const c = cecitaDi(scelte, risposte);
  if (c.assoluto) out.push(STATI["cieco-assoluto"]);
  else if (c.parziale) out.push(STATI["cieco-parziale"]);
  if (scelte.includes("udito")) {
    const q = risposte["udito-quando"], db = risposte["udito-db"];
    if (q === "dopo" || (q === "prima" && db === "meno60")) out.push(STATI["non-sordo"]);
    else if (q === "prima" && db === "75") out.push(STATI["sordo"]);
    else if (q === "prima" && db === "60" && p.eta === "minore") out.push(STATI["sordo-comunicazione"]);
    else out.push(STATI["udito-da-misurare"]);
  }
  return out;
}

export function risultato(scelte: Chiave[], p: Profilo, risposte: Record<string, string>): Risultato {
  const el = elementiDi(scelte, p, risposte);
  const conta = el.filter((e) => e.scelta);
  const s = conta.length ? stima(conta.map((e) => e.scelta!)) : null;
  const min = s ? s.min : null, max = s ? s.max : null;

  const scala: Gradino[] = [];
  for (const b of BENEFICI) {
    let g = scala.find((x) => x.n === b.da);
    if (!g) { g = { n: b.da, titoli: [], testi: [], stato: "manca", mancano: 0 }; scala.push(g); }
    g.titoli.push(b.titolo); g.testi.push(b.testo);
  }
  scala.sort((a, b) => a.n - b.n);
  for (const g of scala) {
    const sopra = BENEFICI.filter((b) => b.da === g.n).every((b) => min !== null && min > b.a);
    g.stato = sopra ? "superata" : min !== null && min >= g.n ? "raggiunta" : max !== null && max >= g.n ? "forse" : "manca";
    g.mancano = g.stato === "manca" ? g.n - (max ?? 0) : 0;
  }

  const ordinate = [...conta].sort((a, b) => (b.scelta!.valore ?? b.scelta!.voce.lo) - (a.scelta!.valore ?? a.scelta!.voce.lo));
  const escluse = new Set(s ? s.escluse.map((v) => v.c) : []);
  let prima = 0;
  const righe: Riga[] = ordinate.map((e, i) => {
    const v = e.scelta!.voce, lo = e.scelta!.valore ?? v.lo;
    const tot = stima(ordinate.slice(0, i + 1).map((x) => x.scelta!)).min;
    const esclusa = escluse.has(v.c);
    const largo = esclusa ? 0 : Math.max(0, tot - prima);
    const fonte = v.c.startsWith("DM94-") ? { da: "Il decreto 94/2025 dà", fissa: "Percentuale fissa del decreto 94/2025." } : { da: "La tabella dà", fissa: "Percentuale fissa della tabella." };
    const r: Riga = { nome: e.nome, valore: `${lo}%`, da: prima, largo, spiega: v.lo !== v.hi && e.scelta!.valore === undefined ? `${fonte.da} ${pct(v.lo, v.hi)}: qui si parte dal minimo.` : fonte.fissa };
    if (esclusa) r.spiega = "Fino al 10% e da sola nel suo apparato: non si conta.";
    else prima = Math.max(prima, tot);
    return r;
  });
  for (const e of el) if (!e.scelta) righe.push({ nome: e.nome, valore: "nessuna percentuale", da: 0, largo: 0, spiega: e.motivo ?? "" });

  const codici = unici(el.map((e) => e.codice).filter((c): c is string => !!c));
  const dm94r = conta.filter((e) => e.scelta!.voce.c.startsWith("DM94-")).map((e) => ({ nome: e.nome, lo: e.scelta!.voce.lo, hi: e.scelta!.voce.hi }));
  const info = [p.roma ? INFO["domanda-roma"] : INFO["domanda-fuori"]];
  if (p.roma && p.eta === "oltre67") info.push(INFO.over70);
  info.push(INFO.legge104, INFO.esclusi);
  const raggiunte = scala.filter((g) => g.stato === "raggiunta");

  return {
    min, max, scala, righe, stati: statiDi(scelte, risposte, p),
    etaSchede: p.eta === "minore" ? ETA_MINORI : p.eta === "oltre67" ? ETA_OLTRE67 : [],
    dm94: dm94r, portare: portarePer(codici), info, sogliaPiuAlta: raggiunte.length ? raggiunte[raggiunte.length - 1] : null,
    concorso: s ? s.concorso : [], cecita: cecitaDi(scelte, risposte).chiavi.length > 0,
  };
}

/** Testo da mandare su WhatsApp: malattie scelte, stima (solo adulti: per minori e over 67 non c'è una percentuale) e stati. */
export function testoWhatsApp(scelte: Chiave[], p: Profilo, r: Risultato): string {
  const righe = ["Ciao, ho fatto la stima dell'invalidità civile sul sito praticheflaiano.it e vorrei un appuntamento.", ""];
  righe.push(`Per: ${p.eta === "minore" ? "un minore" : p.eta === "oltre67" ? "una persona sopra i 67 anni" : "un adulto"}${p.roma ? ", a Roma o provincia" : ", fuori Roma"}`);
  righe.push("Malattie:", ...scelte.map((k) => `- ${propostaDi(k).nome}${k.startsWith("s:") ? " (senza voce nella tabella)" : ""}`));
  if (p.eta === "adulto") righe.push(r.min === null || r.max === null ? "Stima: nessuna percentuale calcolabile con la tabella." : `Stima: ${r.min === r.max ? `${r.min}%` : `da ${r.min}% a ${r.max}%`} (stima, decide la commissione).`);
  if (r.stati.length) righe.push("Situazioni: " + r.stati.map((s) => s.breve).join(", "));
  return righe.join("\n");
}

/** Testo WhatsApp del riquadro "senza voce" (nome della malattia, o null se la chat non l'ha riconosciuta). */
export function testoWhatsAppSenzaVoce(nome: string | null, p: Profilo): string {
  return [
    "Ciao, ho provato il calcolo dell'invalidità civile sul sito praticheflaiano.it e vorrei un appuntamento.", "",
    `Per: ${p.eta === "minore" ? "un minore" : p.eta === "oltre67" ? "una persona sopra i 67 anni" : "un adulto"}${p.roma ? ", a Roma o provincia" : ", fuori Roma"}`,
    nome ? `Malattia senza voce nella tabella: ${nome}` : "Ho una malattia che non ha una voce nella tabella.",
  ].join("\n");
}

/** Storia più il nuovo messaggio della persona, tagliato al massimo di caratteri della funzione. */
export const messaggiPerChat = (storia: MessaggioChat[], nuovo: string): MessaggioChat[] => [...storia, { ruolo: "utente", testo: nuovo.slice(0, CHAT_MAX_CARATTERI) }];

/** Errori di coerenza del percorso (vuoto se tutto va bene). */
export function controllaPercorso(): string[] {
  const err: string[] = [];
  for (const a of AREE) if (!proposteDaArea(a.id).length) err.push(`area ${a.id} senza proposte`);
  for (const c of CONDIZIONI) for (const o of c.opzioni) if (o.codice && chiaveDiCodice(o.codice) !== (c.id === "sordita" ? "udito" : `c:${c.id}`)) err.push(`condizione ${c.id}: codice ${o.codice} non torna alla sua chiave`);
  for (const m of DM94) if (!GRUPPI.some((g) => g.startsWith(GRUPPO_DM94[m.id]))) err.push(`DM94 ${m.id}: gruppo inesistente`);
  for (const v of VOCI) if (v.c === "5031" && !chiaveDiCodice("5031")) err.push("voce 5031 senza chiave");
  for (const x of SENZA_VOCE) if (propostaDi(`s:${x.id}`).nome !== x.nome) err.push(`senza voce ${x.id}: la proposta non torna`);
  return [...err, ...controllaStati()];
}

const errori = controllaPercorso();
if (errori.length) throw new Error(`Dati del percorso non coerenti:\n- ${errori.join("\n- ")}`);
