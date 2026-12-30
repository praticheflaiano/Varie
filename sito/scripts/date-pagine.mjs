#!/usr/bin/env node
// Date vere di ultima modifica delle pagine, per il lastmod della sitemap (astro.config.mjs).
// Riscrive sito/src/data/date-pagine.json { "/percorso": "AAAA-MM-GG" } dalla storia di git:
// data più recente tra il file della pagina e i componenti/dati che usa solo lei (o poche altre).
// I pezzi condivisi da tante pagine (menu, piè di pagina, consts.ts…) non contano: non cambiano il contenuto.
// Gli articoli non sono qui: la loro data è last_updated nel frontmatter.
// La build di produzione non ha git: lì il file resta com'è, quindi va messo nel commit insieme alla modifica.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = path.join(ROOT, "sito/src");
const PAGES = path.join(SRC, "pages");
const OUT = path.join(SRC, "data/date-pagine.json");
const MAX_PAGINE = 3; // un pezzo usato da più pagine di così è "condiviso" e non cambia la data

const git = (...a) => execFileSync("git", ["-c", "core.quotepath=off", ...a], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
try {
  const top = fs.realpathSync(git("rev-parse", "--show-toplevel").trim());
  if (top !== fs.realpathSync(ROOT) || git("rev-parse", "--is-shallow-repository").trim() !== "false") throw 0;
} catch {
  console.log("date-pagine: niente storia di git completa, tengo il file che c'è");
  process.exit(0);
}

// data dell'ultimo commit di ogni file; i file modificati e non ancora nel commit valgono oggi
const dataFile = new Map();
let giorno = "";
for (const r of git("log", "--format=@%cs", "--name-only", "--", "sito/src").split("\n")) {
  if (r.startsWith("@")) giorno = r.slice(1);
  else if (r && !dataFile.has(r)) dataFile.set(r, giorno);
}
const oggi = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(new Date());
for (const r of git("status", "--porcelain", "-uall", "--", "sito/src").split("\n").filter(Boolean)) dataFile.set(r.slice(3).split(" -> ").pop(), oggi);

const EXT = ["", ".ts", ".tsx", ".mjs", ".js", ".astro", ".svelte", ".json", "/index.ts", "/index.tsx"];
function risolvi(da, spec) {
  const base = spec.startsWith("@/") ? path.join(SRC, spec.slice(2)) : spec.startsWith("~/") ? path.join(SRC, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(da), spec) : null;
  if (!base) return null;
  return EXT.map((e) => base + e).find((p) => fs.existsSync(p) && fs.statSync(p).isFile()) || null;
}
const cache = new Map();
function importi(f) {
  if (!cache.has(f)) {
    const t = /\.(astro|svelte|tsx?|mjs|js)$/.test(f) ? fs.readFileSync(f, "utf8") : "";
    cache.set(f, [...t.matchAll(/(?:from\s*|import\s*\(?\s*)["']([^"']+)["']/g)].map((m) => risolvi(f, m[1])).filter(Boolean));
  }
  return cache.get(f);
}
function usati(f) {
  const visti = new Set(), coda = [f];
  while (coda.length) for (const i of importi(coda.pop())) if (!visti.has(i) && i !== OUT) { visti.add(i); coda.push(i); }
  return visti;
}

const pagine = fs.readdirSync(PAGES, { recursive: true }).map(String).filter((f) => f.endsWith(".astro")).map((f) => path.join(PAGES, f)).sort();
const usi = new Map(pagine.map((p) => [p, usati(p)]));
const quante = new Map();
for (const s of usi.values()) for (const f of s) quante.set(f, (quante.get(f) || 0) + 1);

const date = {};
for (const p of pagine) {
  const url = "/" + path.relative(PAGES, p).replace(/\.astro$/, "").replace(/(^|\/)index$/, "");
  const file = [p, ...[...usi.get(p)].filter((f) => quante.get(f) <= MAX_PAGINE)];
  const d = file.map((f) => dataFile.get(path.relative(ROOT, f))).filter(Boolean).sort().pop();
  if (d) date[url] = d;
}
const nuovo = JSON.stringify(date, null, 2) + "\n";
if (!fs.existsSync(OUT) || fs.readFileSync(OUT, "utf8") !== nuovo) fs.writeFileSync(OUT, nuovo);
console.log(`date-pagine: ${Object.keys(date).length} pagine`);
