#!/usr/bin/env node
/**
 * Mappa del codice: una riga "percorso — scopo" per ogni file di sito/src, sito/api, sito/scripts e scripts/,
 * raggruppata per cartella. Lo scopo è la prima frase del commento in testa al file
 * (/** ... *\/, // ..., <!-- ... -->, # ..., """docstring""", commento nel frontmatter .astro).
 *
 * Regola (28/11/2026): ogni file nuovo nasce con un commento di testa di una riga (a cosa serve, dove si usa);
 * dopo aver aggiunto, rinominato o tolto file rigenerare la mappa. Uso (dalla radice del repo):
 *   node sito/scripts/mappa-codice.mjs           -> riscrive docs/mappa-codice.md
 *   node sito/scripts/mappa-codice.mjs naspi     -> stampa solo le righe che contengono "naspi"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RADICI = ["sito/src", "sito/api", "sito/scripts", "scripts"];
const SALTA_DIR = new Set(["node_modules", "__pycache__", "dist", ".astro", ".content-mirror", "fonts"]);
const ESTENSIONI = /\.(astro|ts|tsx|js|mjs|cjs|svelte|css|py|html|json|md|sh)$/;
const SENZA = "(senza descrizione)";

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".") || SALTA_DIR.has(e.name)) return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : ESTENSIONI.test(e.name) ? [p] : [];
  });
}

// Righe che possono stare prima del commento di testa: vuote, import, direttive.
const PREAMBOLO = /^\s*($|import\b|export \* from|["']use (strict|client)["'];?$|\/\/\s*@ts-|\/\/\/\s*<reference|#!|\/\/\s*eslint-|@import\b|@charset\b|@tailwind\b)/;

/** Primo commento di un sorgente JS/TS/CSS, saltando import e direttive. */
function commentoJs(src) {
  const righe = src.split("\n");
  let i = 0;
  let inImport = false;
  for (; i < righe.length; i++) {
    const r = righe[i];
    if (inImport) { if (/\bfrom\b|;\s*$/.test(r)) inImport = false; continue; }
    if (/^\s*(\/\*|\/\/)/.test(r) && !/^\s*\/\/\s*@ts-|^\s*\/\/\/\s*<reference|^\s*\/\/\s*eslint-/.test(r)) break;
    if (!PREAMBOLO.test(r)) return "";
    if (/^\s*import\b/.test(r) && !/\bfrom\b|;\s*$|^\s*import\s+["']/.test(r)) inImport = true;
  }
  if (i >= righe.length) return "";
  if (/^\s*\/\*/.test(righe[i])) {
    const inizio = src.indexOf("/*", righe.slice(0, i).join("\n").length);
    const fine = src.indexOf("*/", inizio);
    const blocco = src.slice(inizio, fine < 0 ? undefined : fine);
    return blocco.replace(/^\/\*+/, "").split("\n").map((r) => r.replace(/^\s*\*+ ?/, "")).join("\n");
  }
  const out = [];
  for (; i < righe.length && /^\s*\/\//.test(righe[i]); i++) out.push(righe[i].replace(/^\s*\/\/+ ?/, ""));
  return out.join("\n");
}

function commentoHtml(src) {
  const m = src.match(/^\s*<!--([\s\S]*?)-->/);
  return m ? m[1] : "";
}

function commentoPy(src) {
  const righe = src.split("\n");
  let i = 0;
  while (i < righe.length && (/^\s*$/.test(righe[i]) || /^#!|^#.*coding[:=]/.test(righe[i]))) i++;
  const resto = righe.slice(i).join("\n");
  const doc = resto.match(/^[rRuU]?("""|''')([\s\S]*?)\1/);
  if (doc) return doc[2];
  const out = [];
  for (; i < righe.length && /^\s*#/.test(righe[i]); i++) out.push(righe[i].replace(/^\s*#+ ?/, ""));
  return out.join("\n");
}

function commentoAstro(src) {
  const fm = src.match(/^\s*---\n([\s\S]*?)\n---/);
  if (!fm) return commentoHtml(src);
  return commentoJs(fm[1]) || commentoHtml(src.slice(fm[0].length));
}

function commentoSvelte(src) {
  const html = commentoHtml(src);
  if (html) return html;
  const s = src.match(/^\s*<script[^>]*>([\s\S]*?)<\/script>/);
  return s ? commentoJs(s[1]) : "";
}

// Abbreviazioni che finiscono con il punto senza chiudere la frase (art. 4, n. 48, L. 234/2021, d.lgs., ecc.).
const ABBR = /(?:^|[\s(\/.'’])(?:art|artt|nn?|cc?|co|lett|par|pagg?|agg|es|ecc|cfr|lgs|dlgs|dpr|dpcm|dm|reg|all|tab|cap|sez|max|min|ca|tel|int|vs|etc|sig|dott|avv|[a-zA-Z])$/i;

/** Prima frase (o primo paragrafo, se non c'è un punto) del testo di un commento. */
function primaFrase(testo) {
  const righe = testo.split("\n").map((r) => r.trim());
  const para = [];
  for (const r of righe) {
    if (/^[=\-*#_~+\s]*$/.test(r) && r.length > 0 && !/[a-z0-9]/i.test(r)) continue; // righe decorative
    if (!r) { if (para.length) break; continue; }
    para.push(r);
  }
  const t = para.join(" ").replace(/\s+/g, " ").trim();
  if (!t) return "";
  let fine = t.length;
  const re = /[.!?](?=\s|$)/g;
  let m;
  while ((m = re.exec(t))) {
    const prima = t.slice(0, m.index);
    const dopo = t.slice(m.index + 1).trimStart();
    if (m[0] === "." && (ABBR.test(prima) || prima.endsWith(".."))) continue; // abbreviazione o "..."
    if (dopo && /^[a-zàèéìòù]/.test(dopo) && !/\)$/.test(prima)) continue; // minuscola dopo il punto: non è fine frase
    fine = m.index + 1;
    break;
  }
  let f = t.slice(0, fine).trim();
  if (f.length > 220) f = f.slice(0, 200).replace(/\s+\S*$/, "") + " …";
  return f;
}

// Frammenti HTML (src/fragments): niente commento, si dice quale pagina li usa.
const sorgentiSito = walk(path.join(root, "sito/src")).filter((f) => /\.(astro|ts|tsx|svelte|mjs|js)$/.test(f));
function chiUsa(file) {
  const nome = path.basename(file);
  return sorgentiSito
    .filter((f) => f !== file && fs.readFileSync(f, "utf8").includes(`fragments/${nome}`))
    .map((f) => path.relative(root, f));
}

function descrizione(file) {
  const src = fs.readFileSync(file, "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
  const ext = path.extname(file);
  let c = "";
  if (ext === ".astro") c = commentoAstro(src);
  else if (ext === ".svelte") c = commentoSvelte(src);
  else if (ext === ".py" || ext === ".sh") c = commentoPy(src);
  else if (ext === ".html") c = commentoHtml(src);
  else if (ext === ".md") c = (src.match(/^#\s+(.+)$/m) || [])[1] || "";
  else if (ext === ".json") {
    try { const j = JSON.parse(src); c = j?.meta?.titolo || j?.description || j?.$comment || ""; } catch { c = ""; }
  } else c = commentoJs(src);
  const f = primaFrase(c);
  if (f) return f;
  if (ext === ".html" && file.includes("/fragments/")) {
    const u = chiUsa(file);
    return u.length ? `Frammento HTML grezzo incollato in ${u.map((x) => "`" + x + "`").join(", ")}.` : `${SENZA} Frammento HTML non importato da nessun file.`;
  }
  return SENZA;
}

// Ordine: radici come in RADICI (prima sito/src), poi cartella, poi file.
const voci = RADICI.flatMap((r, ordine) =>
  walk(path.join(root, r))
    .map((f) => ({ ordine, rel: path.relative(root, f), dir: path.relative(root, path.dirname(f)), desc: descrizione(f) }))
    .sort((a, b) => a.dir.localeCompare(b.dir) || a.rel.localeCompare(b.rel)),
);

const filtro = process.argv[2]?.toLowerCase();
if (filtro) {
  const righe = voci.map((v) => `${v.rel} — ${v.desc}`).filter((r) => r.toLowerCase().includes(filtro));
  console.log(righe.join("\n") || `Niente per "${filtro}".`);
  process.exit(0);
}

const senza = voci.filter((v) => v.desc.startsWith(SENZA));
const out = [
  "# Mappa del codice del sito praticheflaiano.it",
  "",
  `Generato da \`node sito/scripts/mappa-codice.mjs\` il ${new Date().toISOString().slice(0, 10)}. Non modificare a mano: rigenerare.`,
  "Lo scopo è la prima frase del commento in testa a ogni file: per cambiarlo, cambiare il commento nel file.",
  "Cercare un file: `node sito/scripts/mappa-codice.mjs <parola>`.",
  "",
  `${voci.length} file, ${senza.length} senza descrizione.`,
];
let dir = null;
for (const v of voci) {
  if (v.dir !== dir) { dir = v.dir; out.push("", `## ${dir}/`); }
  out.push(`- \`${v.rel}\` — ${v.desc}`);
}
// Riscrive il file solo se cambia qualcosa oltre alla data (la build gira spesso: niente modifiche inutili da committare)
const outFile = path.join(root, "docs/mappa-codice.md");
const testo = out.join("\n") + "\n";
const senzaData = (s) => s.replace(/ il \d{4}-\d{2}-\d{2}\./, ".");
const vecchio = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : "";
if (senzaData(vecchio) === senzaData(testo)) {
  console.log(`docs/mappa-codice.md già aggiornato: ${voci.length} file, ${senza.length} senza descrizione`);
} else {
  fs.writeFileSync(outFile, testo);
  console.log(`docs/mappa-codice.md: ${voci.length} file, ${senza.length} senza descrizione`);
}
