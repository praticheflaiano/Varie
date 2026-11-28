#!/usr/bin/env node
/**
 * Controllo della conoscenza scritta (regola di Antonio del 28/11/2026): segnala riferimenti a file che non
 * esistono più, CLAUDE.md troppo lungo e regole per cartella i cui `paths` non trovano nessun file.
 * Uso dalla radice del repo: `node sito/scripts/controllo-conoscenza.mjs` (esce con codice 1 se trova problemi).
 * Gira anche in `npm run build` (prebuild) ma lì stampa solo avvisi, senza fermare la build.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const soloAvvisi = process.argv.includes("--avvisi");
const problemi = [];
const MAX_RIGHE_CLAUDE = 100;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name === ".git" || e.name === "dist" || e.name === ".astro") return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

// File di conoscenza da controllare
const files = [
  path.join(root, "CLAUDE.md"),
  path.join(root, "AGENTS.md"),
  ...walk(path.join(root, ".claude/rules")),
  ...walk(path.join(root, ".claude/skills")).filter((f) => f.endsWith(".md")),
  ...walk(path.join(root, "vault/procedure")),
].filter((f) => fs.existsSync(f) && f.endsWith(".md"));

// 1. CLAUDE.md corto
const claude = fs.readFileSync(path.join(root, "CLAUDE.md"), "utf8");
const righe = claude.split("\n").length;
if (righe > MAX_RIGHE_CLAUDE) problemi.push(`CLAUDE.md ha ${righe} righe (massimo ${MAX_RIGHE_CLAUDE}): sposta i dettagli in .claude/rules o in una skill.`);

// 2. Percorsi citati tra backtick che devono esistere (solo quelli che sembrano percorsi del repo)
const prefissi = ["sito/", "content/", "docs/", "vault/", ".claude/", "scripts/", "calendar/", "social/", "reviews/"];
for (const f of files) {
  const txt = fs.readFileSync(f, "utf8");
  for (const m of txt.matchAll(/`([^`\s]+)`/g)) {
    let p = m[1].replace(/[),.;:]+$/, "");
    if (!prefissi.some((x) => p.startsWith(x))) continue;
    if (/[*<>{}$]|\.\.\.|YYYY|AAAA|SLUG|slug>|XX/.test(p)) continue; // glob o segnaposto
    p = p.split("#")[0];
    if (!fs.existsSync(path.join(root, p))) problemi.push(`${path.relative(root, f)}: \`${m[1]}\` non esiste.`);
  }
}

// 3. Regole per cartella: ogni glob di `paths` deve trovare almeno un file
const tutti = walk(root).map((f) => path.relative(root, f).split(path.sep).join("/"));
function globRe(g) {
  // espande {a,b} e converte ** / * / ? in espressione regolare
  const esp = (s) => {
    const m = s.match(/\{([^{}]*)\}/);
    if (!m) return [s];
    return m[1].split(",").flatMap((alt) => esp(s.replace(m[0], alt)));
  };
  // segnaposto per ** prima di convertire * e ?, altrimenti si riscrivono anche i gruppi già creati
  return esp(g).map((x) => new RegExp("^" + x
    .replace(/[.+^$()|[\]\\]/g, "\\$&")
    .replace(/\*\*\//g, "\u0001").replace(/\*\*/g, "\u0002")
    .replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]")
    .replace(/\u0001/g, "(?:.*/)?").replace(/\u0002/g, ".*") + "$"));
}
for (const f of walk(path.join(root, ".claude/rules")).filter((x) => x.endsWith(".md"))) {
  const txt = fs.readFileSync(f, "utf8");
  const fm = txt.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) { problemi.push(`${path.relative(root, f)}: manca il frontmatter con paths (verrebbe caricata sempre).`); continue; }
  const globs = [...fm[1].matchAll(/^\s*-\s*"?([^"\n]+)"?\s*$/gm)].map((m) => m[1].trim());
  if (!globs.length) problemi.push(`${path.relative(root, f)}: nessun glob in paths.`);
  for (const g of globs) {
    const res = globRe(g);
    if (!tutti.some((t) => res.some((r) => r.test(t)))) problemi.push(`${path.relative(root, f)}: il glob "${g}" non trova nessun file.`);
  }
}

if (problemi.length) {
  console.log(`Controllo conoscenza: ${problemi.length} problemi\n- ` + problemi.join("\n- "));
  if (!soloAvvisi) process.exit(1);
} else {
  console.log("Controllo conoscenza: tutto a posto.");
}
