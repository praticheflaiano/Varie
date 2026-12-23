/**
 * Logica del percorso a passi di /calcolo-percentuale-invalidita (Malattie, Domande, Risultato), senza interfaccia.
 * Le percentuali vengono solo da stima(): tabella del DM 5/2/1992 e, per le malattie che non ha, linee guida INPS
 * (src/data/invalidita-inps.ts, voci "I-…"); l'AI della chat riconosce malattie e gravità già dette, non calcola.
 * Artrosi: punteggio funzionale 0-13 delle linee guida INPS (pp. 136-137), tre domande. Udito: tabella INPS p. 94 con i dB dei due orecchi.
 * Sclerosi multipla dove il DM 94 non vale: voci INPS per EDSS (p. 70).
 * Cecità, sordità, schede per età e DM 94/2025: src/data/invalidita-stati.ts (fonti lì). Il DM 94 vale per adulti a Roma e
 * solo per le malattie che DM94 contiene: fuori da lì (o per i minori e gli over 67) l'autismo non ha percentuale.
 * Stati di cecità: cieco parziale se l'occhio migliore vede 1/20 o meno, o se la cecità di un occhio ha l'altro sotto 1/20 (5008);
 * cieco assoluto se si vede solo la luce o con la cecità binoculare (5004). L'assoluto vince.
 * Chi è cieco civile non ha una percentuale di invalidità (L. 118/1971 art. 2 esclude i ciechi "per i quali provvedono altre leggi"):
 * la voce che produce la cecità (vista, 5008, 5004) resta fuori da stima() e va tra quelle senza percentuale; le altre malattie contano.
 * All'import controlla i dati (controllaPercorso): se qualcosa non torna, la build si ferma.
 */
import { stima, VOCI, VISUS_TABELLA, VISUS_ETICHETTE, GRUPPI, percentuale, type Scelta } from "~/lib/invalidita";
import { AREE, CONDIZIONI, condizioneDi, condizioniDi, vociSingoleDi, nomeSemplice, spiegazioneDi, portarePer, cercaGuidata, senzaVoceTrovate, areaDiGruppo, SENZA_VOCE, voceDi, paginaInps, paroleDi, NOTE_INPS } from "~/lib/invalidita-guida";
import { uditoPercentuale } from "~/data/invalidita-inps";
import { BENEFICI } from "~/lib/invalidita-benefici";
import { CHAT_MAX_CARATTERI, type RispostaChat, type MessaggioChat } from "~/lib/invalidita-chat";
import { STATI, ETA_MINORI, ETA_OLTRE67, DM94, INFO, controllaStati, type Scheda, type SchedaStato, type IdDm94 } from "~/data/invalidita-stati";

export type Eta = "minore" | "adulto" | "oltre67";
export interface Profilo { eta: Eta; roma: boolean }
/** "c:<idCondizione>" | "v:<codice>" | "s:<id di SENZA_VOCE>" | "udito" | "vista" | "dm94:<IdDm94>" */
export type Chiave = string;
export interface Proposta { chiave: Chiave; nome: string; fascia: string; nota: string; pre?: string }
export interface Opz { id: string; testo: string; fascia: string; nota?: string }
export interface Domanda { id: string; chiave: Chiave; malattia: string; testo: string; opzioni: Opz[]; tipo: "scelta" | "visus" | "multi" | "udito"; inps?: string; avviso?: string; semplice: string; commissione: string }
export type StatoSoglia = "raggiunta" | "forse" | "manca" | "superata";
export interface Gradino { n: number; titoli: string[]; testi: string[]; stato: StatoSoglia; mancano: number }
/** inps = cosa dicono anche le linee guida INPS; domanda = id della domanda da riaprire con "Cambia". */
export interface Riga { nome: string; valore: string; da: number; largo: number; spiega: string; inps?: string; domanda?: string }
export interface Risultato {
  /** null = nessuna voce con percentuale */
  min: number | null; max: number | null;
  scala: Gradino[]; righe: Riga[]; stati: SchedaStato[]; etaSchede: Scheda[]; dm94: { nome: string; lo: number; hi: number }[];
  portare: string[]; info: (Scheda & { paragrafi: string[] })[]; sogliaPiuAlta: Gradino | null;
  /** Apparati con più di una voce contata: la commissione le valuta insieme, il conto è un'approssimazione. */
  concorso: string[];
  /** Per la legge la persona è cieca civile (parziale o assoluta): la cecità non entra nella percentuale. */
  cecita: boolean;
  /** Per la legge la persona è sorda civile: la sordità non entra nella percentuale. */
  sordita: boolean;
  /** Scheda sull'accompagnamento, se la persona ha detto che le serve aiuto. */
  autonomia: { titolo: string; testo: string } | null;
}

