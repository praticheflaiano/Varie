#!/usr/bin/env node
/**
 * Inventario del sito: tutte le pagine (sito/src/pages), i calcolatori (src/data/calcolatori.ts)
 * e gli articoli del blog (content/<categoria>/*.md) con titolo e data di aggiornamento.
 *
 * Regola di Antonio (28/11/2026): prima di proporre o creare una pagina, un articolo o uno strumento
 * nuovo, controllare qui che non esista già; dopo ogni modifica che aggiunge o rinomina pagine,
 * rigenerare il file. Uso (dalla radice del repo):
 *   node sito/scripts/inventario.mjs            -> riscrive docs/inventario-sito.md
 *   node sito/scripts/inventario.mjs assegno    -> stampa solo le righe che contengono "assegno"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pagesDir = path.join(root, "sito/src/pages");
const contentDir = path.join(root, "content");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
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
    const src = fs.readFileSync(f, "utf8");
    return { route, titolo: titoloPagina(src) };
  })
  .filter((p) => !/\.(xml|txt|json)$/.test(p.route))
  .sort((a, b) => a.route.localeCompare(b.route));

const fm = (src, k) => {
  const m = src.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, "m"));
  return m ? m[1] : "";
};
const articoli = fs
  .readdirSync(contentDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
  .flatMap((d) =>
    fs
      .readdirSync(path.join(contentDir, d.name))
      .filter((f) => f.endsWith(".md"))
      .map((f) => {
        const src = fs.readFileSync(path.join(contentDir, d.name, f), "utf8");
        return { cat: d.name, slug: fm(src, "slug"), titolo: fm(src, "title"), agg: fm(src, "last_updated") || fm(src, "date"), stato: fm(src, "status") };
      })
  )
  .filter((a) => a.slug && a.stato === "published")
  .sort((a, b) => a.cat.localeCompare(b.cat) || a.slug.localeCompare(b.slug));

const calc = [...fs.readFileSync(path.join(root, "sito/src/data/calcolatori.ts"), "utf8").matchAll(/nome:\s*"([^"]+)",\s*url:\s*"([^"]+)"/g)].map((m) => ({ nome: m[1], url: m[2] }));

const filtro = process.argv[2]?.toLowerCase();
if (filtro) {
  const righe = [
    ...pagine.map((p) => `PAGINA      ${p.route}  ${p.titolo}`),
    ...calc.map((c) => `CALCOLATORE ${c.url}  ${c.nome}`),
    ...articoli.map((a) => `ARTICOLO    /blog/${a.slug}  ${a.titolo}  [${a.cat}, agg. ${a.agg}]`),
  ].filter((r) => r.toLowerCase().includes(filtro));
  console.log(righe.join("\n") || `Niente per "${filtro}": controlla anche con parole simili prima di creare.`);
  process.exit(0);
}

const out = [
  "# Inventario del sito praticheflaiano.it",
  "",
  `Generato da \`node sito/scripts/inventario.mjs\` il ${new Date().toISOString().slice(0, 10)}. Non modificare a mano: rigenerare.`,
  "Regola (Antonio, 28/11/2026): prima di creare una pagina, un articolo o uno strumento, cercare qui (o `node sito/scripts/inventario.mjs <parola>`) che non esista già.",
  "",
  `## Calcolatori (${calc.length})`,
  ...calc.map((c) => `- ${c.url} — ${c.nome}`),
  "",
  `## Pagine (${pagine.length})`,
  ...pagine.map((p) => `- ${p.route}${p.titolo ? " — " + p.titolo : ""}`),
  "",
  `## Articoli pubblicati (${articoli.length})`,
];
let cat = "";
for (const a of articoli) {
  if (a.cat !== cat) { cat = a.cat; out.push("", `### ${cat}`); }
  out.push(`- /blog/${a.slug} — ${a.titolo} (agg. ${a.agg})`);
}
fs.writeFileSync(path.join(root, "docs/inventario-sito.md"), out.join("\n") + "\n");
console.log(`docs/inventario-sito.md: ${calc.length} calcolatori, ${pagine.length} pagine, ${articoli.length} articoli`);
