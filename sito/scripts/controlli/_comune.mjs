/**
 * Parti comuni degli script di controllo `axe.mjs` e `larghezza.mjs`: Playwright del sistema, indirizzo di base, elenco delle pagine.
 * Playwright NON è tra le dipendenze del sito: si usa quello installato nel sistema (NODE_PATH o `npm root -g`).
 */
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import path from "node:path";

/** Playwright: prima la risoluzione normale (anche NODE_PATH), poi la cartella globale di npm. */
export function caricaPlaywright() {
  const req = createRequire(import.meta.url);
  try {
    return req("playwright");
  } catch {}
  let globale = "";
  try {
    globale = execSync("npm root -g", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {}
  if (globale) {
    try {
      return req(path.join(globale, "playwright"));
    } catch {}
  }
  console.error("Playwright non trovato. Installalo nel sistema (npm i -g playwright) oppure imposta NODE_PATH: non va aggiunto a sito/package.json.");
  process.exit(2);
}

/** Indirizzo di base del sito da controllare: variabile SITO_BASE, altrimenti il server di sviluppo. */
export const BASE = (process.env.SITO_BASE || "http://localhost:4321").replace(/\/+$/, "");

/** Pagine dagli argomenti: "/prezzi", "prezzi" o un indirizzo completo. Senza argomenti stampa l'uso ed esce. */
export function pagineDaArgomenti(uso) {
  const pagine = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  if (!pagine.length) {
    console.error(uso);
    process.exit(2);
  }
  return pagine.map((p) => ({ nome: p, url: /^https?:\/\//.test(p) ? p : BASE + (p.startsWith("/") ? p : "/" + p) }));
}

/** Apre la pagina e attende il caricamento più 1,5 s per le isole (mai `networkidle`: con GA e Pagefind non arriva). */
export async function apri(pagina, url) {
  const risposta = await pagina.goto(url, { waitUntil: "load", timeout: 30000 });
  const stato = risposta ? risposta.status() : 0;
  if (stato >= 400) throw new Error(`HTTP ${stato}`);
  await pagina.waitForTimeout(1500);
}
