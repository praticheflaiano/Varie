/**
 * Cosa spetta in base alla percentuale di invalidità civile (adulti in età da lavoro), usato da /calcolo-percentuale-invalidita.
 * Verificato il 29/11/2026. Ogni soglia ha la sua fonte; gli importi e i limiti di reddito cambiano ogni anno (gennaio:
 * circolare INPS sul rinnovo delle prestazioni, riga in docs/aggiornamenti-programmati.md).
 * Età: dal 2027 l'assegno sociale sostitutivo parte a 67 anni e 1 mese (circolare 134/2026, par. 10.3).
 * Importi 2027 (31/12/2026): INPS, circolare n. 134 del 30/12/2026, par. 3.2 e allegato 2, tabella M.3 (p. 42 del PDF):
 * assegno mensile e pensione di inabilità 351,62 € (2026: 340,71), limite assegno 6.039,54 € (2026: 5.852,21),
 * limite pensione di inabilità 20.370,06 € (2026: 20.029,55). Valori con la perequazione provvisoria 2027 (par. 1.3).
 *   https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/12/Circolare_16459/Allegati/18149_Circolare-numero-134-del-30-12-2026_Allegato-n-2.pdf
 *
 * Fonti:
 * - INPS, scheda "Assegno mensile di assistenza" (aggiornata al 2/11/2026; valori 2026 della scheda): invalidità dal 74% al 99%, 18-67 anni,
 *   reddito personale 2026 fino a 5.852,21 €, 340,71 € al mese; il lavoro è ammesso se il reddito resta sotto il limite.
 * - INPS, scheda "Pensione di inabilità agli invalidi civili" (aggiornata al 20/07/2026; valori 2026 della scheda): 100%, 18-67 anni,
 *   reddito personale 2026 fino a 20.029,55 €, 340,71 € per 13 mensilità.
 * - INPS, scheda "Benefici in favore dei lavoratori sordomuti e invalidi" (aggiornata al 31/07/2025), L. 388/2000 art. 80 c. 3:
 *   invalidità superiore al 74%, due mesi di contribuzione figurativa per ogni anno di lavoro, massimo cinque anni.
 * - Esenzione ticket dal 67% (codice C03 dal 67% al 99%, C01/C02 al 100%): DM Sanità 1 febbraio 1991, art. 6, c. 1, lett. d)
 *   (GU n. 32 del 7/2/1991); codici nazionali dal DM MEF 17/3/2008; articolo del sito /blog/esenzione-ticket-invalidita-104-lazio-codici.
 * - L. 12 marzo 1999, n. 68, art. 1, c. 1, lett. a) e art. 8, c. 1: collocamento mirato per invalidi civili con riduzione della
 *   capacità lavorativa superiore al 45%, iscrizione per chi è disoccupato.
 * - D.Lgs. 18 luglio 2011, n. 119, art. 7: lavoratori dipendenti con invalidità superiore al 50%, congedo per cure connesse
 *   all'infermità invalidante fino a 30 giorni l'anno anche frazionati, su richiesta del medico del SSN.
 * - L. 30 marzo 1971, n. 118, art. 2: invalido civile = riduzione permanente della capacità lavorativa non inferiore a un terzo.
 * - INPS, scheda Indennità di accompagnamento agli invalidi civili (aggiornata al 20/07/2026), L. 11 febbraio 1980, n. 18:
 *   100% e impossibilità di camminare senza l'aiuto permanente di un accompagnatore o di compiere gli atti quotidiani senza
 *   assistenza continua; spetta indipendentemente dal reddito e dall'età.
 * - Assegno mensile: per l'art. 12-ter del D.L. 146/2021 (inserito dalla L. 215/2021, GU n. 301 del 20/12/2021) il requisito
 *   dell'inattività "deve intendersi soddisfatto" se l'invalido lavora con un reddito inferiore al limite dell'assegno
 *   (revisione dei fatti del 30/11/2026 sulla guida delle soglie, testo dell'articolo letto sulla GU).
 * Revisione dei fatti del 29/11/2026: reviews/2026-11-29-fatti-calcolo-percentuale-invalidita.md.
 */

export const BENEFICI_AGGIORNATO = "31 dicembre 2026";

export interface Beneficio {
  /** Percentuale minima (compresa). */
  da: number;
  /** Percentuale massima (compresa); 100 se non c'è un tetto. */
  a: number;
  titolo: string;
  testo: string;
}

export const BENEFICI: Beneficio[] = [
  { da: 34, a: 100, titolo: "Riconoscimento di invalido civile", testo: "Dal 34% (almeno un terzo di riduzione della capacità di lavoro) sei invalido civile per la legge." },
  { da: 46, a: 100, titolo: "Collocamento mirato", testo: "Oltre il 45%, se sei disoccupato, puoi iscriverti alle liste del collocamento mirato (legge 68/1999), per un lavoro nelle quote riservate." },
  { da: 51, a: 100, titolo: "Congedo per cure", testo: "Oltre il 50%, se sei lavoratore dipendente, hai fino a 30 giorni l'anno (anche frazionati) di congedo per cure legate all'invalidità, con la richiesta del medico del Servizio sanitario." },
  { da: 67, a: 100, titolo: "Esenzione dal ticket", testo: "Dal 67% non paghi il ticket su visite ed esami: codice C03 dal 67% al 99%, C01 o C02 al 100%." },
  { da: 74, a: 99, titolo: "Assegno mensile di assistenza", testo: "Dal 74% al 99%, dai 18 anni fino all'età dell'assegno sociale (67 anni e 1 mese dal 2027), con reddito personale 2027 fino a 6.039,54 €: 351,62 € al mese per 13 mensilità (importo 2027). Puoi anche lavorare, se il reddito resta sotto quel limite (art. 12-ter del decreto-legge 146/2021)." },
  { da: 75, a: 100, titolo: "Due mesi di contributi in più ogni anno", testo: "Oltre il 74%, se lavori, puoi chiedere due mesi di contributi figurativi per ogni anno di lavoro, fino a un massimo di cinque anni in più. Servono per arrivare prima alla pensione; sull'importo contano solo nella parte calcolata con il sistema retributivo." },
  { da: 100, a: 100, titolo: "Pensione di inabilità", testo: "Al 100%, dai 18 anni fino all'età dell'assegno sociale (67 anni e 1 mese dal 2027), con reddito 2027 fino a 20.370,06 €: 351,62 € al mese per 13 mensilità (importo 2027)." },
  { da: 100, a: 100, titolo: "Indennità di accompagnamento (se ne hai i requisiti)", testo: "Serve il 100% e in più non riuscire a camminare senza l'aiuto permanente di un accompagnatore o a fare gli atti quotidiani senza assistenza continua. Non dipende dal reddito né dall'età." },
];

export function beneficiPer(percentuale: number): Beneficio[] {
  return BENEFICI.filter((b) => percentuale >= b.da && percentuale <= b.a);
}
