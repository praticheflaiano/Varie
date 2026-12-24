// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import react from "@astrojs/react";
import icon from "astro-icon";
import tailwindcss from "@tailwindcss/vite";

import fs from "node:fs";
import remarkCta from "./src/lib/remark-cta.mjs";
import rehypeA11y from "./src/lib/rehype-a11y.mjs";
import rehypeFaq from "./src/lib/rehype-faq.mjs";
import path from "node:path";

// Regola: categorie con meno di MIN_ARTICLES articoli = noindex (nella pagina) e fuori dalla sitemap.
// I tag restano fuori dalla sitemap sempre (pagine di elenco, poco valore per Google);
// sotto MIN_ARTICLES sono anche noindex (vedi blog/tag/[tag].astro).
const MIN_ARTICLES = 3;
const TAGS_IN_SITEMAP = false;
// Calcola tag e categorie "sottili" (pagine noindex) da escludere dalla sitemap.
function thinTaxonomy() {
  const root = path.resolve("../content");
  const tagCount = new Map(), catCount = new Map();
  const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const walk = (d) => { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (!f.startsWith("_")) walk(p); continue; }
    if (!f.endsWith(".md")) continue;
    const fm = (fs.readFileSync(p, "utf8").match(/^---\n([\s\S]*?)\n---/) || [])[1] || "";
    if (!/^status:\s*"?(published|ready)"?/m.test(fm)) continue;
    const cat = (fm.match(/^category:\s*"?([^"\n]+)"?/m) || [])[1];
    if (cat) catCount.set(cat, (catCount.get(cat) || 0) + 1);
    const tags = (fm.match(/^tags:\s*\[(.*)\]/m) || [])[1] || "";
    for (const t of tags.split(",").map((x) => x.replace(/["']/g, "").trim()).filter(Boolean)) tagCount.set(norm(t), (tagCount.get(norm(t)) || 0) + 1);
  } };
  walk(root);
  return {
    tags: new Set([...tagCount].filter(([, n]) => n < MIN_ARTICLES).map(([t]) => t)),
    cats: catCount,
  };
}
const THIN = thinTaxonomy();

// Date vere per il lastmod della sitemap: articoli = last_updated (o date) del frontmatter; pagine =
// src/data/date-pagine.json (scritto da scripts/date-pagine.mjs); home, /blog e categorie = la più recente
// tra la pagina e i suoi articoli. Se una data manca, niente lastmod: mai la data della build.
function dateSitemap() {
  const pagine = JSON.parse(fs.readFileSync(path.resolve("src/data/date-pagine.json"), "utf8"));
  const articoli = new Map(), categorie = new Map();
  let ultimo = "";
  for (const f of fs.readdirSync(path.resolve("../content"), { recursive: true }).map(String)) {
    if (!f.endsWith(".md") || f.startsWith("_")) continue;
    const fm = (fs.readFileSync(path.resolve("../content", f), "utf8").match(/^---\n([\s\S]*?)\n---/) || [])[1] || "";
    if (!/^status:\s*"?(published|ready)"?/m.test(fm)) continue;
    const campo = (/** @type {string} */ k) => (fm.match(new RegExp(`^${k}:\\s*["']?([^"'\\n]+?)["']?\\s*$`, "m")) || [])[1] || "";
    const d = (campo("last_updated") || campo("date")).slice(0, 10), cat = campo("category");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    articoli.set(`/blog/${campo("slug")}`, d);
    if (d > (categorie.get(cat) || "")) categorie.set(cat, d);
    if (d > ultimo) ultimo = d;
  }
  const max = (/** @type {(string|undefined)[]} */ ...d) => d.filter(Boolean).sort().pop();
  return (/** @type {string} */ p) => {
    if (articoli.has(p)) return articoli.get(p);
    if (p === "/" || p === "/blog") return max(pagine[p], ultimo);
    if (p.startsWith("/blog/categoria/")) return categorie.get(p.slice(16));
    return pagine[p] || pagine[p.replace(/\/[^/]+$/, "/[slug]")];
  };
}
const dataPagina = dateSitemap();

const SITE_URL =
  process.env.PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://praticheflaiano.it";

export default defineConfig({
  site: SITE_URL,
  markdown: { remarkPlugins: [remarkCta], rehypePlugins: [rehypeA11y, rehypeFaq] },
  output: "static",
  trailingSlash: "ignore",
  // Vecchi indirizzi di articoli che Google conosce ancora: portano all'articolo attuale.
  redirects: {
    "/blog/guida-730-2026": "/blog/guida-730-2026-documenti-scadenze",
    "/blog/documenti-730-2026-checklist-completa": "/blog/guida-730-2026-documenti-scadenze",
    "/blog/730-precompilato-online-come-accedere-2026": "/blog/precompilata-2026-30-aprile-14-maggio",
    "/blog/730-precompilato-2026-date-novita-guida": "/blog/precompilata-2026-30-aprile-14-maggio",
  },
  build: {
    format: "directory",
    inlineStylesheets: "auto",
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: "viewport",
  },
  integrations: [
    mdx(),
    svelte(),
    // React serve solo agli strumenti NASpI arrivati dal portale (src/naspi)
    react({ include: ["**/naspi/**"] }),
    icon({
      include: {
        heroicons: ["*"],
        lucide: ["*"],
      },
    }),
    sitemap({
      filter: (page) => {
        const p = new URL(page).pathname.replace(/\/$/, "");
        if (p === "/grazie" || p === "/404" || p === "/cerca" || p === "/mandato" || p === "/richiesta" || p === "/prenota-isee" || p === "/siisl/pagato") return false; // pagine operative: noindex
        // Stima pensione: in sitemap solo quando il servizio è attivo (prima è noindex).
        if (p === "/stima-pensione" && !process.env.PUBLIC_STIMA_PENSIONE_API) return false;
        if (p.startsWith("/riservata")) return false; // area riservata dell'ufficio
        // Documenti online: in prova, in sitemap solo quando è attivo; la pagina dell'ordine mai.
        if (((p === "/visure-catastali" || p.startsWith("/documenti-online")) && process.env.PUBLIC_DOCUMENTI_ATTIVO !== "1") || p === "/visure-catastali/ordine") return false;
        if (p === "/stima-pensione/recupera" || p === "/stima-pensione/pratica" || p === "/stima-pensione/ufficio") return false;
        const t = p.match(/^\/blog\/tag\/([^/]+)$/);
        if (t && (!TAGS_IN_SITEMAP || THIN.tags.has(t[1]))) return false;
        const c = p.match(/^\/blog\/categoria\/([^/]+)$/);
        if (c && (THIN.cats.get(c[1]) || 0) < MIN_ARTICLES) return false;
        return true;
      },
      // stessi URL dei canonical (senza "/" finale, come serve Vercel con trailingSlash false)
      serialize: (item) => {
        const url = item.url.replace(/(\.it\/.+?)\/$/, "$1");
        return { ...item, url, lastmod: dataPagina(new URL(url).pathname) };
      },
      changefreq: "weekly",
      priority: 0.7,
      i18n: {
        defaultLocale: "it",
        locales: { it: "it-IT" },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  image: {
    responsiveStyles: true,
  },
});
