// Riquadro "servizio collegato" in alto negli articoli più letti (richiesta di Antonio del 17/12/2026).
// Lo inserisce sync-content.mjs subito dopo la sezione "In breve" (dove c'è già il pulsante Prenota);
// nelle pagine .astro lo stampa ServizioCollegato.astro. Contatti presi da consts.ts (passati come argomento);
// il messaggio WhatsApp con il titolo della pagina lo aggiunge lo script in fondo a BaseLayout.astro.
// Regole: solo fatti già scritti nelle pagine collegate, nessun prezzo, ISEE e RED solo in ufficio
// (l'ISEE non si propone mai a distanza: Antonio, 7/12 e 17/12/2026).

// Acquisti online e due pulsanti (22/12/2026, ok di Antonio): "Fatelo voi" con il prezzo, che porta al servizio, e "Ho una domanda"
// su WhatsApp. Procedura vault/procedure/10-acquisti-online.md. Spenti finché PUBLIC_ACQUISTI_ONLINE non è "1" nel progetto Vercel info-praticheflaiano (accensione: 11/01/2027).
// `compra.prezzo` si controlla alla build con la riga `voce` di src/pages/prezzi.astro (controllaPrezzi in sync-content.mjs).
export const ACQUISTI_ACCESI = typeof process !== "undefined" && process.env.PUBLIC_ACQUISTI_ONLINE === "1";
const NASPI_ACQUISTI = {
  t: "Devi fare il SIISL? Lo compiliamo noi",
  d: "Curriculum e Patto di attivazione digitale, a distanza da tutta Italia. Da solo è gratis con SPID o CIE; se lo facciamo noi costa 25 €, 20 € con la tessera.",
  link: [
    { h: "/naspi/ricorso", b: "Ricorso NASpI" },
    { h: "/naspi/fondo-garanzia-tfr", b: "TFR e stipendi non pagati" },
  ],
  compra: { h: "/siisl#online", b: "Fatelo voi: 25 €", id: "siisl", voce: "SIISL fatto da noi", prezzo: "25 €" },
  whatsapp: true,
  categoria: false,
};
/** Gruppi che esistono solo ad acquisti accesi. */
const GRUPPI_ACQUISTI = {
  stima: {
    t: "Vuoi sapere quando esci e con quanto?",
    d: "La stima parte dal tuo estratto conto INPS: tutte le strade di uscita con date e importi stimati, in PDF, e la consulenza con un operatore. È una stima indicativa.",
    link: [],
    compra: { h: "/stima-pensione", b: "Fatela voi: 60 €", id: "stima", voce: "Stima della pensione online", prezzo: "60 €" },
    whatsapp: true,
    categoria: false,
  },
  dimissioni: {
    t: "Le dimissioni le inviamo noi, anche senza SPID",
    d: "Compili il modulo e paghi con carta, da tutta Italia. Prima di inviare controlliamo preavviso e data. Se hai la tessera costa 20 €: scrivici prima di pagare.",
    link: [],
    compra: { h: "/dimissioni-online#da-casa", b: "Fatele voi: 25 €", id: "dimissioni", voce: "Dimissioni online", prezzo: "25 €" },
    whatsapp: true,
    categoria: false,
  },
  // 28/12/2026, ok di Antonio: Assegno Unico online, si paga dopo il controllo dei documenti (RichiestaAssegnoUnico.astro)
  famiglia: {
    t: "Prima domanda, un figlio in più o l'IBAN cambiato?",
    d: "La facciamo insieme a distanza, con il tuo SPID o la tua CIE, e paghi solo dopo il controllo dei documenti. Se prendi già l'assegno e ti è solo scaduto l'ISEE, la domanda non serve.",
    link: [{ h: "/calcolo-assegno-unico", b: "Calcola quanto ti spetta" }],
    compra: { h: "/assegno-unico#online", b: "Fatela voi: 19 €", id: "assegno-unico", voce: "Assegno Unico", prezzo: "19 €" },
    whatsapp: true,
    categoria: false,
  },
  successioni: {
    t: "La successione la facciamo noi",
    d: "Dichiarazione, volture e documenti per la banca, tutto compreso. Imposte e bolli sono a parte. In ufficio a Roma o a distanza.",
    link: [{ h: "/calcolo-imposte-successione", b: "Calcola le imposte" }],
    compra: { h: "/successioni", b: "Fatela voi: da 350 €", id: "successioni", voce: "Successione senza immobili", prezzo: "350 €" },
    whatsapp: true,
    categoria: false,
  },
};

