// Riquadro "servizio collegato" in alto negli articoli più letti (richiesta di Antonio del 17/12/2026).
// Lo inserisce sync-content.mjs subito dopo la sezione "In breve" (dove c'è già il pulsante Prenota);
// nelle pagine .astro lo stampa ServizioCollegato.astro. Contatti presi da consts.ts (passati come argomento);
// il messaggio WhatsApp con il titolo della pagina lo aggiunge lo script in fondo a BaseLayout.astro.
// Regole: solo fatti già scritti nelle pagine collegate, nessun prezzo, ISEE e RED solo in ufficio
// (l'ISEE non si propone mai a distanza: Antonio, 7/12 e 17/12/2026).

export const GRUPPI = {
  naspi: {
    t: "Prendi la NASpI? Queste pratiche le seguiamo noi",
    d: "Anche a distanza, da tutta Italia. Scrivici su WhatsApp: ti diciamo cosa serve e il costo prima di iniziare.",
    link: [
      { h: "/siisl", b: "SIISL e patto di attivazione" },
      { h: "/naspi/ricorso", b: "Ricorso NASpI" },
      { h: "/naspi/fondo-garanzia-tfr", b: "TFR e stipendi non pagati" },
      { h: "/dimissioni-online", b: "Dimissioni online senza SPID" },
    ],
    whatsapp: true,
    // il riquadro di categoria ("Hai perso il lavoro?") non serve a chi la NASpI la prende già
    categoria: false,
  },
  isee: {
    t: "Non perdere le scadenze dell'ISEE e dei bonus",
    d: "Segui il nostro canale WhatsApp: un messaggio quando esce un bonus o si avvicina una scadenza. Gratis, e puoi uscire quando vuoi.",
    link: [],
    canale: true,
    categoria: true,
  },
  pensioni: {
    t: "Ti chiedono il RED o vuoi sapere quando vai in pensione?",
    d: "RED e dichiarazioni INPS li facciamo noi, in ufficio a Roma Vigne Nuove. La stima della pensione si chiede online, dal tuo estratto conto INPS.",
    link: [
      { h: "/red-invciv", b: "Modello RED e dichiarazioni INPS" },
      { h: "/stima-pensione", b: "Stima della pensione" },
    ],
    whatsapp: true,
    categoria: false,
  },
  invalidita: {
    t: "Vuoi sapere cosa aspettarti dalla visita?",
    d: "Ti leggiamo i referti prima della visita e ti aiutiamo con la domanda: medico certificatore e patronato nello stesso ufficio, oppure a distanza.",
    link: [
      { h: "/invalidita-104", b: "Invalidità e 104: come ti aiutiamo" },
      { h: "/calcolo-percentuale-invalidita", b: "Calcola la percentuale" },
    ],
    whatsapp: true,
    categoria: true,
  },
};

// slug dell'articolo (o percorso della pagina) -> gruppo
export const PAGINE = {
  "somma-non-imponibile-naspi-cassa-integrazione-2026": "naspi",
  "malattia-durante-naspi-sospensione-60-giorni": "naspi",
  "/naspi/pagamento": "naspi",
  "bonus-bollette-2027-isee-luce-gas-acqua": "isee",
  "assegno-unico-gennaio-2027-pagamento-importo-isee": "isee",
  "assegno-di-inclusione-2027-isee-rinnovo": "isee",
  "giacenza-media-poste-italiane-isee-2027-come-richiederla": "isee",
  "giacenza-media-isee-2027-come-calcolarla-dove-trovarla": "isee",
  "isee-2027-documenti-quando-rinnovare-roma": "isee",
  "pensione-gennaio-2027-data-pagamento-cedolino": "pensioni",
  "importo-aggiuntivo-tredicesima-non-arrivati-cosa-fare": "pensioni",
  "pensione-minima-2027-quanto-aumenta": "pensioni",
  "protesi-anca-ginocchio-percentuale-invalidita": "invalidita",
  "ernia-del-disco-schiena-percentuale-invalidita": "invalidita",
  "percentuale-invalidita-cuore-infarto-tabella-punti": "invalidita",
  "percentuale-invalidita-diabete-tabella-punti": "invalidita",
  "percentuale-invalidita-tumore-tabella-punti-cosa-spetta": "invalidita",
  "percentuale-invalidita-depressione-ansia-tabella-punti-cosa-spetta": "invalidita",
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** HTML del riquadro per uno slug o percorso; null se la pagina non è nell'elenco. */
export function servizioHtml(chiave, { waLink, canale }) {
  const p = PAGINE[chiave];
  if (!p) return null;
  const g = GRUPPI[p];
  const link = g.link.map((l) => `<li><a href="${l.h}">${esc(l.b)}</a></li>`).join("");
  const bottoni = [];
  if (g.canale) bottoni.push(`<a class="servizio-box__btn" href="${canale}" target="_blank" rel="noopener">Segui il canale WhatsApp</a>`);
  if (g.whatsapp) bottoni.push(`<a class="servizio-box__btn" href="${waLink}" target="_blank" rel="noopener">Scrivici su WhatsApp</a>`);
  return `<aside class="servizio-box" data-pagefind-ignore aria-label="Servizio collegato"><p class="servizio-box__t">${esc(g.t)}</p><p class="servizio-box__d">${esc(g.d)}</p>${link ? `<ul class="servizio-box__l">${link}</ul>` : ""}<p class="servizio-box__a">${bottoni.join(" ")}</p></aside>`;
}

/** true se in quella pagina il riquadro di categoria (INLINE_CTA) va tolto. */
export function togliCategoria(chiave) {
  const p = PAGINE[chiave];
  return Boolean(p && GRUPPI[p].categoria === false);
}

/** true se il riquadro in alto è già l'invito al canale (il layout non lo ripete in fondo). */
export function haCanale(chiave) {
  const p = PAGINE[chiave];
  return Boolean(p && GRUPPI[p].canale);
}
