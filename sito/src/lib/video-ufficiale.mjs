// Video ufficiali di enti pubblici (INPS, Agenzia Entrate-Riscossione, Roma Capitale) nel riquadro di YouTube.
// 19/12/2026, richiesta di Antonio. Un solo HTML per due strade: il componente ui/VideoUfficiale.astro (pagine .astro)
// e il plugin remark-cta.mjs (citazione negli articoli). Regole: solo video pubblici ufficiali, mai scaricati o ricaricati,
// credito all'ente con link al canale, caricamento di YouTube solo al clic (nessuna miniatura remota), nessun rapporto con l'ente.
// Dopo una modifica: rm -rf sito/node_modules/.astro prima della build.

export const CANALI = {
  "INPS": { nome: "INPS", url: "https://www.youtube.com/@INPSCanaleufficiale" },
  "Agenzia delle entrate-Riscossione": { nome: "Agenzia delle entrate-Riscossione", url: "https://www.youtube.com/@agenziadelleentrate-riscos6453" },
  "Roma Capitale": { nome: "Roma Capitale", url: "https://www.youtube.com/@NotizieRomaCapitale" },
};

const ALIAS = { "agenzia entrate-riscossione": "Agenzia delle entrate-Riscossione", "agenzia entrate riscossione": "Agenzia delle entrate-Riscossione", "ader": "Agenzia delle entrate-Riscossione", "agenzia delle entrate-riscossione": "Agenzia delle entrate-Riscossione", "inps": "INPS", "roma capitale": "Roma Capitale" };

export function canaleDa(ente) {
  const k = ALIAS[String(ente).trim().toLowerCase()];
  return k ? CANALI[k] : null;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ID = /^[A-Za-z0-9_-]{11}$/;

// Indirizzo YouTube (watch?v= o youtu.be) -> id, altrimenti null.
export function idYoutube(url) {
  try {
    const u = new URL(url);
    if (/^(www\.|m\.)?youtube\.com$/.test(u.hostname) && u.pathname === "/watch") return ID.test(u.searchParams.get("v") || "") ? u.searchParams.get("v") : null;
    if (u.hostname === "youtu.be") { const i = u.pathname.slice(1); return ID.test(i) ? i : null; }
  } catch { /* non è un indirizzo */ }
  return null;
}

const PLAY = '<svg width="30" height="30" viewBox="0 0 24 24" fill="#14142B" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>';

const SCRIPT = "(function(){document.querySelectorAll('.vu-box').forEach(function(b){var p=b.querySelector('.vu-play');if(!p||p.getAttribute('data-ok'))return;p.setAttribute('data-ok','1');p.hidden=false;p.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+p.getAttribute('data-vu')+'?autoplay=1&rel=0';f.title=p.getAttribute('data-titolo');f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.loading='lazy';b.replaceChildren(f);});});})();";

export function videoUfficialeHtml({ id, titolo, ente, url, durata }) {
  if (!ID.test(id || "")) throw new Error(`VideoUfficiale: id YouTube non valido (${id})`);
  const watch = `https://www.youtube.com/watch?v=${id}`;
  const dur = durata ? ` · ${esc(durata)}` : "";
  const corpo = `<span class="vu-ico">${PLAY}</span><span class="vu-t">${esc(titolo)}</span><span class="vu-e">Video ufficiale: ${esc(ente)}${dur}</span>`;
  return `<figure class="vu" data-pagefind-ignore><div class="vu-box"><button type="button" class="vu-play" hidden data-vu="${id}" data-titolo="${esc(titolo)}" aria-label="Guarda il video: ${esc(titolo)} (${esc(ente)})">${corpo}</button><noscript><a class="vu-play" href="${watch}" target="_blank" rel="noopener">${corpo}<span class="vu-e">Si apre su YouTube</span></a></noscript></div><figcaption class="vu-cap"><span>Video di ${esc(ente)}, dal <a href="${esc(url)}" target="_blank" rel="noopener">canale YouTube ufficiale</a>. Centro Pratiche Flaiano non ha rapporti con ${esc(ente)}: lo mostriamo perché spiega bene il servizio.</span><span>Quando premi play, YouTube può usare cookie: vedi la pagina <a href="/cookie">Cookie</a>.</span></figcaption><script>${SCRIPT}</script></figure>`;
}
