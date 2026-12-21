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
 *
 * TARI di Roma (aggiunto il 21/12/2026 su richiesta di Antonio: "ogni comune ha i suoi regolamenti"). Fonte: AMA, pagina
 * "Ravvedimento operoso" (https://www.amaroma.it/it/tari/ravvedimento-operoso, letta il 21/12/2026): stesse percentuali
 * qui sopra; dal 2023 la TARI è in autoliquidazione e il ritardo si conta dalle scadenze del regolamento (elenco
 * SCADENZE_TARI_ROMA, copiato dalla pagina AMA); fino al 2022 dal 60° giorno dalla notifica dell'avviso; F24 sezione EL,
 * codici 3944/3945/3946 per la TARI e TEFA/TEFN/TEFZ per il tributo provinciale, sanzione e interessi calcolati per
 * ciascun codice; dopo il pagamento modulo 621 con F24 e documento d'identità ad AMA.
 * Scadenza di sabato, domenica o festivo: primo giorno lavorativo dopo (D.L. 70/2011, art. 7, comma 2, lettera l),
 * come nel conteggio dell'ufficio (esempio: 31/08/2025 domenica → 01/09/2025).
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

/** Scadenze delle rate TARI di Roma dal regolamento, come le pubblica AMA (letta il 21/12/2026). Ogni anno: aggiungere l'anno nuovo. */
export const SCADENZE_TARI_ROMA: Record<number, string[]> = {
  2023: ["2023-09-15", "2023-11-30"],
  2024: ["2024-07-31", "2024-09-30", "2024-11-30"],
  2025: ["2025-05-31", "2025-08-31", "2025-11-30"],
  2026: ["2026-03-31", "2026-05-31", "2026-08-31", "2026-11-30"],
  2027: ["2027-02-28", "2027-05-31", "2027-08-31", "2027-11-30"],
};

function pasquetta(y: number): number {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31), giornoP = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(y, mese - 1, giornoP) + GG;
}
const FESTE = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"];

/** Primo giorno lavorativo dalla data (sabato, domenica e festività nazionali esclusi). */
export function primoLavorativo(iso: string): string {
  let t = giorno(iso);
  for (;;) {
    const d = new Date(t), md = d.toISOString().slice(5, 10), wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6 && !FESTE.includes(md) && t !== pasquetta(d.getUTCFullYear())) return d.toISOString().slice(0, 10);
    t += GG;
  }
}

export interface RigaF24 { codice: string; voce: string; importo: number }
export interface RisultatoTari {
  ok: boolean;
  errore?: string;
  scadenza: string;
  tari?: RisultatoRavv;
  tefa?: RisultatoRavv;
  righe: RigaF24[];
  totale: number;
}

/** Ravvedimento di una rata TARI di Roma: TARI e TEFA come sull'avviso, calcolate separatamente (codici F24 AMA). */
export function calcolaTariRoma(p: { anno: number; rata: number; tari: number; tefa: number; pagamento: string }): RisultatoTari {
  const nominale = SCADENZE_TARI_ROMA[p.anno]?.[p.rata - 1];
  if (!nominale) return { ok: false, errore: "Per questo anno e questa rata non abbiamo la scadenza.", scadenza: "", righe: [], totale: 0 };
  const scadenza = primoLavorativo(nominale);
  if (!(p.tari > 0)) return { ok: false, errore: "Scrivi l'importo della TARI della rata, come sull'avviso.", scadenza, righe: [], totale: 0 };
  const tari = calcolaRavvedimento({ importo: p.tari, scadenza, pagamento: p.pagamento });
  if (!tari.ok) return { ok: false, errore: tari.errore, scadenza, righe: [], totale: 0 };
  const tefa = p.tefa > 0 ? calcolaRavvedimento({ importo: p.tefa, scadenza, pagamento: p.pagamento }) : undefined;
  const righe: RigaF24[] = [
    { codice: "3944", voce: "TARI", importo: tondo(p.tari) },
    { codice: "3945", voce: "TARI, interessi", importo: tari.interessi },
    { codice: "3946", voce: "TARI, sanzione", importo: tari.sanzione },
  ];
  if (tefa) righe.push(
    { codice: "TEFA", voce: "Tributo provinciale", importo: tondo(p.tefa) },
    { codice: "TEFN", voce: "Tributo provinciale, interessi", importo: tefa.interessi },
    { codice: "TEFZ", voce: "Tributo provinciale, sanzione", importo: tefa.sanzione },
  );
  const valide = righe.filter((r) => r.importo > 0);
  return { ok: true, scadenza, tari, tefa, righe: valide, totale: tondo(valide.reduce((a, r) => a + r.importo, 0)) };
}
