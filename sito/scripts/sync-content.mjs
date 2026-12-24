#!/usr/bin/env node
/**
 * Mirror dei contenuti markdown da ../content -> .content-mirror
 *
 * Necessario in CI/build: il loader Content Collections puo' leggere
 * da fuori il project root in dev, ma su Vercel monorepo conviene
 * avere i file dentro la cartella di progetto per build deterministica.
 *
 * In dev locale e' opzionale: il loader fallback su ../content.
 *
 * Esclude la cartella _templates (template, non articoli).
 */
const NASPI_URL = "https://domandedisoccupazione.it";
import { cp, mkdir, rm, stat, readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { prezziDiversi, servizioHtml, togliCategoria } from "../src/data/servizio-collegato.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");
const sourceDir = resolve(projectRoot, "..", "content");
const targetDir = resolve(projectRoot, ".content-mirror");

// WhatsApp e canale letti da consts.ts (fonte unica dei contatti): se non si trovano la build si ferma.
const CONSTS = readFileSync(resolve(projectRoot, "src/consts.ts"), "utf8");
const WA_LINK = (CONSTS.match(/link:\s*"(https:\/\/wa\.me\/\d+)"/) || [])[1];
const WA_CANALE = (CONSTS.match(/channel:\s*"(https:\/\/whatsapp\.com\/channel\/[^"]+)"/) || [])[1];
if (!WA_LINK || !WA_CANALE) throw new Error("[sync-content] WhatsApp o canale non trovati in src/consts.ts");

// Box CTA contestuale inserito negli articoli (prima della terza sezione H2).
// Solo prezzi gia pubblicati sul sito.
const INLINE_CTA = {
  "730-redditi": { t: "Il 730 lo facciamo noi", d: "Da 30 € in ufficio a Vigne Nuove, da 35 € se lo fai da casa. Se torni l'anno dopo il prezzo non cambia.", h: "/730", b: "Scopri il 730" },
  "detrazioni-deduzioni": { t: "Non perdere nessuna detrazione", d: "Controlliamo spese e ricevute e le mettiamo nel 730. Da 30 €.", h: "/730", b: "Fai il 730 con noi" },
  "isee-dsu": { t: "L'ISEE da noi è gratis", d: "I redditi italiani li recuperiamo noi. In ufficio a Roma Vigne Nuove.", h: "/isee", b: "Fai l'ISEE gratis" },
  "bonus-fiscali": { t: "Per quasi ogni bonus serve l'ISEE", d: "Da noi è gratis e ti diciamo a quali aiuti hai diritto.", h: "/isee", b: "Fai l'ISEE gratis" },
  "assegno-unico": { t: "Assegno Unico senza pensieri", d: "Domanda e variazioni da 10 € con la tessera, anche online da tutta Italia. ISEE gratis.", h: "/assegno-unico", b: "Scopri come funziona" },
  "naspi-disoccupazione": { t: "Hai perso il lavoro?", d: "La domanda NASpI da noi è gratis, anche a distanza da tutta Italia. Non perdere i giorni.", h: "/naspi", b: "Chiedi la NASpI" },
  "imu-tributi-locali": { t: "IMU e TARI: controlliamo noi", d: "Calcolo, F24, avvisi AMA e richieste di esenzione, anche a distanza.", h: "/prenota", b: "Prenota un appuntamento" },
  "red-invciv-accas": { t: "Dichiarazioni INPS: le inviamo noi", d: "RED, ICRIC, ICLAV e ACC.AS/PS senza rischiare la pensione.", h: "/pensioni", b: "Patronato pensioni" },
  "pensioni": { t: "Quando puoi andare in pensione?", d: "Controlliamo il tuo estratto contributivo e ti diciamo le strade possibili. Anche a distanza.", h: "/pensioni", b: "Patronato pensioni" },
  "invalidita-civile": { t: "Invalidità e 104 in un solo posto", d: "Medico certificatore e patronato nello stesso ufficio, oppure a distanza. Il primo incontro è gratis.", h: "/invalidita-104", b: "Scopri come funziona" },
  "successioni-volture": { t: "Successione: ti seguiamo noi", d: "350 € senza immobili, 600 € con immobili: tutto compreso, anche da casa: dichiarazione, volture e pratiche con banche e catasto.", h: "/successioni", b: "Scopri il servizio" },
  "lavoro-domestico": { t: "Colf e badanti in regola", d: "Assunzione, contributi e chiusura del rapporto all'INPS, anche a distanza.", h: "/colf-badanti", b: "Scopri il servizio" },
  "iva": { t: "Partita IVA e dichiarazioni", d: "Ti diciamo cosa ti serve e quanto costa prima di iniziare.", h: "/prenota", b: "Prenota un appuntamento" },
};
// Il messaggio WhatsApp con il titolo dell'articolo lo aggiunge lo script in fondo a BaseLayout.astro.
const ctaHtml = (c) =>
  `<aside class="cta-inline"><p class="cta-inline__t">${c.t}</p><p class="cta-inline__d">${c.d}</p><p class="cta-inline__a"><a href="${c.h}">${c.b} →</a> <a href="${WA_LINK}" class="cta-inline__alt" rel="noopener">Scrivici su WhatsApp</a></p></aside>`;

