/**
 * Ravvedimento operoso per omesso o tardivo versamento di IMU, TARI e altri tributi senza dichiarazione periodica
 * (pagina /calcolo-ravvedimento-operoso, 21/12/2026; richiesta di Antonio: "tutti i calcolatori che servono").
 *
 * Fonte: Agenzia delle Entrate, scheda "Ravvedimento - Come regolarizzare", riquadro "Ritardati o omessi versamenti"
 * (letta il 21/12/2026 nel browser: https://www.agenziaentrate.gov.it/portale/schede/accertamenti/ravvedimento-operoso/come-regolarizzare-versimpo).
 * - Sanzione piena (art. 13 D.Lgs. 471/1997): violazioni dal 1/9/2024 (D.Lgs. 87/2024) 25%, 12,5% con ritardo fino a
 *   90 giorni, 1/15 della metà per giorno fino a 14 giorni; violazioni prima del 1/9/2024 30%, 15%, 1% al giorno.
 * - Riduzioni del ravvedimento (art. 13 D.Lgs. 472/1997), "quando non è prevista dichiarazione periodica":
 *   1/10 entro 30 giorni, 1/9 entro 90 giorni, 1/8 entro un anno, 1/7 oltre un anno (dal 1/9/2024);
 *   prima del 1/9/2024: 1/7 entro due anni, 1/6 oltre due anni.
 * - Interessi: imposta × tasso legale × giorni di ritardo / 36.500, anno per anno; tassi della stessa scheda
 *   (art. 1284 c.c.): 2019 0,8% … 2026 1,6%, dal 1/1/2027 3,4%.
 * Per IRPEF, IVA e altri tributi con dichiarazione annuale le soglie dipendono dal termine della dichiarazione: la pagina
 * li esclude. Dal 1/1/2027 le norme passano nei Testi unici (stesse regole, numeri di articolo diversi).
 * Ogni dicembre: nuovo tasso legale (riga in docs/aggiornamenti-programmati.md). Senza il tasso dell'anno il calcolo si ferma.
 */

export const TASSI: Record<number, number> = { 2019: 0.8, 2020: 0.05, 2021: 0.01, 2022: 1.25, 2023: 5, 2024: 2.5, 2025: 2, 2026: 1.6, 2027: 3.4 };
export const NUOVO_REGIME = "2024-09-01";
export const AGGIORNATO_RAVV = "21/12/2026";

export interface RisultatoRavv {
  ok: boolean;
  errore?: string;
  giorni: number;
  nuovo: boolean;
  perc: number;
  fascia: string;
  sanzione: number;
  interessi: number;
  dettaglioInteressi: { anno: number; giorni: number; tasso: number; importo: number }[];
  totale: number;
}

const tondo = (n: number) => Math.round(n * 100) / 100;
const giorno = (s: string) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const GG = 86400000;

function piuAnni(iso: string, n: number): number {
  const [y, m, d] = iso.split("-").map(Number);
  const t = Date.UTC(y + n, m - 1, d);
  return new Date(t).getUTCDate() === d ? t : Date.UTC(y + n, m - 1, 28);
}

/** scadenza e pagamento in formato AAAA-MM-GG */
export function calcolaRavvedimento(p: { importo: number; scadenza: string; pagamento: string }): RisultatoRavv {
  const vuoto = { giorni: 0, nuovo: true, perc: 0, fascia: "", sanzione: 0, interessi: 0, dettaglioInteressi: [], totale: 0 };
  if (!(p.importo > 0)) return { ok: false, errore: "Scrivi l'importo non pagato.", ...vuoto };
  if (!p.scadenza || !p.pagamento) return { ok: false, errore: "Scrivi la scadenza e il giorno in cui paghi.", ...vuoto };
  const s = giorno(p.scadenza), g = giorno(p.pagamento);
  const giorni = Math.round((g - s) / GG);
  if (giorni <= 0) return { ok: false, errore: "Il giorno del pagamento deve venire dopo la scadenza: entro la scadenza non serve il ravvedimento.", ...vuoto };
  const nuovo = p.scadenza >= NUOVO_REGIME;
  const piena = nuovo ? 25 : 30, meta = piena / 2;
  let perc: number, fascia: string;
  if (giorni <= 14) { perc = (nuovo ? meta / 15 : 1) * giorni / 10; fascia = `entro 14 giorni: ${giorni} ${giorni === 1 ? "giorno" : "giorni"} di ritardo, ridotta a 1/10`; }
  else if (giorni <= 30) { perc = meta / 10; fascia = "da 15 a 30 giorni: 1/10 della sanzione"; }
  else if (giorni <= 90) { perc = meta / 9; fascia = "da 31 a 90 giorni: 1/9 della sanzione"; }
  else if (g <= piuAnni(p.scadenza, 1)) { perc = piena / 8; fascia = "entro un anno: 1/8 della sanzione"; }
  else if (nuovo || g <= piuAnni(p.scadenza, 2)) { perc = piena / 7; fascia = nuovo ? "oltre un anno: 1/7 della sanzione" : "entro due anni: 1/7 della sanzione"; }
  else { perc = piena / 6; fascia = "oltre due anni: 1/6 della sanzione"; }

  const dettaglio: RisultatoRavv["dettaglioInteressi"] = [];
  let da = s + GG;
  while (da <= g) {
    const anno = new Date(da).getUTCFullYear();
    const fine = Math.min(g, Date.UTC(anno, 11, 31));
    const tasso = TASSI[anno];
    if (tasso === undefined) return { ok: false, errore: `Manca il tasso legale del ${anno}: il calcolo non si può fare.`, ...vuoto };
    const n = Math.round((fine - da) / GG) + 1;
    dettaglio.push({ anno, giorni: n, tasso, importo: p.importo * tasso * n / 36500 });
    da = fine + GG;
  }
  const interessi = tondo(dettaglio.reduce((a, x) => a + x.importo, 0));
  const sanzione = tondo(p.importo * perc / 100);
  return { ok: true, giorni, nuovo, perc, fascia, sanzione, interessi, dettaglioInteressi: dettaglio.map((x) => ({ ...x, importo: tondo(x.importo) })), totale: tondo(p.importo + sanzione + interessi) };
}
