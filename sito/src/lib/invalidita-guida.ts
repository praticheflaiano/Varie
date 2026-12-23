/**
 * Percorso guidato di /calcolo-percentuale-invalidita: aree, condizioni, nomi semplici, ricerca e "cosa portare".
 * Dati in src/data/invalidita-guida-dati.ts; percentuali solo da src/data/invalidita-dm-1992.json (src/lib/invalidita.ts).
 * All'import controlla che i dati siano coerenti con la tabella del DM: se no lancia un errore e la build si ferma.
 */
import { VOCI, GRUPPI, normalizza, type Voce } from "~/lib/invalidita";
import { VOCI_INPS, NOTE_INPS } from "~/data/invalidita-inps";
import { AREE, CONDIZIONI, NOMI, PAROLE, PORTARE_SEMPRE, NON_IN_TABELLA, SENZA_VOCE, type Area, type Condizione, type Spiegazione, type SenzaVoce } from "~/data/invalidita-guida-dati";

export { AREE, CONDIZIONI, PORTARE_SEMPRE, NON_IN_TABELLA, SENZA_VOCE };
export type { Area, Condizione, Spiegazione, SenzaVoce };

const INPS = new Map(VOCI_INPS.map((v) => [v.c, v]));
/** Voci della tabella di legge più quelle INPS (inps: true) per le malattie che la tabella non ha. */
const perCodice = new Map<string, Voce>([...VOCI.map((v) => [v.c, v] as const), ...VOCI_INPS.map((v) => [v.c, { c: v.c, t: v.t, g: v.g, lo: v.lo, hi: v.hi, inps: true }] as const)]);
export const voceDi = (codice: string): Voce | undefined => perCodice.get(codice);
export const paginaInps = (codice: string) => INPS.get(codice)?.p;
export { NOTE_INPS };
const condPerCodice = new Map<string, Condizione>();
for (const c of CONDIZIONI) for (const o of c.opzioni) if (o.codice) condPerCodice.set(o.codice, c);

/** Errori di coerenza dei dati guidati (vuoto se tutto va bene). */
export function controllaGuida(): string[] {
  const err: string[] = [];
  const idAree = new Set<string>();
  for (const a of AREE) {
    if (idAree.has(a.id)) err.push(`area doppia: ${a.id}`);
    idAree.add(a.id);
    if (!a.spieg.fonti.length) err.push(`area ${a.id} senza fonti`);
  }
  GRUPPI.forEach((nome, g) => {
    const n = AREE.filter((a) => a.gruppi.includes(g)).length;
    if (n !== 1) err.push(`gruppo ${g} (${nome}) in ${n} aree`);
  });
  const idCond = new Set<string>();
  for (const c of CONDIZIONI) {
    if (idCond.has(c.id)) err.push(`condizione doppia: ${c.id}`);
    idCond.add(c.id);
    if (!idAree.has(c.area)) err.push(`condizione ${c.id}: area ${c.area} inesistente`);
    if (c.spieg && !c.spieg.fonti.length) err.push(`condizione ${c.id} senza fonti`);
    const gruppi = new Set<number>();
    for (const o of c.opzioni) {
      if (!o.codice && !o.nota) err.push(`condizione ${c.id}: opzione senza codice e senza nota`);
      if (!o.codice) continue;
      const v = perCodice.get(o.codice);
      if (!v) { err.push(`condizione ${c.id}: codice ${o.codice} inesistente`); continue; }
      gruppi.add(v.g);
      const area = AREE.find((a) => a.id === c.area);
      if (area && !v.inps && !area.gruppi.includes(v.g)) err.push(`condizione ${c.id}: codice ${o.codice} fuori dall'area ${c.area}`);
    }
    if (gruppi.size > 1) err.push(`condizione ${c.id}: codici di gruppi diversi`);
  }
  for (const v of VOCI) if (!NOMI[v.c]) err.push(`voce ${v.c} senza nome semplice`);
  for (const v of VOCI_INPS) {
    if (v.lo > v.hi || v.lo < 0 || v.hi > 100) err.push(`voce INPS ${v.c}: valori sbagliati`);
    if (!condPerCodice.has(v.c) && !v.c.startsWith("I-sm-")) err.push(`voce INPS ${v.c} mai usata`);
  }
  for (const c of Object.keys(NOMI)) if (!perCodice.has(c)) err.push(`nome semplice per il codice inesistente ${c}`);
  for (const c of Object.keys(PAROLE)) if (!perCodice.has(c)) err.push(`parole per il codice inesistente ${c}`);
  // Malattie senza voce: id unici e nessuna parola in comune con una voce vera (se ha una voce, non va in SENZA_VOCE).
  const idSenza = new Set<string>();
  const paroleSenza = new Map<string, string>();
  const paroleVere = [...perCodice.values()].flatMap((v) => paroleDi(v.c).map((w) => ({ c: v.c, w: normalizza(w) })));
  for (const s of SENZA_VOCE) {
    if (!/^[a-z0-9-]+$/.test(s.id)) err.push(`senza voce ${s.id}: id non valido`);
    if (idSenza.has(s.id)) err.push(`senza voce doppia: ${s.id}`);
    idSenza.add(s.id);
    if (!s.nome || !s.titolo || !s.parole.length) err.push(`senza voce ${s.id}: nome, titolo o parole mancanti`);
    for (const parola of s.parole) {
      const w = normalizza(parola);
      if (!w) { err.push(`senza voce ${s.id}: parola vuota`); continue; }
      const altro = paroleSenza.get(w);
      if (altro) err.push(`senza voce ${s.id}: la parola "${parola}" è già in ${altro}`);
      paroleSenza.set(w, s.id);
      const vera = paroleVere.find((x) => ` ${x.w} `.includes(` ${w} `) || ` ${w} `.includes(` ${x.w} `));
      if (vera) err.push(`senza voce ${s.id}: la parola "${parola}" è anche tra le parole della voce ${vera.c}`);
    }
  }
  return err;
}