async function main() {
  if (!existsSync(sourceDir)) {
    console.warn(`[sync-content] Sorgente non trovata: ${sourceDir}`);
    console.warn("[sync-content] Skip mirror.");
    return;
  }

  // i prezzi dei pulsanti "Fatelo voi" devono essere quelli di /prezzi: se no la build si ferma
  const diversi = prezziDiversi(await readFile(new URL("../src/pages/prezzi.astro", import.meta.url), "utf8"));
  if (diversi.length) throw new Error(`[sync-content] prezzi diversi da /prezzi in servizio-collegato.mjs: ${diversi.join(", ")}`);

  const sourceStat = await stat(sourceDir);
  if (!sourceStat.isDirectory()) {
    throw new Error(`[sync-content] ${sourceDir} non e' una directory`);
  }

  if (existsSync(targetDir)) {
    await rm(targetDir, { recursive: true, force: true });
  }
  await mkdir(targetDir, { recursive: true });

  await cp(sourceDir, targetDir, {
    recursive: true,
    filter: (src) => {
      // Escludi template e file di sistema
      if (src.includes("/_templates")) return false;
      if (src.includes("/.git/")) return false;
      if (src.endsWith(".DS_Store")) return false;
      return true;
    },
  });

  // Rimuove i commenti HTML (report SEO/fact-check interni) e corregge
  // i link interni scritti come percorsi ai file .md del repo.
  const slugs = {};
  const files = [];
  for (const e of await readdir(targetDir, { recursive: true })) {
    if (!e.endsWith(".md")) continue;
    const full = resolve(targetDir, e);
    const txt = await readFile(full, "utf8");
    const m = txt.match(/^slug:\s*"?([^"\n]+)"?/m);
    if (m) slugs[e.split("/").pop()] = m[1].trim();
    files.push([full, txt]);
  }
  for (const [full, txt] of files) {
    let out = txt.replace(/<!--[\s\S]*?-->/g, "");
    // link assoluti al vecchio blog -> percorsi interni del sito
    out = out.replace(/https:\/\/(?:www\.)?praticheflaiano\.it\/blog\//g, "/blog/");
    // voci di elenco che puntano ad articoli non ancora pubblicati
    out = out.replace(/^[ \t]*[-*][^\n]*\[DA PUBBLICARE[^\n]*\n/gim, "");
    // portale NASpI: indirizzo funzionante finche il DNS del dominio non punta a Vercel
    out = out.replace(/https:\/\/(?:www\.)?domandedisoccupazione\.it/g, NASPI_URL);
    // email unica del centro (quella pubblicata sul sito)
    out = out.replace(/info@praticheflaiano\.it/g, "praticheflaiano@gmail.com");
    out = out.replace(/\]\(\/content\/[^)]*?\/([^/)]+\.md)\)/g, (all, file) =>
      slugs[file] ? `](/blog/${slugs[file]})` : all,
    );
    // un solo H1 per pagina: il titolo lo stampa il layout, quindi si toglie il "# Titolo" iniziale
    out = out.replace(/^(---\n[\s\S]*?\n---\n\s*)# [^\n]*\n/, "$1");
    const slug = (out.match(/^slug:\s*"?([^"\n]+)"?/m) || [])[1]?.trim();
    // controlli di forma (20/12/2026): un solo Prenota nel testo, FAQ con "### Domanda?"
    if (!/^status:\s*"?draft/m.test(out)) {
      const corpo = out.replace(/^---\n[\s\S]*?\n---\n/, "");
      const prenota = (corpo.match(/\]\(\/prenota(?:-isee)?[)?#]|link\.arcanis\.it\/widget\/(?:booking|group)/g) || []).length;
      if (prenota !== 1) console.warn(`[sync-content] AVVISO: "${slug}" ha ${prenota} pulsanti Prenota (deve essere 1, subito dopo "In breve")`);
      const faq = corpo.match(/^## (?:Domande frequenti|FAQ)[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
      if (faq && /^\*\*[^*\n]+\?\*\*\s*$/m.test(faq[1])) console.warn(`[sync-content] AVVISO: "${slug}" ha domande frequenti in grassetto: usa "### Domanda?"`);
    }
    // riquadro "servizio collegato" (src/data/servizio-collegato.mjs) subito dopo la sezione "In breve"
    const servizio = slug ? servizioHtml(slug, { waLink: WA_LINK, canale: WA_CANALE }) : null;
    if (servizio) {
      let dopoInBreve = false;
      let fatto = false;
      out = out.replace(/^## [^\n]*$/gm, (h) => {
        if (fatto) return h;
        if (dopoInBreve) { fatto = true; return `${servizio}\n\n${h}`; }
        if (/^## (?:In breve\b|La scadenza in breve\b)/i.test(h)) dopoInBreve = true;
        return h;
      });
      if (!fatto) console.warn(`[sync-content] AVVISO: "${slug}" senza "## In breve" seguito da un'altra sezione, riquadro servizio non inserito`);
    }
    // box di invito all'azione prima della terza sezione, in base alla categoria
    const cat = (out.match(/^category:\s*"?([^"\n]+)"?/m) || [])[1];
    const cta = slug && togliCategoria(slug) ? null : INLINE_CTA[cat];
    if (cta) {
      let n = 0;
      out = out.replace(/^## [^\n]*$/gm, (h) => {
        n += 1;
        return n === 3 ? `${ctaHtml(cta)}\n\n${h}` : h;
      });
    }
    if (out !== txt) await writeFile(full, out);
  }

  console.log(`[sync-content] OK: ${sourceDir} -> ${targetDir}`);
}

main().catch((err) => {
  console.error("[sync-content] ERRORE:", err);
  process.exit(1);
});
