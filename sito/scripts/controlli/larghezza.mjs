#!/usr/bin/env node
/**
 * Misura della larghezza del contenuto e dello scorrimento orizzontale delle pagine indicate, a 390, 1366 e 1920 px.
 * Uso (dalla cartella sito/): `npm run larghezza -- /prezzi /blog/<slug>` (base da SITO_BASE, predefinita http://localhost:4321).
 * Per ogni pagina e larghezza stampa la larghezza occupata dal contenuto di <main> (dal bordo sinistro del primo
 * elemento al bordo destro dell'ultimo) e i margini; a 1920 px le pagine nuove devono stare intorno a 1360 px
 * (schemi per schermi larghi in global.css). Esce con codice 1 se una pagina scorre in orizzontale.
 */
import { caricaPlaywright, pagineDaArgomenti, apri, BASE } from "./_comune.mjs";

const LARGHEZZE = [
  { width: 390, height: 844 },
  { width: 1366, height: 900 },
  { width: 1920, height: 1080 },
];
const ATTESA_1920 = 1360; // larghezza del contenuto attesa a 1920 px (contenitore 1440 meno i margini interni)
const TOLLERANZA = 160;

const pagine = pagineDaArgomenti(`Uso: npm run larghezza -- /pagina1 /pagina2   (base: SITO_BASE, ora ${BASE})`);
const { chromium } = caricaPlaywright();

/** Eseguita nella pagina: estensione del contenuto di <main> ed elementi che escono a destra. */
function misura() {
  const vw = document.documentElement.clientWidth;
  const scorrimento = document.documentElement.scrollWidth - vw;
  const main = document.querySelector("main") || document.body;
  const SEL = "h1,h2,h3,h4,p,li,table,form,img,svg,figure,blockquote,pre,dl,details,iframe,video,input,select,textarea,button,.cta-tool";
  const ritagliato = (el) => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const o = getComputedStyle(a).overflowX;
      if (o !== "visible") return true;
    }
    return false;
  };
  let min = Infinity;
  let max = -Infinity;
  for (const el of main.querySelectorAll(SEL)) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.right <= 0 || r.left >= vw) continue;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.position === "fixed") continue;
    if (el.closest("[aria-hidden='true'], .sr-only")) continue;
    min = Math.min(min, Math.max(0, r.left));
    max = Math.max(max, Math.min(vw, r.right));
  }
  const nome = (el) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const fuori = [];
  if (scorrimento > 1) {
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > vw + 1 && !ritagliato(el)) fuori.push(`${nome(el)} (fino a ${Math.round(r.right)} px)`);
      if (fuori.length >= 5) break;
    }
  }
  return {
    vw,
    scorrimento: Math.max(0, Math.round(scorrimento)),
    contenuto: max > min ? Math.round(max - min) : 0,
    sinistra: Number.isFinite(min) ? Math.round(min) : 0,
    destra: Number.isFinite(max) ? Math.round(vw - max) : 0,
    fuori,
  };
}

let problemi = 0;
const browser = await chromium.launch();
try {
  for (const viewport of LARGHEZZE) {
    const pagina = await browser.newPage({ viewport });
    for (const p of pagine) {
      try {
        await apri(pagina, p.url);
        const m = await pagina.evaluate(misura);
        let riga = `${viewport.width} ${p.nome} contenuto ${m.contenuto} px (margini ${m.sinistra} / ${m.destra})`;
        if (m.scorrimento) {
          problemi++;
          riga += ` SCORRE IN ORIZZONTALE di ${m.scorrimento} px` + (m.fuori.length ? `: ${m.fuori.join(", ")}` : "");
        } else riga += ", nessuno scorrimento orizzontale";
        if (viewport.width === 1920 && Math.abs(m.contenuto - ATTESA_1920) > TOLLERANZA) riga += ` (attenzione: atteso circa ${ATTESA_1920} px)`;
        console.log(riga);
      } catch (e) {
        problemi++;
        console.log(`${viewport.width} ${p.nome} NON MISURATA: ${e.message.split("\n")[0]}`);
      }
    }
    await pagina.close();
  }
} finally {
  await browser.close();
}

if (problemi) {
  console.log(`\nRisultato: ${problemi} problemi (scorrimento orizzontale o pagina non raggiungibile).`);
  process.exit(1);
}
console.log("\nRisultato: OK, nessuno scorrimento orizzontale.");
