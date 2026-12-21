/**
 * Stima della somma aggiuntiva (somma non imponibile) su NASpI, disoccupazione agricola e cassa integrazione
 * (pagina /calcolo-somma-aggiuntiva-naspi, 21/12/2026; richiesta di Antonio: "tutti i calcolatori che servono").
 *
 * Regole dalle fonti ufficiali, le stesse dell'articolo /blog/somma-non-imponibile-naspi-cassa-integrazione-2026:
 * - Legge 30 dicembre 2024, n. 207, art. 1, comma 4: reddito complessivo non oltre 20.000 €; percentuale del reddito di
 *   lavoro dipendente: 7,1% fino a 8.500 €, 5,3% oltre 8.500 e fino a 15.000 €, 4,8% oltre 15.000 e fino a 20.000 €.
 * - Agenzia delle Entrate, circolare 4/E del 16/05/2025: il reddito si rapporta all'anno ("reddito annuale teorico")
 *   solo per trovare la fascia; la percentuale si applica a quanto ricevuto davvero (esempio: 2.000 € in 62 giorni →
 *   11.774 € → 5,3% → 106 €).
 * - INPS, messaggio n. 3649 del 10/11/2026: si applica a NASpI (e ASpI, MiniASpI, disoccupazione ordinaria), DS AGR,
 *   cassa integrazione (CIGO, CIGS, in deroga, CISOA) e assegni dei Fondi di solidarietà e del FIS pagati
 *   direttamente dall'INPS; esclusi DIS-COLL, autonomi, ISCRO, TFR, anticipo NASpI. Arretrati dal 1° gennaio 2026.
 * Scelta del calcolatore (come gli esempi dell'articolo): reddito annuale teorico = importo mensile × 12, senza altri
 * redditi. L'INPS fa il calcolo ufficiale ogni mese con i dati veri. Ricontrollare ogni gennaio (riga in
 * docs/aggiornamenti-programmati.md): le percentuali sono della legge 207/2024, non di un solo anno.
 */

export const FASCE = [
  { fino: 8500, perc: 7.1 },
  { fino: 15000, perc: 5.3 },
  { fino: 20000, perc: 4.8 },
] as const;
export const LIMITE = 20000;
export const AGGIORNATO_SOMMA = "21/12/2026";

export type Prestazione = "naspi" | "dsagr" | "cig" | "fis" | "cig-azienda" | "dis-coll" | "iscro" | "anticipo";

/** Prestazioni escluse o non automatiche, con il motivo da mostrare. */
export const NON_SPETTA: Partial<Record<Prestazione, string>> = {
  "dis-coll": "La DIS-COLL è esclusa dal messaggio INPS n. 3649/2026.",
  iscro: "L'ISCRO è esclusa dal messaggio INPS n. 3649/2026.",
  anticipo: "L'anticipo della NASpI per avviare un'attività è escluso dal messaggio INPS n. 3649/2026.",
  "cig-azienda": "Se la cassa integrazione te la anticipa l'azienda in busta paga, il messaggio INPS non prevede la somma in automatico: chiedi al tuo datore di lavoro.",
};

export interface Risultato {
  spetta: boolean;
  motivo?: string;
  annuo: number;
  perc: number;
  alMese: number;
  totale: number;
}

const tondo = (n: number) => Math.round(n * 100) / 100;

export function calcolaSomma(p: { prestazione: Prestazione; mensile: number; mesi: number }): Risultato {
  const annuo = tondo(p.mensile * 12);
  const escl = NON_SPETTA[p.prestazione];
  if (escl) return { spetta: false, motivo: escl, annuo, perc: 0, alMese: 0, totale: 0 };
  if (!(p.mensile > 0) || !(p.mesi >= 1)) return { spetta: false, motivo: "Scrivi l'importo lordo al mese e i mesi.", annuo, perc: 0, alMese: 0, totale: 0 };
  const fascia = FASCE.find((f) => annuo <= f.fino);
  if (!fascia) return { spetta: false, motivo: `Rapportato all'anno il reddito è di oltre ${LIMITE.toLocaleString("it-IT")} €: la somma non spetta.`, annuo, perc: 0, alMese: 0, totale: 0 };
  const alMese = tondo(p.mensile * fascia.perc / 100);
  return { spetta: true, annuo, perc: fascia.perc, alMese, totale: tondo(alMese * Math.min(12, Math.round(p.mesi))) };
}
