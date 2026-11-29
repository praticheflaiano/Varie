/**
 * Cosa spetta in base alla percentuale di invalidità civile (adulti in età da lavoro), usato da /calcolo-percentuale-invalidita.
 * Verificato il 29/11/2026. Ogni soglia ha la sua fonte; gli importi e i limiti di reddito cambiano ogni anno (gennaio:
 * circolare INPS sul rinnovo delle prestazioni, riga in docs/aggiornamenti-programmati.md).
 *
 * Fonti:
 * - INPS, scheda "Assegno mensile di assistenza" (aggiornata al 2/11/2026): invalidità dal 74% al 99%, 18-67 anni,
 *   nessuna attività lavorativa, reddito personale 2026 fino a 5.852,21 €, 340,71 € al mese.
 * - INPS, scheda "Pensione di inabilità agli invalidi civili" (aggiornata al 20/07/2026): 100%, 18-67 anni,
 *   reddito personale 2026 fino a 20.029,55 €, 340,71 € per 13 mensilità.
 * - INPS, scheda "Benefici in favore dei lavoratori sordomuti e invalidi" (aggiornata al 31/07/2025), L. 388/2000 art. 80 c. 3:
 *   invalidità superiore al 74%, due mesi di contribuzione figurativa per ogni anno di lavoro, massimo cinque anni.
 * - Esenzione ticket dal 67% (codice C03 dal 67% al 99%, C01/C02 al 100%): articolo del sito
 *   /blog/esenzione-ticket-invalidita-104-lazio-codici, con le sue fonti.
 * - L. 12 marzo 1999, n. 68, art. 1, c. 1, lett. a): collocamento mirato per invalidi civili con riduzione della capacità
 *   lavorativa superiore al 45%.
 * - D.Lgs. 18 luglio 2011, n. 119, art. 7: congedo per cure fino a 30 giorni l'anno per invalidità superiore al 50%.
 * - L. 30 marzo 1971, n. 118, art. 2: invalido civile = riduzione permanente della capacità lavorativa non inferiore a un terzo.
 * - Indennità di accompagnamento (L. 11 febbraio 1980, n. 18): serve l'invalidità totale (100%) e in più l'impossibilità di
 *   camminare senza un accompagnatore o di compiere da soli gli atti quotidiani: non dipende solo dalla percentuale.
 */

export const BENEFICI_AGGIORNATO = "29 novembre 2026";

export interface Beneficio {
  /** Percentuale minima (compresa). */
  da: number;
  /** Percentuale massima (compresa); 100 se non c'è un tetto. */
  a: number;
  titolo: string;
  testo: string;
}

export const BENEFICI: Beneficio[] = [
  { da: 34, a: 100, titolo: "Riconoscimento di invalido civile", testo: "Dal 34% (almeno un terzo di riduzione della capacità di lavoro) sei invalido civile per la legge. Sotto, il riconoscimento non dà benefici." },
  { da: 46, a: 100, titolo: "Collocamento mirato", testo: "Oltre il 45% puoi iscriverti alle liste del collocamento mirato (legge 68/1999), per un lavoro nelle quote riservate." },
  { da: 51, a: 100, titolo: "Congedo per cure", testo: "Oltre il 50%, se lavori, hai fino a 30 giorni l'anno di congedo per cure legate all'invalidità." },
  { da: 67, a: 100, titolo: "Esenzione dal ticket", testo: "Dal 67% non paghi il ticket su visite ed esami: codice C03 dal 67% al 99%, C01 o C02 al 100%." },
  { da: 74, a: 99, titolo: "Assegno mensile di assistenza", testo: "Dal 74% al 99%, tra 18 e 67 anni, se non lavori e il tuo reddito 2026 non supera 5.852,21 €: 340,71 € al mese (importo 2026)." },
  { da: 75, a: 100, titolo: "Due mesi di contributi in più ogni anno", testo: "Oltre il 74%, se lavori, ogni anno di lavoro vale due mesi di contributi in più per la pensione, fino a cinque anni." },
  { da: 100, a: 100, titolo: "Pensione di inabilità", testo: "Al 100%, tra 18 e 67 anni, con reddito 2026 fino a 20.029,55 €: 340,71 € al mese per 13 mensilità (importo 2026)." },
  { da: 100, a: 100, titolo: "Indennità di accompagnamento (se ne hai i requisiti)", testo: "Serve il 100% e in più non riuscire a camminare senza un accompagnatore o a fare da solo gli atti quotidiani. Non dipende dal reddito." },
];

export function beneficiPer(percentuale: number): Beneficio[] {
  return BENEFICI.filter((b) => percentuale >= b.da && percentuale <= b.a);
}
