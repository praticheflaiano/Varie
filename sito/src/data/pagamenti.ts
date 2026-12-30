/**
 * Banner "Prossimi pagamenti INPS" (home e articoli) e mese principale della pagina /pagamenti-inps.
 * AGGIORNAMENTO MENSILE: insieme ai mesi di sito/src/pages/pagamenti-inps.astro, aggiornare qui PAG_MESE e PAG_DATE.
 * Solo date già confermate dall'INPS (le stesse fonti della pagina).
 * Il banner mostra da solo le prime 3 date non ancora passate (si ricalcola nel browser del visitatore ogni giorno):
 * se tutte le date sono passate, mostra solo l'invito alla pagina. Così non resta mai una data vecchia.
 */
export const PAG_MESE = "gennaio 2027";

/** da = giorno usato per l'ordine; fino = ultimo giorno in cui la voce è utile (AAAA-MM-GG). */
export const PAG_DATE: { cosa: string; quando: string; da: string; fino: string }[] = [
  { cosa: "Assegno Unico, nuove domande", quando: "ultima settimana di dicembre", da: "2026-12-24", fino: "2026-12-31" },
  { cosa: "Pensioni (Poste)", quando: "4 gennaio", da: "2027-01-04", fino: "2027-01-04" },
  { cosa: "Pensioni (banche)", quando: "5 gennaio", da: "2027-01-05", fino: "2027-01-05" },
  { cosa: "Assegno Unico", quando: "dal 18 al 20 gennaio", da: "2027-01-18", fino: "2027-01-20" },
  { cosa: "Assegno Unico, nuove domande", quando: "ultima settimana di gennaio", da: "2027-01-25", fino: "2027-01-31" },
  { cosa: "Pensioni", quando: "1° febbraio", da: "2027-02-01", fino: "2027-02-01" },
  { cosa: "Assegno Unico", quando: "dal 18 al 22 febbraio", da: "2027-02-18", fino: "2027-02-22" },
];

/** Categorie degli articoli in cui compare il banner compatto. */
export const PAG_CATEGORIE = ["pensioni", "assegno-unico", "isee-dsu", "naspi-disoccupazione", "red-invciv-accas", "invalidita-civile"];

export function prossimiPagamenti(oggi = new Date(), quanti = 3) {
  const g = oggi.toISOString().slice(0, 10);
  return PAG_DATE.filter((p) => p.fino >= g).sort((a, b) => a.da.localeCompare(b.da)).slice(0, quanti);
}
