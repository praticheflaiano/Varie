/**
 * Stima della percentuale di invalidità civile con la tabella del DM Sanità 5 febbraio 1992 (pagina
 * /calcolo-percentuale-invalidita). Dati in src/data/invalidita-dm-1992.json, generati da
 * sito/scripts/tabella-invalidita.py dal testo della Gazzetta Ufficiale (vault/riferimenti/dm-5-2-1992/).
 *
 * Regole della "PRIMA PARTE - Modalità d'uso" del DM (verificate il 29/11/2026 sul testo della Gazzetta):
 * - infermità unica: percentuale fissa, oppure un valore dentro la fascia min-max (punto 2);
 * - infermità plurime che interessano organi o apparati diversi (coesistenti): calcolo riduzionistico
 *   IT = IP1 + IP2 - (IP1 x IP2), in decimali, ripetuto per ogni menomazione in più (punto 3);
 * - menomazioni dello stesso organo o apparato (concorrenti): "valutazione complessiva", che di norma non è la somma
 *   ma un valore proporzionale alla perdita totale dell'organo o apparato. Non c'è una formula: qui si usa lo
 *   stesso calcolo riduzionistico e la pagina lo dice come stima;
 * - minorazioni tra 0 e 10% non contano nella valutazione complessiva, se non concorrono tra loro o con altre minorazioni
 *   (art. 5 D.Lgs. 509/1988, citato nel punto 3): qui, quando le voci sono più di una, una voce fino al 10% conta solo se
 *   c'è un'altra voce dello stesso apparato; una voce unica conta sempre (il testo non dice di azzerarla);
 * - la commissione può aumentare fino a 5 punti (incidenza sulle occupazioni confacenti e sulla capacità specifica)
 *   o ridurre fino a 5 punti (nessuna incidenza) (punto 1); protesi ben tollerate possono ridurre la percentuale (punto 4).
 *   La stima non applica queste variazioni: la pagina le spiega.
 * Il risultato si arrotonda all'intero più vicino, una volta alla fine: è una scelta del calcolatore, il DM rimanda alla
 * "tavola di calcolo combinato" senza regole di arrotondamento.
 */
import dati from "~/data/invalidita-dm-1992.json";

export interface Voce {
  c: string;
  t: string;
  g: number;
  lo: number;
  hi: number;
  nota?: string;
  speciale?: boolean;
}

export const GRUPPI: string[] = dati.gruppi;
export const VOCI: Voce[] = dati.voci as Voce[];

/** Apparato per il concorso: "Apparato locomotore: arto superiore" → "Apparato locomotore". */
export const apparato = (g: number) => GRUPPI[g]?.split(":")[0] ?? "";

/** Tabella per la valutazione dei deficit visivi binoculari (PRIMA PARTE del DM 1992): visus di un occhio e dell'altro. */
export const VISUS_ETICHETTE = ["da 9/10 a 8/10", "da 7/10 a 6/10", "da 5/10 a 4/10", "3/10", "2/10", "1/10", "1/20", "meno di 1/20"];
export const VISUS_TABELLA: number[][] = [
  [0, 2, 3, 5, 7, 10, 15, 20],
  [2, 3, 5, 7, 10, 15, 20, 30],
  [3, 5, 7, 10, 15, 20, 30, 40],
  [5, 7, 10, 15, 20, 30, 40, 60],
  [7, 10, 15, 20, 30, 40, 60, 70],
  [10, 15, 20, 30, 40, 60, 70, 80],
  [15, 20, 30, 40, 60, 70, 80, 100],
  [20, 30, 40, 60, 70, 80, 100, 100],
];

export interface Scelta {
  voce: Voce;
  /** Valore scelto dentro la fascia; se manca si usano il minimo e il massimo della fascia. */
  valore?: number;
}

export interface Risultato {
  min: number;
  max: number;
  /** Voci fino al 10% non conteggiate perché da sole nel loro apparato. */
  escluse: Voce[];
  /** Ci sono più voci dello stesso apparato (valutazione complessiva della commissione). */
  concorso: string[];
}

function riduzionistico(valori: number[]): number {
  let resto = 1;
  for (const v of valori) resto *= 1 - Math.min(100, Math.max(0, v)) / 100;
  return Math.round((1 - resto) * 1000) / 10;
}

export function stima(scelte: Scelta[]): Risultato {
  const perApp = new Map<string, number>();
  for (const s of scelte) perApp.set(apparato(s.voce.g), (perApp.get(apparato(s.voce.g)) ?? 0) + 1);
  const conta = (v: number, s: Scelta) => scelte.length === 1 || v > 10 || (perApp.get(apparato(s.voce.g)) ?? 0) > 1;
  const escluse = scelte.filter((s) => !conta(s.valore ?? s.voce.hi, s)).map((s) => s.voce);
  const calcola = (quale: "lo" | "hi") => {
    const vals = scelte
      .map((s) => ({ s, v: s.valore ?? s.voce[quale] }))
      .filter(({ s, v }) => conta(v, s))
      .map(({ v }) => v);
    return Math.min(100, Math.round(riduzionistico(vals)));
  };
  const concorso = [...perApp.entries()].filter(([, n]) => n > 1).map(([a]) => a);
  return { min: calcola("lo"), max: calcola("hi"), escluse, concorso };
}

/** Testo per la ricerca: minuscolo, senza accenti. */
export const normalizza = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

export function cerca(q: string, max = 25): Voce[] {
  const parole = normalizza(q).split(" ").filter((p) => p.length >= 2);
  if (!parole.length) return [];
  return VOCI.filter((v) => !v.speciale || v.c === "5031")
    .map((v) => ({ v, txt: normalizza(v.t + " " + v.c + " " + GRUPPI[v.g]) }))
    .filter(({ txt }) => parole.every((p) => txt.includes(p)))
    .slice(0, max)
    .map(({ v }) => v);
}

export const percentuale = (v: Voce) => (v.lo === v.hi ? `${v.lo}%` : `da ${v.lo}% a ${v.hi}%`);
