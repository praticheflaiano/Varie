#!/usr/bin/env node
/**
 * Controllo di accessibilità con axe-core sulle pagine indicate, a 390 e 1366 px di larghezza.
 * Uso (dalla cartella sito/): `npm run axe -- / /prezzi` oppure `node scripts/controlli/axe.mjs / /prezzi`.
 * Base: variabile SITO_BASE (predefinita http://localhost:4321, cioè `npm run dev`); per una build:
 *   python3 -m http.server 4411 -d dist &   poi   SITO_BASE=http://localhost:4411 npm run axe -- /prezzi
 * Regole axe: wcag2a, wcag2aa, wcag21aa, wcag22aa, best-practice. Stampa "OK" per ogni pagina e larghezza
 * oppure gli errori con i primi elementi coinvolti; esce con codice 1 se c'è almeno un errore.
 * axe-core è una devDependency del sito (versione esatta); Playwright è quello del sistema (vedi _comune.mjs).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { caricaPlaywright, pagineDaArgomenti, apri, BASE } from "./_comune.mjs";

const REGOLE = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"];
const LARGHEZZE = [
  { width: 390, height: 844 },
  { width: 1366, height: 900 },
];

const sito = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const fileAxe = path.join(sito, "node_modules/axe-core/axe.min.js");
if (!fs.existsSync(fileAxe)) {
  console.error(`Manca ${path.relative(process.cwd(), fileAxe)}: esegui "npm install" nella cartella sito/.`);
  process.exit(2);
}
const axeSrc = fs.readFileSync(fileAxe, "utf8");

const pagine = pagineDaArgomenti(`Uso: npm run axe -- /pagina1 /pagina2   (base: SITO_BASE, ora ${BASE})`);
const { chromium } = caricaPlaywright();

let errori = 0;
const browser = await chromium.launch();
try {
  for (const viewport of LARGHEZZE) {
    const pagina = await browser.newPage({ viewport });
    for (const p of pagine) {
      try {
        await apri(pagina, p.url);
        await pagina.addScriptTag({ content: axeSrc });
        const r = await pagina.evaluate(async (regole) => {
          // eslint-disable-next-line no-undef
          const ris = await axe.run(document, { runOnly: { type: "tag", values: regole } });
          return ris.violations.map((v) => ({ id: v.id, impatto: v.impact, n: v.nodes.length, dove: v.nodes.slice(0, 3).map((n) => n.target.join(" ")), aiuto: v.help }));
        }, REGOLE);
        if (!r.length) {
          console.log(`${viewport.width} ${p.nome} OK`);
          continue;
        }
        errori += r.length;
        console.log(`${viewport.width} ${p.nome} ${r.length} errori`);
        for (const v of r) console.log(`  - ${v.id} (${v.impatto}) x${v.n}: ${v.aiuto}\n      ${v.dove.join("\n      ")}`);
      } catch (e) {
        errori++;
        console.log(`${viewport.width} ${p.nome} NON CONTROLLATA: ${e.message.split("\n")[0]}`);
      }
    }
    await pagina.close();
  }
} finally {
  await browser.close();
}

if (errori) {
  console.log(`\nRisultato: ${errori} problemi. Correggili e rilancia il controllo.`);
  process.exit(1);
}
console.log(`\nRisultato: OK (${pagine.length} pagine x ${LARGHEZZE.length} larghezze, regole ${REGOLE.join(", ")}).`);