const errori = controllaGuida();
if (errori.length) throw new Error(`Dati del calcolo invalidità guidato non coerenti:\n- ${errori.join("\n- ")}`);

export const nomeSemplice = (codice: string) => NOMI[codice] ?? INPS.get(codice)?.s ?? perCodice.get(codice)?.t ?? codice;
export const areaDiGruppo = (g: number): Area => AREE.find((a) => a.gruppi.includes(g))!;
export const condizioneDi = (codice: string) => condPerCodice.get(codice);
export const condizioniDi = (area: string) => CONDIZIONI.filter((c) => c.area === area);

/** Voci dell'area che non stanno in una condizione (escluse le voci speciali di udito e vista, che hanno la loro gestione). */
export const vociSingoleDi = (area: string): Voce[] => {
  const a = AREE.find((x) => x.id === area);
  if (!a) return [];
  return VOCI.filter((v) => a.gruppi.includes(v.g) && !v.speciale && !condPerCodice.has(v.c)).sort((x, y) => nomeSemplice(x.c).localeCompare(nomeSemplice(y.c), "it"));
};

export function paroleDi(codice: string): string[] {
  return [...(condPerCodice.get(codice)?.parole ?? []), ...(PAROLE[codice] ?? [])];
}

/** Spiegazione che vale per una voce: quella della sua condizione, se c'è, altrimenti quella dell'area. */
export function spiegazioneDi(codice: string): Spiegazione {
  const c = condPerCodice.get(codice);
  if (c?.spieg) return c.spieg;
  if (c && INPS.has(codice)) return AREE.find((a) => a.id === c.area)!.spieg;
  const v = perCodice.get(codice);
  return areaDiGruppo(v ? v.g : 0).spieg;
}

/** "Cosa portare alla visita" per le voci scelte, senza doppioni, più il riquadro valido per tutti. */
export function portarePer(codici: string[]): string[] {
  const visti = new Set<string>();
  const out: string[] = [];
  for (const c of codici) for (const p of spiegazioneDi(c).portare) if (!visti.has(p)) { visti.add(p); out.push(p); }
  return [...PORTARE_SEMPRE.portare, ...out];
}

const indice = [...perCodice.values()].filter((v) => (!v.speciale || v.c === "5031") && !v.c.startsWith("I-sm-")).map((v) => {
  const parole = paroleDi(v.c).map(normalizza);
  const semplice = normalizza([nomeSemplice(v.c), ...parole].join(" "));
  return { v, parole, semplice, tutto: normalizza(`${semplice} ${v.t} ${v.inps ? "" : v.c} ${GRUPPI[v.g] ?? ""}`) };
});

