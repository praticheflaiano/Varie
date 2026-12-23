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
 *   ma un valore proporzionale alla perdita totale dell'organo o apparato. Il DM non dà una formula; la danno le linee guida INPS
 *   (p. 7): IT = (ST + FP) / 2, metà strada tra la somma e il calcolo riduzionistico. Dal 23/12/2026 si usa questa: prima si
 *   uniscono le voci dello stesso apparato, poi si combinano gli apparati con il calcolo riduzionistico. Tumori, malattie congenite,
 *   immunitarie e sistemiche non sono un apparato: tra loro si combinano come coesistenti. Due semplificazioni: il limite "mai più
 *   della perdita totale dell'apparato" (p. 7) non si applica (il totale si ferma a 100) e gli organi "strettamente sinergici"
 *   (p. 6) si trattano come apparati diversi;
 * - minorazioni tra 0 e 10% non contano nella valutazione complessiva, se non concorrono tra loro o con altre minorazioni
 *   (art. 5 D.Lgs. 509/1988, citato nel punto 3): qui, quando le voci sono più di una, una voce fino al 10% conta solo se
 *   c'è un'altra voce dello stesso apparato; una voce unica conta sempre (il testo non dice di azzerarla);
 * - la commissione può aumentare fino a 5 punti (incidenza sulle occupazioni confacenti e sulla capacità specifica)
 *   o ridurre fino a 5 punti (nessuna incidenza) (punto 1); protesi ben tollerate possono ridurre la percentuale (punto 4).
 *   La stima non applica queste variazioni: la pagina le spiega.
 * Il risultato si arrotonda all'intero più vicino alla fine (0,1 nei passaggi): è una scelta del calcolatore, il DM rimanda alla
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
  /** Voce delle linee guida INPS (src/data/invalidita-inps.ts), usata solo dove il DM non ha una voce. */
  inps?: boolean;
}

export const GRUPPI: string[] = dati.gruppi;
export const VOCI: Voce[] = dati.voci as Voce[];

/** Apparato per il concorso: "Apparato locomotore: arto superiore" → "Apparato locomotore". */
export const apparato = (g: number) => (g === -1 ? "Pelle" : GRUPPI[g]?.split(":")[0] ?? "");
/** Gruppi del DM che non sono un organo o apparato: due voci qui dentro non sono "concorrenti". */
const NON_APPARATO = /^Patologia/;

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

/** Voci dello stesso apparato: formula delle linee guida INPS (p. 7), metà tra somma e calcolo riduzionistico. */
function concorrenti(valori: number[]): number {
  if (valori.length === 1) return valori[0];
  const somma = valori.reduce((a, b) => a + b, 0);
  return Math.min(100, (somma + riduzionistico(valori)) / 2);
}

/** `quante`: numero di voci di tutto il conto, quando si calcola una parte (la regola del 10% dipende dal totale). */
export function stima(scelte: Scelta[], quante = scelte.length): Risultato {
  const chiave = (s: Scelta, i: number) => { const a = apparato(s.voce.g); return NON_APPARATO.test(a) ? `${a}#${i}` : a; };
  const gruppi = new Map<string, Scelta[]>();
  scelte.forEach((s, i) => { const k = chiave(s, i); gruppi.set(k, [...(gruppi.get(k) ?? []), s]); });
  const conta = (v: number, n: number) => quante === 1 || v > 10 || n > 1;
  const escluse = [...gruppi.values()].flatMap((g) => g.filter((s) => !conta(s.valore ?? s.voce.hi, g.length)).map((s) => s.voce));
  const calcola = (quale: "lo" | "hi") => {
    const perApparato: number[] = [];
    for (const g of gruppi.values()) {
      const vals = g.map((s) => s.valore ?? s.voce[quale]).filter((v) => conta(v, g.length));
      if (vals.length) perApparato.push(concorrenti(vals));
    }
    return Math.min(100, Math.round(riduzionistico(perApparato)));
  };
  const concorso = [...gruppi.entries()].filter(([, g]) => g.length > 1).map(([a]) => a);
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