export const PAROLE_UDITO = /\b(sord\w*|udito|orecch\w*|apparecchi\w* acustic\w*|sento poco|sente poco)\b/i;
const PAROLE_DM94: Partial<Record<IdDm94, RegExp>> = { autismo: /\bautis\w*/i, sclerosi: /sclerosi multipla/i };
const GRUPPO_DM94: Record<IdDm94, string> = { diabete2: "Apparato endocrino", autismo: "Apparato psichico", sclerosi: "Sistema nervoso centrale" };
const MOTIVO_CECITA = "Con questa vista per la legge sei cieco civile: la cecità si valuta a parte, con le sue prestazioni (guarda la scheda qui sotto), non con la percentuale di invalidità.";
/** Motivo delle malattie di SENZA_VOCE (ADHD, DSA…): nel conto stanno tra le voci senza percentuale. */
export const MOTIVO_SENZA_VOCE = "senza voce nella tabella: la commissione la valuta per analogia";
const NESSUNA_VOCE_DM94 = "Nessuna voce propria nella tabella del 1992: la commissione valuta per analogia. Il calcolo qui non può stimarla.";

const voce = (codice: string) => voceDi(codice);
const idOpz = (o: { id?: string; codice?: string }, i: number) => o.id ?? o.codice ?? `n${i}`;
/** Voce di un'opzione; con `fino` la fascia va dal minimo della prima voce al massimo della seconda. */
const voceOpz = (o: { codice?: string; fino?: string }) => {
  const a = o.codice ? voce(o.codice) : undefined, b = o.fino ? voce(o.fino) : undefined;
  return a && b ? { ...a, hi: b.hi } : a;
};
const MOTIVO_SORDITA = "Con questa sordità per la legge sei sordo civile: si valuta a parte, con le sue prestazioni (guarda la scheda qui sotto), non con la percentuale di invalidità.";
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

/** Chiavi che la chat può proporre: tutte le malattie del percorso. */
const CHIAVI_CHAT = () => new Set(malattiePubbliche().map((m) => m.id));

/** Risposta nuova della chat (dal 23/12/2026): malattie con la gravità già detta e se la persona ha detto di averle. */
export function daChat(r: RispostaChat, testoPersona: string): { sicure: Proposta[]; forse: Proposta[]; risposte: Record<string, string> } {
  const valide = CHIAVI_CHAT();
  const sicure: Chiave[] = [], forse: Chiave[] = [];
  const risposte: Record<string, string> = {};
  for (const m of r.malattie ?? []) {
    if (!valide.has(m.id) || sicure.includes(m.id) || forse.includes(m.id)) continue;
    (m.certa ? sicure : forse).push(m.id);
    const c = m.id.startsWith("c:") ? CONDIZIONI.find((x) => x.id === m.id.slice(2)) : undefined;
    if (!c || c.id === "artrosi" || !m.opzioni?.length) continue;
    const ok = m.opzioni.filter((x) => c.opzioni.some((o, i) => idOpz(o, i) === x));
    if (c.multi ? ok.length : ok.length === 1) risposte[m.id] = ok.join(",");
  }
  if (PAROLE_UDITO.test(testoPersona) && !sicure.includes("udito") && !forse.includes("udito")) forse.push("udito");
  if (/diabete/i.test(testoPersona)) {
    if (/tipo\s*(2|due|ii)\b/i.test(testoPersona)) risposte["diabete-tipo"] = "tipo2";
    else if (/tipo\s*(1|uno|i)\b/i.test(testoPersona)) risposte["diabete-tipo"] = "altro";
  }
  // Le ipotesi della chat si mostrano solo se non ha riconosciuto niente di sicuro (tranne l'udito): altrimenti fanno confusione.
  const ipotesi = sicure.length ? forse.filter((k) => k === "udito") : forse;
  return { sicure: sicure.map(propostaDi), forse: ipotesi.map(propostaDi), risposte };
}