const VUOTE = new Set(["al", "allo", "alla", "ai", "agli", "alle", "di", "da", "del", "dello", "della", "dei", "degli", "delle", "il", "lo", "la", "le", "gli", "un", "uno", "una", "con", "per", "in", "nel", "nella", "su", "sul", "sulla", "ho", "ha", "mi", "ed", "che", "non", "sono", "mio", "mia"]);
const paroleRicerca = (q: string) => normalizza(q).split(" ").filter((p) => p.length >= 2 && !VUOTE.has(p));
/** Parole corte (fino a 4 lettere) solo a parola intera: "doc" non deve trovare "endocrino", "les" non "lesione". */
const contiene = (testo: string, p: string) => (p.length > 4 ? testo.includes(p) : ` ${testo} `.includes(` ${p} `));
/** Parole che compaiono nel testo ufficiale con un altro significato: "autismo" nella voce 1209 è la chiusura in sé del linguaggio del 1992. */
const FALSI_AMICI: Record<string, string[]> = { autismo: ["1209"], autistico: ["1209"] };

/**
 * Ricerca su nome semplice, parole comuni, testo ufficiale, codice e gruppo. Prima le voci che contengono tutte le parole;
 * se nessuna le contiene tutte, quelle che ne contengono di più. A parità, prima chi le ha nel nome semplice o nelle parole comuni.
 */
export function cercaGuidata(q: string, max = 25): Voce[] {
  const parole = paroleRicerca(q);
  if (!parole.length) return [];
  const esclusi = new Set(parole.flatMap((p) => FALSI_AMICI[p] ?? []));
  const punteggi = indice
    .filter((x) => !esclusi.has(x.v.c))
    .map((x) => {
      const trovate = parole.filter((p) => contiene(x.tutto, p)).length;
      const semplici = parole.filter((p) => contiene(x.semplice, p)).length;
      const esatte = parole.filter((p) => x.parole.some((w) => w === p || w.startsWith(p + " "))).length;
      return { v: x.v, trovate, punti: semplici + esatte / 2 };
    })
    .filter((x) => x.trovate > 0);
  const tutte = punteggi.filter((x) => x.trovate === parole.length);
  // Se nessuna voce ha tutte le parole ma c'è una malattia "senza voce" che le ha (es. "tunnel carpale"), basta quel riquadro.
  if (!tutte.length && (senzaVoceTrovate(q).length || senzaVoceDiTesto(q).length)) return [];
  const scelte = tutte.length ? tutte : punteggi;
  return scelte
    .sort((a, b) => b.trovate - a.trovate || b.punti - a.punti)
    .slice(0, max)
    .map((x) => x.v);
}

/** Parole di SENZA_VOCE già normalizzate. */
const indiceSenzaVoce = SENZA_VOCE.map((s) => ({ s, parole: s.parole.map(normalizza) }));

/** Malattie di SENZA_VOCE (ADHD, DSA, fibromialgia…) nominate nel testo, a parola intera ("fatica cronica" non è dentro "linfatica cronica"). */
export function senzaVoceDiTesto(testo: string): SenzaVoce[] {
  const t = ` ${normalizza(testo)} `;
  return indiceSenzaVoce.filter((x) => x.parole.some((p) => t.includes(` ${p} `))).map((x) => x.s);
}

/** Malattie comuni senza voce propria che corrispondono alla ricerca (es. "sclerosi multipla"); quelle di SENZA_VOCE hanno il loro riquadro. */
export function senzaVoceTrovate(q: string): { area: Area; testo: string }[] {
  const parole = paroleRicerca(q);
  if (!parole.length) return [];
  const gia = new Set(senzaVoceDiTesto(q).flatMap((s) => s.parole.map(normalizza)));
  const out: { area: Area; testo: string }[] = [];
  for (const a of AREE) for (const s of a.senzaVoce ?? []) {
    const n = normalizza(s);
    if (gia.has(n)) continue;
    if (parole.every((p) => contiene(n, p))) out.push({ area: a, testo: s });
  }
  return out;
}

/** Elenco pubblico per la chat (/data/invalidita-voci.json): niente percentuali. */
export function vociPubbliche() {
  return VOCI.filter((v) => !v.speciale || v.c === "5031").map((v) => ({
    c: v.c,
    t: v.t,
    s: nomeSemplice(v.c),
    g: v.g,
    gruppo: GRUPPI[v.g],
    parole: paroleDi(v.c),
  }));
}
