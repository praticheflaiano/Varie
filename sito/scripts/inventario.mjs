#!/usr/bin/env node
/**
 * Inventario del sito: tutte le pagine (sito/src/pages), i calcolatori (src/data/calcolatori.ts)
 * e gli articoli online del blog (content/<categoria>/*.md con status published o ready) con titolo e data di aggiornamento.
 *
 * Regola di Antonio (28/11/2026): prima di proporre o creare una pagina, un articolo o uno strumento
 * nuovo, controllare qui che non esista già; dopo ogni modifica che aggiunge o rinomina pagine,
 * rigenerare il file (lo fa anche `npm run build`, nel prebuild). Uso (dalla radice del repo):
 *   node sito/scripts/inventario.mjs            -> riscrive docs/inventario-sito.md (solo se cambia qualcosa oltre la data)
 *   node sito/scripts/inventario.mjs assegno    -> stampa solo le righe che contengono "assegno"
 * Non esce mai con errore per un file o una cartella mancante: avvisa, non riscrive l'elenco e va avanti (non deve fermare la build).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pagesDir = path.join(root, "sito/src/pages");
const contentDir = path.join(root, "content");
const calcFile = path.join(root, "sito/src/data/calcolatori.ts");
const outFile = path.join(root, "docs/inventario-sito.md");
// Stati visibili in produzione: gli stessi di PUBLIC_STATUS in sito/src/utils/articles.ts.
const STATI_ONLINE = new Set(["published", "ready"]);
const avvisi = [];

function walk(dir) {
  if (!fs.existsSync(dir)) { avvisi.push(`manca ${path.relative(root, dir)}`); return []; }
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

function leggi(f) {
  try { return fs.readFileSync(f, "utf8"); } catch { avvisi.push(`non leggo ${path.relative(root, f)}`); return ""; }
}

function titoloPagina(src) {
  const m =
    src.match(/\btitle=\{?["'`]([^"'`]+)["'`]/) ||
    src.match(/\bh1=\{?["'`]([^"'`]+)["'`]/) ||
    src.match(/<h1[^>]*>([^<]+)</);
  return m ? m[1].trim() : "";
}

const pagine = walk(pagesDir)
  .filter((f) => /\.(astro|md|ts)$/.test(f) && !f.includes("/api/"))
  .map((f) => {
    let route = "/" + path.relative(pagesDir, f).replace(/\.(astro|md|ts)$/, "").replace(/(^|\/)index$/, "");
    if (route.endsWith("/") && route !== "/") route = route.slice(0, -1);
    return { route, titolo: titoloPagina(leggi(f)) };
  })
  .filter((p) => !/\.(xml|txt|json)$/.test(p.route))
  .sort((a, b) => a.route.localeCompare(b.route));

const fm = (src, k) => {
  const m = src.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, "m"));
  return m ? m[1] : "";
};
const cartelle = fs.existsSync(contentDir)
  ? fs.readdirSync(contentDir, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_"))
  : (avvisi.push("manca content/"), []);
const articoli = cartelle
  .flatMap((d) =>
    fs
      .readdirSync(path.join(contentDir, d.name))
      .filter((f) => f.endsWith(".md"))
      .map((f) => {
        const src = leggi(path.join(contentDir, d.name, f));
        return { cat: d.name, slug: fm(src, "slug"), titolo: fm(src, "title"), agg: fm(src, "last_updated") || fm(src, "date"), stato: fm(src, "status") };
      })
  )
  .filter((a) => a.slug && STATI_ONLINE.has(a.stato))
  .sort((a, b) => a.cat.localeCompare(b.cat) || a.slug.localeCompare(b.slug));

const calc = fs.existsSync(calcFile)
  ? [...leggi(calcFile).matchAll(/nome:\s*"([^"]+)",\s*url:\s*"([^"]+)"/g)].map((m) => ({ nome: m[1], url: m[2] }))
  : (avvisi.push("manca sito/src/data/calcolatori.ts"), []);

for (const a of avvisi) console.error(`inventario: attenzione, ${a}`);

const filtro = process.argv.slice(2).find((a) => !a.startsWith("--"))?.toLowerCase();
if (filtro) {
  const righe = [
    ...pagine.map((p) => `PAGINA      ${p.route}  ${p.titolo}`),
    ...calc.map((c) => `CALCOLATORE ${c.url}  ${c.nome}`),
    ...articoli.map((a) => `ARTICOLO    /blog/${a.slug}  ${a.titolo}  [${a.cat}, agg. ${a.agg}${a.stato === "ready" ? ", ready" : ""}]`),
  ].filter((r) => r.toLowerCase().includes(filtro));
  console.log(righe.join("\n") || `Niente per "${filtro}": controlla anche con parole simili prima di creare.`);
  process.exit(0);
}

const riga2 = `Generato da \`node sito/scripts/inventario.mjs\` il ${new Date().toISOString().slice(0, 10)}. Non modificare a mano: rigenerare.`;
const out = [
  "# Inventario del sito praticheflaiano.it",
  "",
  riga2,
  "Regola (Antonio, 28/11/2026): prima di creare una pagina, un articolo o uno strumento, cercare qui (o `node sito/scripts/inventario.mjs <parola>`) che non esista già.",
  "",
  `## Calcolatori (${calc.length})`,
  ...calc.map((c) => `- ${c.url} — ${c.nome}`),
  "",
  `## Pagine (${pagine.length})`,
  ...pagine.map((p) => `- ${p.route}${p.titolo ? " — " + p.titolo : ""}`),
  "",
  `## Articoli online (${articoli.length}, status published o ready)`,
];
let cat = "";
for (const a of articoli) {
  if (a.cat !== cat) { cat = a.cat; out.push("", `### ${cat}`); }
  out.push(`- /blog/${a.slug} — ${a.titolo} (agg. ${a.agg}${a.stato === "ready" ? ", ready" : ""})`);
}
const testo = out.join("\n") + "\n";

// Riscrive solo se cambia qualcosa oltre alla riga con la data: niente modifiche inutili a ogni build.
const senzaData = (t) => t.split("\n").filter((r) => !r.startsWith("Generato da ")).join("\n");
try {
  const prima = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : "";
  const sintesi = `${calc.length} calcolatori, ${pagine.length} pagine, ${articoli.length} articoli`;
  if (avvisi.length) {
    console.error(`inventario: docs/inventario-sito.md NON riscritto (mancano file: un elenco incompleto cancellerebbe quello buono)`);
  } else if (senzaData(prima) === senzaData(testo)) {
    console.log(`docs/inventario-sito.md già aggiornato: ${sintesi}`);
  } else {
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, testo);
    console.log(`docs/inventario-sito.md: ${sintesi}`);
  }
} catch (e) {
  console.error(`inventario: docs/inventario-sito.md non scritto (${e.message})`);
}