export function proposteDaChat(r: RispostaChat, testoPersona: string): Proposta[] {
  const chiavi: Chiave[] = [];
  const pre = new Map<Chiave, string>();
  for (const x of r.voci) {
    const k = chiaveDiCodice(x.codice);
    if (!k) continue;
    // Gravità già scelta solo se la chat ha proposto un livello solo: con più livelli la domanda resta aperta.
    if (k.startsWith("c:")) pre.set(k, pre.has(k) ? "" : x.codice);
    if (!chiavi.includes(k)) chiavi.push(k);
  }
  if (PAROLE_UDITO.test(testoPersona) && !chiavi.includes("udito")) chiavi.push("udito");
  for (const k of dm94DaTesto(testoPersona)) if (!chiavi.includes(k)) chiavi.push(k);
  const proposte = chiavi.map((k) => ({ ...propostaDi(k), pre: pre.get(k) || undefined }));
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

/** Somma dei dB a 500, 1000 e 2000 Hz di un orecchio (null se manca un valore). */
function sommaDb(risposte: Record<string, string>, lato: "dx" | "sx"): number | null {
  const v = ["500", "1000", "2000"].map((f) => risposte[`udito-${lato}-${f}`]);
  if (v.some((x) => x === undefined || x === "" || !Number.isFinite(Number(x)))) return null;
  return v.reduce((a, x) => a + Math.min(120, Math.max(0, Number(x))), 0);
}
const datiUdito = (r: Record<string, string>) => {
  const dx = r["udito-ha"] === "si" ? sommaDb(r, "dx") : null, sx = r["udito-ha"] === "si" ? sommaDb(r, "sx") : null;
  return dx === null || sx === null ? null : { dx, sx, media: Math.min(dx, sx) / 3 };
};
const sordoCivile = (scelte: Chiave[], r: Record<string, string>) => scelte.includes("udito") && r["udito-quando"] === "prima" && (datiUdito(r)?.media ?? 0) >= 75;

function domandeUdito(risposte: Record<string, string>): Domanda[] {
  const sp = spiegazioneDi("4004");
  const base = { chiave: "udito", malattia: sordita().nome, tipo: "scelta" as const, semplice: sp.semplice, commissione: sp.commissione };
  const o = (id: string, testo: string): Opz => ({ id, testo, fascia: "" });
  const out: Domanda[] = [
    { ...base, id: "udito-quando", testo: "Quando è comparsa la sordità?", opzioni: [o("prima", "Dalla nascita o prima dei 12 anni"), o("dopo", "Dopo i 12 anni"), o("nonso", "Non so")] },
    { ...base, id: "udito-ha", testo: "Hai qui l'audiometria, l'esame dell'udito con il grafico?", opzioni: [o("si", "Sì"), o("no", "No, o non la so leggere")] },
  ];
  if (risposte["udito-ha"] === "si") out.push({ ...base, id: "udito-db", tipo: "udito", testo: "Scrivi i decibel (dB) persi a 500, 1000 e 2000 Hz, senza apparecchio acustico.", opzioni: [] });
  return out;
}

const GRADI: [string, string][] = [["0", "Per niente"], ["1", "Poco, da un lato"], ["2", "Abbastanza, da un lato"], ["3", "Molto, da un lato"], ["3b", "Poco, da tutti e due i lati"], ["4", "Abbastanza, da tutti e due i lati"], ["5", "Molto, da tutti e due i lati"]];
function domandeArtrosi(c: (typeof CONDIZIONI)[number]): Domanda[] {
  const base = { chiave: `c:${c.id}`, malattia: c.nome, tipo: "scelta" as const, semplice: c.spieg!.semplice, commissione: c.spieg!.commissione };
  const opz = (a: [string, string][]): Opz[] => a.map(([id, testo]) => ({ id, testo, fascia: "" }));
  return [
    { ...base, id: "artrosi-mani", testo: "Quanto l'artrosi ti limita con mani e braccia: prendere, stringere, alzare le cose?", opzioni: opz(GRADI) },
    { ...base, id: "artrosi-gambe", testo: "Quanto ti limita nel camminare e fare le scale (anche, ginocchia, piedi)?", opzioni: opz(GRADI) },
    { ...base, id: "artrosi-schiena", testo: "Quanto ti limita nei movimenti della schiena e del collo?", opzioni: opz([["0", "Per niente"], ["1", "Poco"], ["2", "Abbastanza"], ["3", "Molto"]]) },
  ];
}
/** Voce dell'artrosi dal punteggio funzionale (linee guida INPS, pp. 136-137): 1-3, 4-7, 8-10, 11-13. */
function artrosi(r: Record<string, string>): { punti: number; codice: string | null; grave: boolean } | null {
  const v = ["mani", "gambe", "schiena"].map((x) => r[`artrosi-${x}`]);
  if (v.some((x) => x === undefined)) return null;
  const n = v.map((x) => parseInt(x, 10));
  const punti = n[0] + n[1] + n[2];
  return { punti, codice: punti === 0 ? null : punti <= 3 ? "I-artr-1" : punti <= 7 ? "I-artr-2" : punti <= 10 ? "I-artr-3" : "I-artr-4", grave: v[0] === "3" || v[1] === "3" || n[0] === 5 || n[1] === 5 || n[2] === 3 };
}

const SM_INPS = ["I-sm-1", "I-sm-2", "I-sm-3", "I-sm-4", "I-sm-5"];
function domandaSclerosiInps(): Domanda {
  const m = dm94Di("sclerosi")!;
  return {
    id: "sm-inps", chiave: "dm94:sclerosi", malattia: m.nome, tipo: "scelta", testo: "Che punteggio EDSS c'è scritto nella visita del neurologo?",
    opzioni: SM_INPS.map((c) => ({ id: c, testo: nomeSemplice(c).replace("Sclerosi multipla, ", ""), fascia: percentuale(voce(c)!) })),
    semplice: "La scala EDSS misura quanto la sclerosi multipla limita, da 0 a 10.", commissione: "Le linee guida INPS usano il punteggio EDSS (p. 70).",
  };
}

function domandeVista(risposte: Record<string, string>): Domanda[] {
  const sp = spiegazioneDi("5031");
  const base = { chiave: "vista", malattia: "Calo della vista", semplice: sp.semplice, commissione: sp.commissione };
  // "Solo luce o ombra" si chiede solo se tutti e due gli occhi vedono 1/20 o meno.
  const poca = risposte["vista-dx"] !== undefined && risposte["vista-sx"] !== undefined && Math.min(Number(risposte["vista-dx"]), Number(risposte["vista-sx"])) >= VISUS_ETICHETTE.length - 2;
  const opz: Opz[] = VISUS_ETICHETTE.map((t, i) => ({ id: String(i), testo: t, fascia: "" }));
  return [
    { ...base, id: "vista", tipo: "visus", testo: "Quanto vede ogni occhio, con gli occhiali o le lenti? Scegli i decimi per l'occhio destro e per il sinistro.", opzioni: opz },
    ...(!poca ? [] : [{ ...base, id: "vista-luce", tipo: "scelta", testo: "Con l'occhio che vede meglio, distingui solo la luce e l'ombra, o il movimento della mano, o niente?", opzioni: [{ id: "si", testo: "Sì, solo luce o ombra, o niente", fascia: "" }, { id: "no", testo: "No, vedo di più", fascia: "" }] } as Domanda]),
  ];
}

function domandeCondizione(id: string, p: Profilo, risposte: Record<string, string>): Domanda[] {
  const c = CONDIZIONI.find((x) => x.id === id);
  if (!c) return [];
  if (id === "artrosi") return domandeArtrosi(c);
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
    const v = voceOpz(o);
    return { id: idOpz(o, i), testo: o.testo, fascia: v ? percentuale(v) : "", nota: o.nota };
  });
  return [{ id: `c:${c.id}`, chiave: `c:${c.id}`, malattia: c.nome, testo: c.domanda, opzioni, tipo: c.multi ? "multi" : "scelta", avviso: c.avviso, inps: NOTE_INPS[`c:${c.id}`], semplice: sp.semplice, commissione: sp.commissione }];
}