export const GRUPPI = {
  naspi: ACQUISTI_ACCESI ? NASPI_ACQUISTI : {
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
  ...(ACQUISTI_ACCESI ? GRUPPI_ACQUISTI : {}),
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

// Domanda di invalidità con noi (23/12/2026, richiesta di Antonio): negli altri articoli di chi può fare domanda. I 6 articoli per malattia
// tengono il gruppo "invalidita" fino alla rimisura della PR #175 (31/12/2026): poi si confronta e si sceglie un testo solo.
GRUPPI.domanda = {
  t: "Vuoi fare domanda di invalidità o 104 con noi?",
  d: "A Roma Vigne Nuove medico certificatore e patronato sono nello stesso ufficio. Se abiti lontano, ti seguiamo a distanza.",
  link: [
    { h: "/invalidita-104#chiedi", b: "Fai domanda con noi: 4 domande veloci" },
    { h: "/calcolo-percentuale-invalidita", b: "Calcola la percentuale" },
  ],
  whatsapp: true,
  categoria: false,
};

// Documenti online (22/12/2026, Antonio: articoli che portano al portale dei documenti). Finché il servizio è spento
// (PUBLIC_DOCUMENTI_ATTIVO diverso da "1") gli articoli invitano solo a scrivere su WhatsApp; quando si accende, alla build
// successiva compaiono da soli i link alle pagine dei documenti. `extra`: articoli già online, riquadro solo a servizio acceso.
const D = "/documenti-online";
const DOCUMENTI_ACCESI = typeof process !== "undefined" && process.env.PUBLIC_DOCUMENTI_ATTIVO === "1";
const PER_SUCCESSIONE = [`${D}#per-successione`, "I documenti per la successione"];
const T_SUCCESSIONE = "Ti mancano i documenti per la successione?";
const T_RENDITA = "Non sai la rendita catastale della casa?";
const DOCUMENTI = {
  "visura-catastale-gratis-online-come-richiederla": { link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"], [`${D}/ricerca-immobili`, "Ricerca immobili di una persona"]] },
  "foglio-particella-subalterno-dove-trovarli-rendita": { link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"], [`${D}/elaborato-planimetrico`, "Elaborato planimetrico"]] },
  "immobili-intestati-defunto-come-scoprirli-successione": { link: [[`${D}/ricerca-immobili`, "Richiedi la ricerca immobili"], [`${D}#per-successione`, "Tutti i documenti per la successione"]] },
  "ipoteca-casa-come-sapere-ispezione-ipotecaria": { link: [[`${D}/ispezione-ipotecaria`, "Richiedi l'ispezione ipotecaria"], [`${D}#per-comprare-casa`, "I documenti prima di comprare casa"]] },
  "planimetria-catastale-come-richiederla-delega": { allegati: true, link: [[`${D}/planimetria-catastale`, "Richiedi la planimetria"], [`${D}/elaborato-planimetrico`, "Elaborato planimetrico"], [`${D}/estratto-di-mappa`, "Estratto di mappa"]] },
  "fermo-amministrativo-auto-come-verificare-targa": { link: [[`${D}/visura-pra`, "Richiedi la visura PRA per targa"], [`${D}/visura-bolli-auto`, "Visura bolli auto"]] },
  "sono-protestato-come-saperlo-visura-protesti": { link: [[`${D}/visura-protesti`, "Richiedi la visura protesti"]] },
  "centrale-rischi-banca-italia-come-richiederla-gratis": { allegati: true, link: [[`${D}/centrale-rischi`, "Chiedi a noi la Centrale Rischi"], [`${D}/visura-protesti`, "Visura protesti"]] },
  "visura-camerale-ordinaria-storica-differenza-gratis": { link: [[`${D}/visura-camerale`, "Richiedi la visura camerale"], [`${D}/certificato-camerale`, "Certificato camerale"], [`${D}/bilancio-impresa`, "Bilancio di un'impresa"]] },
  "dichiarazione-successione-roma-documenti-tempi-costi": { extra: true, link: [[`${D}#per-successione`, "I documenti per la successione"]] },
  "bollo-auto-2027-esenzione-80-kw-legge-209-2026": { extra: true, link: [[`${D}/visura-bolli-auto`, "Visura bolli auto"], [`${D}/visura-pra`, "Visura PRA per targa"]] },
  // 24/12/2026, Antonio: "collega il servizio a tutti gli articoli inerenti". `t` = domanda del riquadro, legata all'articolo.
  "voltura-catastale-successione-costo-come-si-fa": { extra: true, t: "Ti serve la visura catastale per la voltura?", link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"], PER_SUCCESSIONE] },
  "vendere-casa-ereditata-dopo-successione-cosa-serve": { extra: true, t: "Ti servono i documenti della casa da vendere?", link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"], [`${D}/ispezione-ipotecaria`, "Richiedi l'ispezione ipotecaria"]] },
  "successione-piu-eredi-chi-la-presenta-chi-paga": { extra: true, t: T_SUCCESSIONE, link: [[`${D}/ricerca-immobili`, "Richiedi la ricerca immobili"], PER_SUCCESSIONE] },
  "successione-in-ritardo-dopo-12-mesi-sanzioni": { extra: true, t: T_SUCCESSIONE, link: [[`${D}/ricerca-immobili`, "Richiedi la ricerca immobili"], PER_SUCCESSIONE] },
  "successione-caf-o-notaio-quando-serve": { extra: true, t: T_SUCCESSIONE, link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"], PER_SUCCESSIONE] },
  "tasse-successione-parenti-coniuge-figli-fratelli-nipoti": { extra: true, t: T_SUCCESSIONE, link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"], PER_SUCCESSIONE] },
  "rinuncia-eredita-come-si-fa-costi-tempi": { extra: true, t: "Vuoi sapere quali immobili ci sono nell'eredità?", link: [[`${D}/ricerca-immobili`, "Richiedi la ricerca immobili"], [`${D}/ispezione-ipotecaria`, "Richiedi l'ispezione ipotecaria"]] },
  "successione-solo-conto-corrente-esonero-banca": { extra: true, t: "Non sei sicuro che non ci siano immobili?", link: [[`${D}/ricerca-immobili`, "Richiedi la ricerca immobili"], PER_SUCCESSIONE] },
  "imu-saldo-16-dicembre-2026-roma": { extra: true, t: T_RENDITA, link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"]] },
  "imu-acconto-16-giugno-2026": { extra: true, t: T_RENDITA, link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"]] },
  // ISEE (Antonio, 24/12/2026: "per l'ISEE servono i dati catastali"): si collega la visura, mai l'ISEE a distanza
  "isee-2026-dsu-30-giugno-arretrati-assegno-unico": { extra: true, t: "Hai una casa o un terreno e ti mancano i dati catastali?", link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"]] },
  "tari-roma-esenzione-bonus-sociale-riduzioni": { extra: true, t: "Ti serve solo la visura catastale della casa?", link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"]] },
  "bonus-ristrutturazione-convivente-2026-detrazione": { extra: true, t: "Ti servono i dati catastali della casa per il 730?", link: [[`${D}/visura-catastale`, "Richiedi la visura catastale"]] },
  "esenzione-bollo-auto-disabili-lazio-requisiti-domanda": { extra: true, t: "Vuoi vedere quali bolli risultano pagati?", link: [[`${D}/visura-bolli-auto`, "Richiedi la visura bolli auto"], [`${D}/visura-pra`, "Visura PRA per targa"]] },
  "rottamazione-quinquies-rate-2027-scadenze": { extra: true, t: "Vuoi sapere se sulla tua auto c'è un fermo?", link: [[`${D}/visura-pra`, "Richiedi la visura PRA per targa"]] },
};
for (const [slug, d] of Object.entries(DOCUMENTI)) {
  if (d.extra && !DOCUMENTI_ACCESI) continue;
  GRUPPI[`doc:${slug}`] = {
    t: d.t ?? (DOCUMENTI_ACCESI && !d.allegati ? "Preferisci riceverlo per email, senza SPID?" : "Non riesci a farlo da solo?"),
    d: DOCUMENTI_ACCESI && !d.allegati ? d.t ? "Il documento lo chiedi online in pochi minuti, senza SPID: prezzo unico scritto prima, nessun abbonamento, PDF per email." : "Lo chiedi online in pochi minuti: prezzo unico scritto prima, nessun abbonamento, PDF per email." : "Scrivici su WhatsApp quale documento ti serve: lo chiediamo noi per te e ti diciamo il costo prima.",
    link: DOCUMENTI_ACCESI ? d.link.map(([h, b]) => ({ h, b })) : [],
    whatsapp: true,
    // successioni: resta anche il riquadro di categoria; negli altri (ISEE, IMU, partita IVA) non c'entra
    categoria: Boolean(d.extra) || slug.includes("defunto"),
  };
}

if (GRUPPI.successioni && DOCUMENTI_ACCESI) GRUPPI.successioni.link.push({ h: PER_SUCCESSIONE[0], b: PER_SUCCESSIONE[1] });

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
  "certificato-medico-invalidita-civile-quanto-costa-chi-lo-fa": "domanda",
  "aggravamento-invalidita-civile-quando-come-chiederlo": "domanda",
  "invalidita-civile-respinta-percentuale-bassa-ricorso-cosa-fare": "domanda",
  "invalidita-2026-cosa-spetta-34-46-67-74-100": "domanda",
  "riforma-disabilita-roma-certificato-introduttivo-cosa-cambia": "domanda",
  "legge-104-comma-1-comma-3-differenza-benefici": "domanda",
  "indennita-accompagnamento-2026-requisiti-importo-domanda": "domanda",
  "indennita-frequenza-minori-disabilita-2026": "domanda",
  "adhd-invalidita-civile-indennita-frequenza-104": "domanda",
  "ciechi-sordi-civili-2026-importi-requisiti": "domanda",
  "esenzione-ticket-invalidita-104-lazio-codici": "domanda",
  // prima degli acquisti: quando sono accesi, negli articoli sulle successioni vince il gruppo "successioni" (che ha anche il link ai documenti)
  ...Object.fromEntries(Object.keys(DOCUMENTI).filter((s) => GRUPPI[`doc:${s}`]).map((s) => [s, `doc:${s}`])),
  ...(ACQUISTI_ACCESI ? {
    // il pagamento di gennaio è uno dei 17 articoli della PR #175: cambia gruppo solo all'accensione (11/01/2027), dopo le rimisure del 31/12 e 4/1
    "assegno-unico-gennaio-2027-pagamento-importo-isee": "famiglia",
    "assegno-unico-2027-rinnovo-isee-scadenze": "famiglia",
    "assegno-unico-2026-importi-tabella-isee": "famiglia",
    "requisiti-pensione-2027-vecchiaia-anticipata": "stima",
    "quota-64-pensione-anticipata-2027-requisiti": "stima",
    "dimissioni-online-senza-spid-come-fare": "dimissioni",
    "dimissioni-giusta-causa-naspi": "dimissioni",
    "dichiarazione-successione-roma-documenti-tempi-costi": "successioni",
    "successione-caf-o-notaio-quando-serve": "successioni",
    "tasse-successione-parenti-coniuge-figli-fratelli-nipoti": "successioni",
  } : {}),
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
  if (g.compra) bottoni.push(`<a class="servizio-box__btn servizio-box__btn--compra" href="${g.compra.h}" data-compra="${g.compra.id}">${esc(g.compra.b)}</a>`);
  if (g.whatsapp) bottoni.push(`<a class="servizio-box__btn" href="${waLink}" target="_blank" rel="noopener">${g.compra ? "Ho una domanda" : "Scrivici su WhatsApp"}</a>`);
  return `<aside class="servizio-box" data-pagefind-ignore aria-label="Servizio collegato"><p class="servizio-box__t">${esc(g.t)}</p><p class="servizio-box__d">${esc(g.d)}</p>${link ? `<ul class="servizio-box__l">${link}</ul>` : ""}<p class="servizio-box__a">${bottoni.join(" ")}</p></aside>`;
}

/** Prezzi dei pulsanti che non corrispondono alla riga di /prezzi (testo di src/pages/prezzi.astro); elenco vuoto = tutto a posto. */
export function prezziDiversi(testoPrezzi) {
  const righe = testoPrezzi.split("\n");
  return Object.values(GRUPPI).map((g) => g.compra).filter(Boolean)
    .filter((c) => !righe.some((r) => r.includes(`nome: "${c.voce}"`) && new RegExp(`(^|[^\\d.])${c.prezzo}`).test(r)) || !c.b.includes(c.prezzo))
    .map((c) => `${c.voce} ${c.prezzo}`);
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
