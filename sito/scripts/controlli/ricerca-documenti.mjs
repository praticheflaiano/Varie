// Prove della barra di ricerca dei documenti online: node scripts/controlli/ricerca-documenti.mjs (da sito/).
import { cerca, perStatistiche, VOCI } from "../../src/data/ricerca-documenti.mjs";
const prove = [
  ["visura catastale storica", "Visura catastale storica di un immobile"], ["visure catastali", "Visura catastale di un immobile"],
  ["VISURA CATASTLE", "Visura catastale di un immobile"], ["mi serve la planimetria", "Planimetria catastale"], ["piantina casa", "Planimetria catastale"],
  ["targa", "Visura PRA per targa"], ["fermo amministrativo", "Visura PRA per targa"], ["bollo auto", "Visura bolli auto"], ["auto intestate", "Veicoli intestati a una persona (PRA)"],
  ["visura camerale srl", "Visura camerale ordinaria: srl e spa"], ["camerale storica snc", "Visura camerale storica: snc e sas"], ["ipoteca", "Ispezione ipotecaria per persona"],
  ["ipoteche casa", "Ispezione ipotecaria per persona"], ["protesti", "Visura protesti"], ["crif", "Centrale Rischi Banca d'Italia"], ["bilancio", "Bilancio di un'impresa"],
  ["case intestate", "Ricerca nazionale immobili"], ["visura storica persona", "Visura catastale storica di una persona"], ["estratto mappa", "Estratto di mappa catastale"],
];
let errori = 0;
for (const [t, atteso] of prove) {
  const r = cerca(t).trovate.map((v) => v.nome);
  if (r[0] !== atteso) { errori++; console.log(`NO  "${t}": ${r.slice(0, 3).join(" | ") || "niente"} (atteso: ${atteso})`); }
}
if (cerca("passaporto").trovate.length || cerca("   ").trovate.length) { errori++; console.log("NO  una parola estranea trova qualcosa"); }
for (const [t, atteso] of [["visura catastale RSSMRA80A01H501U", "visura-catastale-altro"], ["mario rossi via roma 12", "altro"], ["AB123CD", "altro"], ["durc", "durc"], ["mario.rossi@example.com", "altro"]]) {
  if (perStatistiche(t) !== atteso) { errori++; console.log(`NO  statistiche "${t}": ${perStatistiche(t)} (atteso: ${atteso})`); }
}
console.log(errori ? `${errori} errori` : `Ricerca documenti: OK (${prove.length + 1} prove, ${VOCI.length} voci)`);
process.exit(errori ? 1 : 0);