/** Domande per le malattie scelte, nell'ordine delle scelte. Le risposte di malattie tolte o di un altro profilo non contano. */
export function domandeDi(scelte: Chiave[], p: Profilo, risposte: Record<string, string>): Domanda[] {
  const out: Domanda[] = [];
  for (const k of unici(scelte)) {
    if (k === "udito") out.push(...domandeUdito(risposte));
    else if (k === "vista") out.push(...domandeVista(risposte));
    else if (k.startsWith("c:")) out.push(...domandeCondizione(k.slice(2), p, risposte));
    else if (k.startsWith("dm94:") && dm94Attivo(p, k.slice(5) as IdDm94)) out.push(domandaDm94(k.slice(5) as IdDm94));
    else if (k === "dm94:sclerosi") out.push(domandaSclerosiInps());
  }
  return out;
}

/** Tutte le domande del passo 2: per chi è (età, Roma), gravità di ogni malattia, autonomia di ogni giorno. */
export function domandePercorso(scelte: Chiave[], p: Profilo, risposte: Record<string, string>): Domanda[] {
  const o = (id: string, testo: string): Opz => ({ id, testo, fascia: "" });
  const base = { chiave: "profilo", malattia: "Per chi è", tipo: "scelta" as const, commissione: "" };
  return [
    { ...base, id: "eta", testo: "Quanti anni ha la persona da valutare?", opzioni: [o("minore", "Meno di 18 anni"), o("adulto", "Da 18 a 67 anni"), o("oltre67", "Più di 67 anni")], semplice: "Sotto i 18 anni e dopo i 67 la commissione non guarda la capacità di lavoro, ma le difficoltà a fare le cose della propria età." },
    { ...base, id: "roma", testo: "Vive a Roma o in provincia di Roma?", opzioni: [o("si", "Sì"), o("no", "No")], semplice: "A Roma dal 1 marzo 2026, e in tutta Italia dal 1 gennaio 2027, il certificato del medico vale come domanda (per chi ha 70 anni o più ci sono eccezioni). A Roma, per diabete di tipo 2, autismo e sclerosi multipla, i criteri sono nuovi. Vivi in un'altra provincia dove la riforma è già partita? Puoi rispondere «Sì»." },
    // Per i minori non c'è una percentuale: la gravità non serve, si chiedono solo vista e udito (stati con prestazioni proprie).
    ...domandeDi(scelte, p, risposte).filter((d) => risposte.eta !== "minore" || d.chiave === "vista" || d.chiave === "udito"),
    { chiave: "autonomia", malattia: "Vita di tutti i giorni", tipo: "scelta", id: "autonomia", testo: "La persona cammina e fa da sola le cose di ogni giorno: lavarsi, vestirsi, mangiare, andare in bagno?", opzioni: [o("si", "Sì, da sola"), o("fatica", "Con fatica, ma da sola"), o("aiuto", "No, ha sempre bisogno dell'aiuto di qualcuno")], semplice: "Serve a capire se può spettare l'indennità di accompagnamento.", commissione: "Per l'accompagnamento la commissione guarda se la persona non può camminare senza l'aiuto permanente di un accompagnatore, o se le serve assistenza continua per gli atti quotidiani." },
  ];
}

