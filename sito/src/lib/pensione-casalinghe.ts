/**
 * Pensione del Fondo casalinghe e casalinghi dell'INPS (27/12/2026, richiesta di Antonio). Usata da /calcolo-pensione-casalinghe.
 *
 * Fonti:
 * - D.Lgs. 16/9/1996 n. 565 (Fondo di previdenza per le persone che svolgono lavori di cura non retribuiti);
 * - circolare INPS n. 137 del 3/11/2010, paragrafo 3: per il Fondo la tabella A della L. 335/1995 come sostituita dalla
 *   L. 247/2007 (4,419% a 57 anni, 5,620% a 65), cioè i coefficienti GENERALI; oggi quelli del decreto direttoriale
 *   Lavoro-MEF 16/10/2026 per il 2027-2028;
 * - decreto interministeriale 14/3/2001, G.U. n. 118 del 23/5/2001: 2% di spese di gestione su ogni versamento, e coefficienti
 *   propri del Fondo più alti (4,903% a 57 anni, 6,361% a 65), superati dalla circolare del 2010. NON rimetterli senza un atto
 *   INPS più recente: la stessa circolare cita il messaggio 22479/2009, per cui il Fondo resta fuori dalla L. 247/2007, quindi
 *   il punto non è del tutto chiaro e abbiamo scelto i valori più bassi (prudenti);
 * - circolare INPS n. 223 del 20/12/2001: montante al netto del 2%, mesi accreditati = versato nell'anno / 25,82 (per difetto),
 *   pensione annua / 13, soglia di 1,2 volte l'assegno sociale prima dei 65 anni, niente superstiti, niente perequazione;
 * - schede INPS "Iscrizione Fondo Casalinghe", "Versamenti" e "Pensioni per iscritte/i al Fondo casalinghe" (lette il 27/12/2026).
 *
 * Scelte nostre, scritte anche nella pagina:
 * - nessuna rivalutazione del montante (l'INPS lo rivaluta ogni anno con la media del PIL): il risultato è in euro di oggi;
 * - età in anni interi; dopo i 65 anni il coefficiente resta quello dei 65 (la circolare del 2010 dice "65 anni ed oltre");
 * - i coefficienti generali cambiano ogni due anni: prossimo aggiornamento dal 1/1/2029.
 */
export const AGGIORNATO_CASALINGHE = "27 dicembre 2026";
export const QUOTA_MESE = 25.82;
export const GESTIONE = 0.02;
export const MESI_MINIMI = 60;
/** Assegno sociale 2027: 563,72 €/mese, circolare INPS n. 134 del 30/12/2026, Allegato 2, tabella B punto 1 (valore provvisorio, salvo conguaglio sull'indice definitivo 2026). */
export const ASSEGNO_SOCIALE = 563.72;
export const SOGLIA = Math.round(ASSEGNO_SOCIALE * 120) / 100;
export const COEFF: Record<number, number> = { 57: 4.153, 58: 4.254, 59: 4.361, 60: 4.475, 61: 4.596, 62: 4.725, 63: 4.863, 64: 5.009, 65: 5.166 };

const cent = (n: number) => Math.round(n * 100) / 100;
export const coeff = (eta: number) => COEFF[Math.min(65, Math.max(57, Math.floor(eta)))];
/** Mesi accreditati in un anno: totale dell'anno diviso 25,82, per difetto, massimo 12 (in centesimi, per non perdere un mese). */
export const mesiAnno = (versatoAnno: number) => Math.min(12, Math.floor(Math.round(versatoAnno * 100) / Math.round(QUOTA_MESE * 100)));
/** Pensione lorda al mese (13 mensilità) con un totale versato, all'età indicata. */
export const pensioneMese = (versato: number, eta: number) => cent((versato * (1 - GESTIONE) * coeff(eta)) / 100 / 13);
/** Totale da versare per arrivare alla soglia a una certa età. */
export const versatoPerSoglia = (eta: number) => (SOGLIA * 13 * 100) / coeff(eta) / (1 - GESTIONE);

export interface DatiCasalinghe { eta: number; alMese: number; giaVersato?: number; giaMesi?: number }
export interface EsitoCasalinghe {
  ok: boolean; errore?: string;
  /** Età in cui si può chiedere la pensione; null se a 65 anni non ci sono 60 mesi. */
  etaPensione: number | null;
  mesi: number; versato: number; alMese: number; annua: number;
  /** Anni di pensione per riprendere quanto versato. */
  anniRientro: number;
  /** I mesi bastano solo se si comincia appena compiuti gli anni (età contata in anni interi). */
  alLimite: boolean;
  /** Quanto servirebbe al mese, da oggi, per uscire a 57 anni (null se a 57 anni non ci sarebbero comunque 60 mesi). */
  mensilePer57: number | null;
}
export function calcolaCasalinghe({ eta, alMese, giaVersato = 0, giaMesi = 0 }: DatiCasalinghe): EsitoCasalinghe {
  const no = (errore: string): EsitoCasalinghe => ({ ok: false, errore, etaPensione: null, mesi: 0, versato: 0, alMese: 0, annua: 0, anniRientro: 0, alLimite: false, mensilePer57: null });
  if (!Number.isFinite(eta) || eta < 16 || eta > 100) return no("Scrivi la tua età in anni: per iscriversi servono almeno 16 anni.");
  if (!(alMese >= 0) || !(giaVersato >= 0) || !(giaMesi >= 0)) return no("Controlla gli importi: scrivi solo numeri, per esempio 50 o 25,82.");
  if (giaMesi > 0 && giaVersato <= 0) return no("Hai scritto dei mesi già accreditati: aggiungi anche quanto hai versato in tutto.");
  eta = Math.floor(eta);
  const a = (u: number) => {
    const anni = Math.max(0, u - eta);
    return { mesi: Math.floor(giaMesi) + mesiAnno(alMese * 12) * anni, versato: cent(giaVersato + alMese * 12 * anni) };
  };
  if (eta >= 65 && giaVersato <= 0) return no("Puoi iscriverti fino a 65 anni, ma non avresti i 5 anni di contributi che servono. Prima di versare chiedi all'INPS se e come puoi completarli.");
  if (a(65).versato <= 0) return no("Scrivi quanto vuoi versare al mese.");
  let scelta = Math.max(65, eta), trovata = false;
  for (let u = Math.max(57, eta); u < 65; u++) {
    const x = a(u);
    if (x.mesi >= MESI_MINIMI && pensioneMese(x.versato, u) >= SOGLIA) { scelta = u; trovata = true; break; }
  }
  const x = a(scelta);
  const mese = pensioneMese(x.versato, scelta);
  return {
    ok: true,
    etaPensione: trovata || x.mesi >= MESI_MINIMI ? scelta : null,
    mesi: x.mesi, versato: x.versato, alMese: mese, annua: cent(mese * 13),
    anniRientro: mese > 0 ? x.versato / (mese * 13) : 0,
    alLimite: eta < scelta && x.mesi >= MESI_MINIMI && x.mesi - mesiAnno(alMese * 12) < MESI_MINIMI,
    mensilePer57: eta < 57 && Math.floor(giaMesi) + 12 * (57 - eta) >= MESI_MINIMI ? Math.max(0, (versatoPerSoglia(57) - giaVersato) / (57 - eta) / 12) : null,
  };
}
