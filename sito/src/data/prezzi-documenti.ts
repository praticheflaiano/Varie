// Prezzi dei documenti online (IVA compresa), letti alla build da sito/api/_documenti/ordini.py (PREZZI e NOMI): è la
// stessa fonte del modulo d'ordine e del controllo con GHL (controllo_prezzi_ghl), così pagina, modulo e CRM non possono
// dire prezzi diversi (richiesta di Antonio del 21/12/2026). Qui non si scrive nessun prezzo: un prezzo si cambia in
// ordini.py e poi in GHL. La build si ferma se ordini.py cambia formato o se un documento non ha prezzo e nome.
import sorgente from "../../api/_documenti/ordini.py?raw";
import { DOCUMENTI_ONLINE } from "./documenti-online";
import { PACCHETTI_ATTIVI } from "../consts";

function blocco(nome: string): string {
  const m = sorgente.match(new RegExp(`^${nome} = \\{\\n([\\s\\S]*?)^\\}`, "m"));
  if (!m) throw new Error(`prezzi-documenti: blocco ${nome} non trovato in sito/api/_documenti/ordini.py`);
  return m[1];
}

const PREZZI = new Map<string, number>();
for (const r of blocco("PREZZI").matchAll(/^\s*"([^"]+)":\s*(\d+),/gm)) PREZZI.set(r[1], Number(r[2]));
const NOMI = new Map<string, string>();
for (const r of blocco("NOMI").matchAll(/^\s*"([^"]+)":\s*"([^"]+)",/gm)) NOMI.set(r[1], r[2]);

// Pacchetti (30/12/2026): stesso formato, più i documenti che ognuno comprende.
const PARTI = new Map<string, string[]>();
for (const r of blocco("PARTI_PACCHETTI").matchAll(/^\s*"([^"]+)":\s*\(([^)]*)\),/gm)) PARTI.set(r[1], [...r[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
if (PACCHETTI_ATTIVI) {
  for (const r of blocco("PREZZI_PACCHETTI").matchAll(/^\s*"([^"]+)":\s*(\d+),/gm)) PREZZI.set(r[1], Number(r[2]));
  for (const r of blocco("NOMI_PACCHETTI").matchAll(/^\s*"([^"]+)":\s*"([^"]+)",/gm)) NOMI.set(r[1], r[2]);
}

// Prezzi in ufficio (Antonio, 21/12/2026): UFFICIO di ordini.py, (con tessera, senza tessera). Voce senza riga = in ufficio
// "costi di segreteria, ti diciamo il costo prima".
const UFFICIO = new Map<string, { tessera: number; senza: number }>();
for (const r of blocco("UFFICIO").matchAll(/^\s*"([^"]+)":\s*\((\d+),\s*(\d+)\),/gm)) UFFICIO.set(r[1], { tessera: Number(r[2]), senza: Number(r[3]) });

export type VocePrezzo = { id: string; nome: string; centesimi: number; ufficio?: { tessera: number; senza: number } };

/** Tutte le voci in vendita, nell'ordine di PREZZI. */
export const VOCI_PREZZO: VocePrezzo[] = [...PREZZI].map(([id, centesimi]) => ({ id, nome: NOMI.get(id) ?? "", centesimi, ufficio: UFFICIO.get(id) }));

// Controlli: ogni voce ha nome e prezzo, ogni documento del catalogo ha le sue voci, nessuna voce resta fuori dal catalogo.
const usate = new Set(DOCUMENTI_ONLINE.flatMap((d) => d.ids));
const problemi = [
  ...VOCI_PREZZO.filter((v) => !v.nome || !(v.centesimi >= 1000)).map((v) => `${v.id}: nome o prezzo mancante`),
  ...[...NOMI.keys()].filter((id) => !PREZZI.has(id)).map((id) => `${id}: in NOMI ma non in PREZZI`),
  ...[...usate].filter((id) => !PREZZI.has(id)).map((id) => `${id}: documento senza prezzo`),
  ...VOCI_PREZZO.filter((v) => !usate.has(v.id)).map((v) => `${v.id}: prezzo senza documento`),
  ...[...UFFICIO.keys()].filter((id) => !PREZZI.has(id)).map((id) => `${id}: in UFFICIO ma non in PREZZI`),
  ...VOCI_PREZZO.filter((v) => v.ufficio && !(v.centesimi < v.ufficio.tessera && v.ufficio.tessera < v.ufficio.senza)).map((v) => `${v.id}: prezzi in ufficio incoerenti`),
];
if (UFFICIO.size < 5) problemi.push("UFFICIO letto male da ordini.py");
if (PREZZI.size < 10 || problemi.length) throw new Error(`prezzi-documenti: ${problemi.join("; ") || "PREZZI letto male da ordini.py"}`);

export const euro = (c: number) => (c / 100).toLocaleString("it-IT", { minimumFractionDigits: c % 100 ? 2 : 0 }) + " €";

/** Le voci di un documento (es. visura per immobile e per persona), dalla meno cara. */
export function vociDi(ids: readonly string[]): VocePrezzo[] {
  return ids.map((id) => VOCI_PREZZO.find((v) => v.id === id)!).sort((a, b) => a.centesimi - b.centesimi);
}

/** I documenti compresi in un pacchetto e quanto costano presi da soli; null se la voce non è un pacchetto. */
export function pacchetto(id: string): { voci: VocePrezzo[]; daSoli: number } | null {
  const parti = PARTI.get(id);
  if (!parti) return null;
  const voci = parti.map((p) => VOCI_PREZZO.find((v) => v.id === p)!);
  return { voci, daSoli: voci.reduce((s, v) => s + v.centesimi, 0) };
}

/** Frase sul prezzo in ufficio di un documento (sotto il prezzo online): con i prezzi di UFFICIO se tutte le voci li hanno,
 *  altrimenti la regola dei costi di segreteria. */
export function testoUfficio(ids: readonly string[]): string {
  const v = vociDi(ids);
  if (!v.every((x) => x.ufficio)) return "Se invece vieni in ufficio e la richiesta la facciamo noi per te, si aggiungono i costi di segreteria: ti diciamo il costo prima.";
  const t = Math.min(...v.map((x) => x.ufficio!.tessera));
  const s = Math.min(...v.map((x) => x.ufficio!.senza));
  const da = v.some((x) => x.ufficio!.tessera !== t) ? "da " : "";
  return `Se invece vieni in ufficio e la richiesta la facciamo noi per te: ${da}${euro(t)} con la tessera, ${da}${euro(s)} senza.`;
}

/** "10 €" se il prezzo è uno solo, "da 10 €" se le voci hanno prezzi diversi. */
export function prezzoBreve(ids: readonly string[]): string {
  const v = vociDi(ids);
  const unico = v.every((x) => x.centesimi === v[0].centesimi);
  return (unico ? "" : "da ") + euro(v[0].centesimi);
}