/** Una domanda ha la sua risposta? */
export function risposto(d: Domanda, r: Record<string, string>): boolean {
  if (d.tipo === "visus") return r["vista-dx"] !== undefined && r["vista-sx"] !== undefined;
  if (d.tipo === "udito") return datiUdito(r) !== null;
  return r[d.id] !== undefined && r[d.id] !== "";
}

interface Elemento { nome: string; scelta?: Scelta; motivo?: string; codice?: string; chiave?: Chiave; domanda?: string }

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
  const domande = domandeDi(scelte, p, risposte);
  for (const k of unici(scelte)) {
    const inizio = out.length;
    aggiungiElementi(k);
    for (const e of out.slice(inizio)) { e.chiave = k; e.domanda = domande.find((d) => d.chiave === k)?.id; }
  }
  return out;

  function aggiungiElementi(k: Chiave): void {
    if (cecita.has(k)) {
      senza(propostaDi(k).nome, MOTIVO_CECITA, k === "vista" ? "5031" : k.startsWith("v:") ? k.slice(2) : risposte[k]);
      return;
    }
    if (k === "udito") {
      const d = datiUdito(risposte);
      if (sordoCivile(scelte, risposte)) senza(sordita().nome, MOTIVO_SORDITA, "4004");
      else if (!d) senza(sordita().nome, "Per la percentuale servono i decibel dell'audiometria: portacela e la calcoliamo insieme.", "4004");
      else {
        const { lo, hi } = uditoPercentuale(d.dx, d.sx);
        out.push({ nome: "Perdita dell'udito", codice: "4004", scelta: { voce: { ...voce("4004")!, c: "udito", lo, hi } } });
      }
    }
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
      if (!c) return;
      const primo = c.opzioni.find((o) => o.codice)?.codice;
      if (c.id === "diabete" && dm94Attivo(p, "diabete2")) {
        const t = risposte["diabete-tipo"];
        if (t === "tipo2") { dm94("diabete2"); return; }
        if (t === undefined) { senza(c.nome, "Manca la risposta sul tipo di diabete.", primo); return; }
      }
      if (c.id === "artrosi") {
        const a = artrosi(risposte);
        if (!a) senza(c.nome, "Manca una delle tre risposte.", primo);
        else if (!a.codice) senza(c.nome, "Hai risposto che non ti limita: senza limitazioni non c'è una percentuale.", primo);
        else out.push({ nome: `Artrosi (punteggio ${a.punti} su 13)`, codice: a.codice, scelta: { voce: voce(a.codice)! } });
        return;
      }
      const scelti = (risposte[k] ?? "").split(",");
      const opz = c.opzioni.filter((o, i) => scelti.includes(idOpz(o, i)));
      if (!opz.length) senza(c.nome, "Manca la risposta alla domanda.", primo);
      for (const o of opz) {
        if (!o.codice) senza(c.nome, o.nota ?? NESSUNA_VOCE_DM94);
        else out.push({ nome: o.nome ?? nomeSemplice(o.codice) + (c.multi && o.id ? ` (${o.testo.split(" ").pop()})` : ""), codice: o.codice, scelta: { voce: voceOpz(o)! } });
      }
    } else if (k.startsWith("v:")) {
      const v = voce(k.slice(2));
      if (v) out.push({ nome: nomeSemplice(v.c), codice: v.c, scelta: { voce: v } });
    } else if (k.startsWith("s:")) {
      const sv = senzaVoceDi(k.slice(2));
      if (sv) senza(sv.nome, MOTIVO_SENZA_VOCE);
    } else if (k.startsWith("dm94:")) {
      const id = k.slice(5) as IdDm94;
      if (!dm94Di(id)) return;
      if (dm94Attivo(p, id)) dm94(id);
      else if (id === "sclerosi") {
        const v = voce(risposte["sm-inps"] ?? "");
        if (v) out.push({ nome: nomeSemplice(v.c), codice: v.c, scelta: { voce: v } });
        else senza(dm94Di(id)!.nome, "Manca il punteggio EDSS.");
      }
      else senza(dm94Di(id)!.nome, NESSUNA_VOCE_DM94);
    }
  }
}

/** Cecità civile di chi risponde: stato (parziale/assoluto) e chiavi delle voci che l'hanno prodotta (fuori dal conto della percentuale). */
function cecitaDi(scelte: Chiave[], risposte: Record<string, string>): { assoluto: boolean; parziale: boolean; chiavi: Chiave[] } {
  let parziale = false, assoluto = false;
  const chiavi: Chiave[] = [];
  if (scelte.includes("vista")) {
    const dx = Number(risposte["vista-dx"]), sx = Number(risposte["vista-sx"]);
    let c = false;
    if (risposte["vista-dx"] !== undefined && risposte["vista-sx"] !== undefined && Math.min(dx, sx) >= VISUS_ETICHETTE.length - 2) { parziale = true; c = true; }
    if (c && risposte["vista-luce"] === "si") { assoluto = true; c = true; }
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
    const q = risposte["udito-quando"], media = datiUdito(risposte)?.media;
    if (q === "dopo" || (media !== undefined && media < (p.eta === "minore" ? 60 : 75))) out.push(STATI["non-sordo"]);
    else if (q === "prima" && media !== undefined && media >= 75) out.push(STATI["sordo"]);
    else if (q === "prima" && media !== undefined && p.eta === "minore") out.push(STATI["sordo-comunicazione"]);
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
  const viste = new Set<string>(); // nota INPS e "Cambia" una volta sola per malattia
  const righe: Riga[] = ordinate.map((e, i) => {
    const v = e.scelta!.voce, lo = e.scelta!.valore ?? v.lo;
    const tot = stima(ordinate.slice(0, i + 1).map((x) => x.scelta!), ordinate.length).min;
    const esclusa = escluse.has(v.c);
    const largo = esclusa ? 0 : Math.max(0, tot - prima);
    const pag = v.c === "udito" ? 94 : paginaInps(v.c);
    const fonte = v.c.startsWith("DM94-") ? { da: "Il decreto 94/2025 dà", fissa: "Percentuale fissa del decreto 94/2025." } : pag ? { da: `Nella tabella del 1992 non c'è. Le linee guida INPS (p. ${pag}) danno`, fissa: `Indicazione delle linee guida INPS (p. ${pag}).` } : { da: "La tabella dà", fissa: "Percentuale fissa della tabella." };
    if (v.c === "udito") { fonte.da = "La tabella dell'udito (linee guida INPS, p. 94) dà"; fonte.fissa = "Dalla tabella dell'udito (linee guida INPS, p. 94)."; }
    const r: Riga = { nome: e.nome, valore: `${lo}%`, da: prima, largo, spiega: v.lo !== v.hi && e.scelta!.valore === undefined ? `${fonte.da} ${pct(v.lo, v.hi)}: qui si parte dal minimo.` : fonte.fissa, ...(viste.has(e.chiave ?? "") ? {} : { inps: NOTE_INPS[e.chiave ?? ""], domanda: e.domanda }) };
    viste.add(e.chiave ?? "");
    if (e.chiave === "c:artrosi" && artrosi(risposte)?.grave) r.spiega += " Con una limitazione molto forte le linee guida escludono le classi più basse: la percentuale può essere più alta di questa stima.";
    if (esclusa) r.spiega = "Fino al 10% e da sola nel suo apparato: non si conta.";
    else prima = Math.max(prima, tot);
    return r;
  });
  for (const e of el) if (!e.scelta) righe.push({ nome: e.nome, valore: "nessuna percentuale", da: 0, largo: 0, spiega: e.motivo ?? "", domanda: e.domanda });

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
    concorso: s ? s.concorso : [], sordita: sordoCivile(scelte, risposte), autonomia: autonomiaDi(risposte, p, max), cecita: cecitaDi(scelte, risposte).chiavi.length > 0,
  };
}

/** Scheda sull'accompagnamento (L. 18/1980; importo 2026 in invalidita-stati.ts): solo se serve l'aiuto di qualcuno. */
function autonomiaDi(r: Record<string, string>, p: Profilo, max: number | null): Risultato["autonomia"] {
  if (r.autonomia !== "aiuto") return null;
  if (p.eta !== "adulto") return { titolo: "Potrebbe spettare l'accompagnamento", testo: "Hai detto che serve sempre l'aiuto di qualcuno. A questa età non serve una percentuale: conta proprio questo. Fallo scrivere bene nel certificato medico." };
  if (max === 100) return { titolo: "Potrebbe spettare l'accompagnamento", testo: "Con il 100% e il bisogno di aiuto continuo può spettare l'indennità di accompagnamento, senza limiti di reddito. Fai scrivere nel certificato medico che non cammini da solo o che non riesci a fare da solo gli atti di ogni giorno." };
  if (max === null) return { titolo: "Serve aiuto ogni giorno: parliamone", testo: "Per le malattie che hai scelto il calcolo non dà una percentuale, ma il bisogno di aiuto continuo conta molto: guardiamo insieme i documenti." };
  return { titolo: "Serve aiuto ogni giorno: parliamone", testo: "Per l'accompagnamento serve anche il 100% di invalidità, e la stima non ci arriva. Ma se hai sempre bisogno di qualcuno, forse manca una malattia o la gravità è più alta di quella scelta: guardiamo insieme i documenti." };
}

/** Testo da mandare su WhatsApp: malattie scelte, stima (solo adulti: per minori e over 67 non c'è una percentuale) e stati. */
export function testoWhatsApp(scelte: Chiave[], p: Profilo, r: Risultato): string {
  const righe = ["Ciao, ho fatto la stima dell'invalidità civile sul sito praticheflaiano.it e vorrei un appuntamento.", ""];
  righe.push(`Per: ${p.eta === "minore" ? "un minore" : p.eta === "oltre67" ? "una persona sopra i 67 anni" : "un adulto"}${p.roma ? ", a Roma o provincia" : ", fuori Roma"}`);
  righe.push("Malattie:", ...scelte.map((k) => `- ${propostaDi(k).nome}${k.startsWith("s:") ? " (senza voce nella tabella)" : ""}`));
  if (p.eta === "adulto") righe.push(r.min === null || r.max === null ? "Stima: nessuna percentuale calcolabile con la tabella." : `Stima: ${r.min === r.max ? `${r.min}%` : `da ${r.min}% a ${r.max}%`} (stima, decide la commissione).`);
  if (r.autonomia) righe.push("Ha sempre bisogno dell'aiuto di qualcuno.");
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

/** Elenco per la chat (/data/invalidita-malattie.json): una riga per malattia del percorso, con i livelli di gravità; niente percentuali. */
export function malattiePubbliche(): { id: Chiave; nome: string; parole: string[]; livelli?: { id: string; t: string }[] }[] {
  const chiavi = unici([...AREE.flatMap((a) => proposteDaArea(a.id).map((p) => p.chiave)), ...DM94.filter((m) => m.id !== "diabete2").map((m) => `dm94:${m.id}`), ...SENZA_VOCE.map((x) => `s:${x.id}`)]);
  return chiavi.map((id) => {
    const nome = propostaDi(id).nome;
    if (id === "udito") return { id, nome, parole: sordita().parole };
    if (id === "vista") return { id, nome, parole: ["vedo poco", "vista bassa", "2/10", "decimi", "miopia forte", "maculopatia", "degenerazione maculare", "retinopatia", "ipovedente"] };
    if (id.startsWith("s:")) return { id, nome, parole: senzaVoceDi(id.slice(2))!.parole };
    if (id.startsWith("dm94:")) return { id, nome, parole: [] };
    if (id.startsWith("v:")) return { id, nome, parole: paroleDi(id.slice(2)) };
    const c = CONDIZIONI.find((x) => x.id === id.slice(2))!;
    return { id, nome, parole: c.parole, ...(c.id === "artrosi" || c.opzioni.length < 2 ? {} : { livelli: c.opzioni.map((o, i) => ({ id: idOpz(o, i), t: o.testo })) }) };
  });
}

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
