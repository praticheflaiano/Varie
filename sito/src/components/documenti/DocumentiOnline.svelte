<script lang="ts">
  // Documenti online (visure catastali, ispezioni ipotecarie): ordine e pagina dell'ordine.
  // Logica sul server: sito/api/_documenti/ordini.py (procedura in vault/procedure/09-documenti-online.md).
  // I prezzi arrivano dal server con il catalogo: qui non ce ne sono.
  // Scelta con pulsanti: domande in ~/data/percorso-documenti.ts, componenti Scelte e SceltaElenco (23/12/2026).
  import Scelte from "./Scelte.svelte";
  import SceltaElenco from "./SceltaElenco.svelte";
  import type { Percorso } from "~/data/percorso-documenti";
  interface Props {
    /** Indirizzo delle funzioni (progetto praticheflaiano-sito); vuoto = stesso sito. */
    api?: string;
    /** "ordina" = scelta, dati, firma e pagamento; "ordine" = stato e download di un ordine. */
    modo?: "ordina" | "ordine";
    /** Documenti ordinabili qui: uno solo sulle pagine /documenti-online/<slug>, più di uno su /visure-catastali. */
    percorsi?: Percorso[];
    whatsapp?: string;
  }
  let { api = "", modo = "ordina", percorsi = [], whatsapp = "/contatti" }: Props = $props();
  const URL_FUNZIONE = `${api}/api/documenti/ordine`;
  const CHIAVE = "pf-documenti-ordine";

  type Campo = { chiave: string; nome: string; tipo: string; obbligatorio: boolean; aiuto: string; scelte: { codice: string; nome: string }[] };
  type Voce = { id: string; nome: string; descrizione: string; tempi: string; prezzo: number; campi: Campo[] };
  type Territorio = { codice: string; nome: string; sezioni?: { codice: string; nome: string }[] };
  type Ordine = { codice: string; stato: string; titolo: string; tempi?: string; campi: { nome: string; valore: string }[]; prezzo: number; creato: string;
    pagamento: string; simula: boolean; prova: boolean; avviso?: string; file: { n: number; nome: string; scaricabile: boolean; titolo?: string }[]; parti?: { titolo: string; stato: string }[]; scade: string };

  async function chiama(corpo: Record<string, unknown>) {
    const r = await fetch(URL_FUNZIONE, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) });
    const dati = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, dati };
  }
  const euro = (c: number) => (c / 100).toLocaleString("it-IT", { minimumFractionDigits: c % 100 ? 2 : 0 }) + " €";

  // ---------- ordina ----------
  let voci = $state<Voce[]>([]);
  let attivo = $state(true);
  let prova = $state(false);
  let errore = $state("");
  let caricamento = $state(true);
  let passo = $state(1);
  let scelta = $state<Voce | null>(null);
  let valori = $state<Record<string, string>>({});
  let province = $state<Territorio[]>([]);
  let comuni = $state<Territorio[]>([]);
  let leggoComuni = $state(false);
  let elenchiDisponibili = $state(true);
  let cliente = $state({ nome: "", cognome: "", email: "", telefono: "" });
  let emailBis = $state("");
  let consensi = $state({ titolo: false, esecuzione: false, condizioni: false, privacy: false });
  let firma = $state("");
  let invio = $state(false);

  let slug = $state("");
  let risposte = $state<Record<string, string>>({});
  let tipoChiesto = "";
  const strada = $derived(percorsi.find((p) => p.slug === slug) ?? null);
  const risposto = $derived(!!strada && strada.domande.every((q) => risposte[q.chiave]));
  const idScelto = $derived(strada && risposto ? strada.voci[strada.domande.map((q) => risposte[q.chiave]).join("|")] : "");

  // Parole semplici per i campi che arrivano dal server (stesse chiavi e stessi codici: cambiano solo i testi).
  const ETICHETTE: Record<string, { nome?: string; aiuto?: string }> = {
    cf_piva: { nome: "Codice fiscale del proprietario", aiuto: "Per una successione scrivi quello del defunto. Per una società, la partita IVA." },
    foglio: { aiuto: "Un numero, per esempio 254." },
    particella: { aiuto: "Un numero. A volte è scritta \"mappale\"." },
    subalterno: { aiuto: "Il numero dell'appartamento, se c'è." },
    conservatoria: { aiuto: "Il nome dell'ufficio, per esempio ROMA 1. Se non lo sai, scegli \"in tutta Italia\": ti dice quali sono." },
  };
  const DOMANDE: Record<string, string> = { tipo_catasto: "Che immobile è?", tipo_visura: "Attuale o storica?", tipo_registro: "Che numero hai?", tipo_nota: "Che nota è?", "tipo di veicolo": "Che veicolo è?" };
  const OPZIONI: Record<string, { titolo: string; testo?: string }> = {
    "tipo_catasto:F": { titolo: "Casa o altro edificio", testo: "Appartamento, box, cantina, negozio, ufficio." },
    "tipo_catasto:T": { titolo: "Terreno" },
    "tipo_catasto:TF": { titolo: "Case e terreni", testo: "Tutto quello che risulta." },
    "tipo_visura:ordinaria": { titolo: "Attuale", testo: "La situazione di oggi." },
    "tipo_visura:storica": { titolo: "Storica", testo: "Anche il passato: vecchi proprietari, categoria e rendita." },
    "tipo_registro:generale": { titolo: "Registro generale" }, "tipo_registro:particolare": { titolo: "Registro particolare" },
    AUTOVEICOLO: { titolo: "Auto, furgone o camion" }, MOTOVEICOLO: { titolo: "Moto o scooter" }, RIMORCHIO: { titolo: "Rimorchio" },
  };
  // Nei pacchetti le etichette giuste arrivano dal server (CAMPI_PACCHETTO in ordini.py): qui non si sostituiscono.
  const insieme = $derived(!!scelta?.id.startsWith("pacchetto-"));
  const nomeCampo = (c: Campo) => insieme ? c.nome : ETICHETTE[c.chiave]?.nome ?? c.nome;
  const aiutoCampo = (c: Campo) => insieme && c.aiuto ? c.aiuto : ETICHETTE[c.chiave]?.aiuto ?? c.aiuto;
  const domandaCampo = (c: Campo) => (c.chiave === "tipo_catasto" && c.scelte.length === 3 ? "Cosa vuoi vedere?" : DOMANDE[c.chiave] ?? DOMANDE[c.nome.toLowerCase()] ?? c.nome);
  const opzioniCampo = (c: Campo) => [
    ...c.scelte.map((s) => { const o = OPZIONI[`${c.chiave}:${s.codice}`] ?? OPZIONI[s.codice]; return { valore: s.codice, titolo: o?.titolo ?? s.nome, testo: o?.testo }; }),
    ...(c.obbligatorio ? [] : [{ valore: "", titolo: "Non lo so" }]),
  ];
  const leggibile = (c: Campo) => opzioniCampo(c).find((o) => o.valore && o.valore === valori[c.chiave])?.titolo ?? province.find((p) => c.tipo === "provincia" && p.codice === valori[c.chiave])?.nome ?? valori[c.chiave];
  const nomeCompleto = $derived(scelta ? scelta.nome + (valori.tipo_visura === "storica" ? " (storica)" : "") : "");
  const campiScelta = $derived(scelta ? scelta.campi.filter((c) => c.scelte.length) : []);
  // La sezione serve solo in pochi comuni: il campo compare solo lì.
  const campiTesto = $derived(scelta ? scelta.campi.filter((c) => !c.scelte.length && (c.tipo !== "sezione" || (elenchiDisponibili ? sezioniComune.length > 0 : true))) : []);

  const tipoTerritorio = $derived((valori.tipo_catasto || "F") === "T" ? "T" : "F");
  const sezioniComune = $derived(comuni.find((c) => c.codice === valori.comune)?.sezioni ?? []);

  async function caricaCatalogo() {
    const { ok, dati } = await chiama({ azione: "catalogo" });
    caricamento = false;
    if (!ok) { errore = "Il servizio non risponde in questo momento. Riprova tra poco o scrivici su WhatsApp."; return; }
    voci = dati.voci || [];
    attivo = dati.attivo !== false; prova = !!dati.prova;
    if (!attivo) return;
    if (percorsi.length === 1) slug = percorsi[0].slug;
    // Arrivo da un pulsante o dalla ricerca: ?doc=<voce>&tipo=storica = scelte già fatte.
    const q = new URLSearchParams(location.search);
    const doc = q.get("doc") || "", tipo = q.get("tipo") || "";
    for (const p of percorsi) {
      const caso = Object.keys(p.voci).find((k) => p.voci[k] === doc);
      if (caso === undefined) continue;
      slug = p.slug;
      p.domande.forEach((d, i) => (risposte[d.chiave] = caso.split("|")[i]));
    }
    if (tipo === "storica" || tipo === "ordinaria") {
      if (strada?.domande.some((d) => d.chiave === "tipo")) risposte.tipo = tipo; else tipoChiesto = tipo;
    }
    aggiorna();
  }

  /** Dopo ogni risposta: se le domande sono finite prepara i campi, tenendo quello che la persona ha già scritto. */
  function aggiorna() {
    errore = "";
    const v = idScelto ? voci.find((x) => x.id === idScelto) ?? null : null;
    if (idScelto && !v) { scelta = null; errore = "Questo documento oggi non è disponibile online. Scrivici su WhatsApp e lo chiediamo noi per te."; return; }
    if (!v || v.id === scelta?.id) { if (!v) scelta = null; return; }
    const prima = valori;
    valori = {}; comuni = []; scelta = v;
    for (const c of v.campi) {
      if (c.scelte.length && c.obbligatorio) valori[c.chiave] = c.scelte.some((s) => s.codice === prima[c.chiave]) ? prima[c.chiave] : c.scelte[0].codice;
      else if (["cf_piva", "foglio", "particella", "subalterno", "conservatoria", "field0", "field1"].includes(c.chiave) && !c.scelte.length && prima[c.chiave]) valori[c.chiave] = prima[c.chiave];
    }
    if (tipoChiesto && v.campi.some((c) => c.chiave === "tipo_visura")) { valori.tipo_visura = tipoChiesto; tipoChiesto = ""; }
    if (v.campi.some((c) => c.tipo === "provincia")) { caricaProvince(); if (prima.provincia) cambiaProvincia(prima.provincia); }
  }
  function scegliDocumento(s: string) { slug = s; risposte = {}; valori = {}; scelta = null; aggiorna(); }
  function rispondi(chiave: string, valore: string) { risposte[chiave] = valore; aggiorna(); }

  async function caricaProvince() {
    const { ok, dati } = await chiama({ azione: "territorio", tipo_catasto: tipoTerritorio });
    province = ok ? dati.voci : []; elenchiDisponibili = ok && dati.disponibile !== false && province.length > 0;
  }
  async function caricaComuni(sigla: string) {
    comuni = [];
    if (!sigla) return;
    leggoComuni = true;
    const { ok, dati } = await chiama({ azione: "territorio", provincia: sigla, tipo_catasto: tipoTerritorio });
    leggoComuni = false;
    if (valori.provincia !== sigla) return;   // nel frattempo ha cambiato provincia
    comuni = ok ? dati.voci : [];
    // Elenco dei comuni non leggibile (Catasto che non risponde): campi liberi, il server ricontrolla comunque.
    if (!ok || dati.disponibile === false || !comuni.length) elenchiDisponibili = false;
  }

  function cambiaProvincia(sigla: string) { valori.provincia = sigla; valori.comune = ""; valori.sezione = ""; caricaComuni(sigla); }
  function cambiaTipo(codice: string) {
    valori.tipo_catasto = codice;
    if (scelta?.campi.some((c) => c.tipo === "provincia")) { valori.comune = ""; valori.sezione = ""; caricaProvince(); if (valori.provincia) caricaComuni(valori.provincia); }
  }

  // Controllo del codice prima di pagare (22/12/2026): un codice sbagliato dà un esito vuoto che non si rimborsa.
  // Codice fiscale: carattere di controllo, anche con omocodia; 11 cifre (partita IVA o ente): cifra di controllo.
  function codiceValido(grezzo: string) {
    const c = grezzo.replace(/\s/g, "").toUpperCase();
    if (/^\d{11}$/.test(c)) {
      let s = 0;
      for (let i = 0; i < 11; i++) { let n = Number(c[i]); if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; }
      return s % 10 === 0;
    }
    if (!/^[A-Z]{6}[0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/.test(c)) return false;
    const dispari = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25, 24, 23];
    let s = 0;
    for (let i = 0; i < 15; i++) { const n = /\d/.test(c[i]) ? Number(c[i]) : c.charCodeAt(i) - 65; s += i % 2 ? n : dispari[n]; }
    return String.fromCharCode(65 + (s % 26)) === c[15];
  }
  // Passi dell'ordine come pagine virtuali (senza cookie e senza dati della persona): si vede dove ci si ferma.
  function traccia(nome: string) {
    try { (window as any).va?.("pageview", { route: `/_ordine/${nome}`, path: `/_ordine/${nome}/${scelta?.id ?? "nessuno"}` }); } catch {}
  }

  // Ordine pagato e PDF scaricato (Antonio, 23/12/2026): una volta per ordine e per browser, solo il nome del documento.
  function tracciaOrdine(nome: "pagato" | "scaricato") {
    if (!ordine || ordine.prova) return;
    try { const k = `pf-doc-${nome}-${codice}`; if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch {}
    const w = window as any, doc = ordine.titolo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    try { w.va?.("pageview", { route: `/_ordine/${nome}`, path: `/_ordine/${nome}/${doc}` }); } catch {}
    try { w.gtag?.("event", `documento_${nome}`, { documento: doc, value: ordine.prezzo / 100, currency: "EUR" }); } catch {}
    try { if (w.__pfClarity) { w.clarity("event", `documento_${nome}`); w.clarity("upgrade", `documento_${nome}`); } } catch {}
  }

  function manca(c: Campo, testo: string) {
    errore = testo;
    queueMicrotask(() => document.getElementById(`doc-${c.chiave}`)?.focus());
    return false;
  }
  function datiDocumentoCompleti() {
    if (!scelta) { errore = "Rispondi prima alle domande qui sopra."; return false; }
    for (const c of [...campiScelta, ...campiTesto]) {
      const v = (valori[c.chiave] || "").trim(), nome = nomeCampo(c);
      if (c.obbligatorio && !v) return manca(c, `Manca: ${nome}.`);
      if (v && c.tipo === "integer" && !/^\d{1,9}$/.test(v)) return manca(c, `${nome}: scrivi solo il numero.`);
      if (v && c.tipo === "taxCode" && !codiceValido(v)) return manca(c, `${nome}: c'è un errore di battitura. Ricontrolla il codice sulla tessera sanitaria (16 caratteri) o la partita IVA (11 cifre).`);
    }
    errore = ""; return true;
  }
  function vaiA(n: number) {
    if (n === 2 && !datiDocumentoCompleti()) return;
    if (n === 2) traccia("dati-completi");
    passo = n; errore = "";
    queueMicrotask(() => { const h = document.getElementById("doc-passo"); h?.focus({ preventScroll: true }); h?.scrollIntoView({ block: "center" }); });
  }

  const firmaOk = $derived.by(() => {
    const norm = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter(Boolean).join(" ");
    const f = norm(firma);
    return !!f && (f === norm(`${cliente.nome} ${cliente.cognome}`) || f === norm(`${cliente.cognome} ${cliente.nome}`));
  });
  // Cosa manca per confermare: il pulsante resta attivo e lo dice, invece di restare spento senza spiegazioni.
  const mancano = $derived([
    ...(cliente.nome.trim() ? [] : ["il nome"]),
    ...(cliente.cognome.trim() ? [] : ["il cognome"]),
    ...(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cliente.email.trim()) ? [] : ["un'email valida"]),
    ...(cliente.email.trim().toLowerCase() === emailBis.trim().toLowerCase() ? [] : ["la stessa email nei due campi (controlla che non ci siano errori)"]),
    ...(cliente.telefono.replace(/\D/g, "").length >= 9 ? [] : ["un numero di cellulare valido"]),
    ...(consensi.titolo && consensi.esecuzione && consensi.condizioni && consensi.privacy ? [] : ["le dichiarazioni da spuntare (sono 4)"]),
    ...(firmaOk ? [] : ["la firma: scrivi nome e cognome uguali ai tuoi dati"]),
  ]);

  async function invia(e: SubmitEvent) {
    e.preventDefault();
    if (!scelta || invio) return;
    if (mancano.length) { errore = `Per continuare manca: ${mancano.join("; ")}.`; return; }
    invio = true; errore = "";
    const { ok, dati } = await chiama({ azione: "crea", documento: scelta.id, valori, cliente, consensi, firma });
    invio = false;
    if (!ok) { errore = dati.dettaglio || (dati.errore === "non-attivo" ? "Il servizio non è ancora attivo." : "Non siamo riusciti a registrare l'ordine. Riprova."); return; }
    try { localStorage.setItem(CHIAVE, JSON.stringify({ o: dati.ordine.codice, email: dati.email })); } catch {}
    traccia("creato");
    location.href = `/visure-catastali/ordine#o=${dati.ordine.codice}`;
  }

  // ---------- ordine ----------
  let ordine = $state<Ordine | null>(null);
  let codice = $state("");
  let email = $state("");
  let chiediEmail = $state(false);
  let pagante = $state("");
  let messaggio = $state("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controlli = 0;

  async function leggiOrdine() {
    clearTimeout(timer);
    const { ok, status, dati } = await chiama({ azione: "stato", o: codice, email });
    caricamento = false;
    if (!ok) { ordine = null; chiediEmail = true; errore = status === 404 ? (dati.suggerimento ? `Questo ordine è stato fatto con un'altra email: ${dati.suggerimento}. Scrivi quella.` : "Ordine non trovato: apri di nuovo il link che ti abbiamo mandato per email.") : "Il servizio non risponde. Riprova tra poco."; return; }
    ordine = dati.ordine; chiediEmail = false; errore = "";
    if (ordine!.stato !== "attesa_pagamento") tracciaOrdine("pagato");
    try { localStorage.setItem(CHIAVE, JSON.stringify({ o: codice, email })); } catch {}
    if (["attesa_pagamento", "pagato", "in_lavorazione"].includes(ordine!.stato) && controlli < 60) {
      controlli++; timer = setTimeout(leggiOrdine, controlli < 18 ? 10000 : 60000);
    }
  }
  function apriConEmail(e: SubmitEvent) { e.preventDefault(); caricamento = true; leggiOrdine(); }

  async function simula() {
    const { ok, dati } = await chiama({ azione: "simula", o: codice, email });
    if (ok) ordine = dati.ordine;
    leggiOrdine();
  }
  async function reclama(e: SubmitEvent) {
    e.preventDefault();
    const { ok, dati } = await chiama({ azione: "reclama", o: codice, email, pagante });
    if (ok) { ordine = dati.ordine; messaggio = ordine!.stato === "attesa_pagamento" ? "Non troviamo ancora un pagamento con questi dati. Se hai appena pagato, aspetta un minuto e riprova." : ""; }
  }
  async function scarica(n: number) {
    const { ok, dati } = await chiama({ azione: "file", o: codice, email, n });
    if (!ok) { messaggio = "Download non riuscito: riprova o rispondi all'email che ti abbiamo mandato."; return; }
    const byte = Uint8Array.from(atob(dati.base64), (c) => c.charCodeAt(0));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([byte], { type: dati.tipo }));
    a.download = dati.nome; a.click();
    tracciaOrdine("scaricato");
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  $effect(() => {
    if (modo === "ordina") { caricaCatalogo(); return; }
    codice = (location.hash.match(/o=([A-Za-z0-9_-]{16,40})/) || [])[1] || "";
    let salvato: { o?: string; email?: string } = {};
    try { salvato = JSON.parse(localStorage.getItem(CHIAVE) || "{}"); } catch {}
    // Ritorno dal pagamento GHL: l'indirizzo non ha il codice, che è rimasto in questo browser.
    if (!codice && salvato.o && /^[A-Za-z0-9_-]{16,40}$/.test(salvato.o)) { codice = salvato.o; history.replaceState(null, "", `#o=${codice}`); }
    if (!codice) { caricamento = false; errore = "Manca il codice dell'ordine: apri il link che ti abbiamo mandato per email."; return; }
    if (salvato.o === codice && salvato.email) { email = salvato.email; leggiOrdine(); } else { caricamento = false; chiediEmail = true; }
    return () => clearTimeout(timer);
  });

  const STATI: Record<string, { titolo: string; testo: string }> = {
    attesa_pagamento: { titolo: "In attesa del pagamento", testo: "Il tuo ordine è registrato. Appena il pagamento è confermato, la richiesta parte da sola." },
    pagato: { titolo: "Pagamento ricevuto", testo: "Stiamo inviando la richiesta all'ente." },
    in_lavorazione: { titolo: "Richiesta in corso", testo: "L'ente sta preparando il documento. Puoi chiudere questa pagina: quando è pronto ti mandiamo un'email con il link." },
    pronto: { titolo: "Il tuo documento è pronto", testo: "Scaricalo qui sotto. Lo ritrovi da questo link per 12 mesi." },
    da_verificare: { titolo: "Lo stiamo verificando", testo: "L'ente non ci ha ancora consegnato il documento. Lo segue un nostro operatore, che ti scrive entro il primo giorno lavorativo. Se il documento non si può avere, ti rimborsiamo." },
  };

  // Pacchetti: l'ordine ha più documenti, ognuno con il suo stato.
  const PARTE: Record<string, string> = { pronto: "pronto", in_lavorazione: "in arrivo", problema: "lo stiamo verificando" };
  const STATI_PACCHETTO: Record<string, { titolo: string; testo: string }> = {
    pagato: { titolo: "Pagamento ricevuto", testo: "Stiamo inviando le richieste agli enti." },
    in_lavorazione: { titolo: "Richieste in corso", testo: "Gli enti stanno preparando i documenti. Puoi chiudere questa pagina: quando sono tutti pronti ti mandiamo un'email con il link." },
    pronto: { titolo: "I tuoi documenti sono pronti", testo: "Scaricali qui sotto. Li ritrovi da questo link per 12 mesi." },
    da_verificare: { titolo: "Ne stiamo verificando uno", testo: "Un documento non è ancora arrivato. Lo segue un nostro operatore, che ti scrive entro il primo giorno lavorativo. Se non si può avere, te lo rimborsiamo." },
  };

  const input = "w-full rounded-2xl border-2 border-[#C9C9D9] bg-white px-4 py-3 text-base text-[#14142B] focus:border-[#5B3DF5] focus:outline-none";
  const etichetta = "mb-1.5 block text-sm font-bold text-[#14142B]";
  const bottone = "rounded-full bg-[#5B3DF5] px-7 py-3.5 font-bold text-white shadow-[0_6px_0_#14142B] disabled:opacity-50";
  const secondario = "rounded-full border-2 border-[#14142B] bg-white px-6 py-3 font-bold text-[#14142B]";
</script>

{#if modo === "ordina"}
  <div class="rounded-[28px] bg-[#F7F7FB] p-5 sm:p-8">
    {#if prova}
      <p class="mb-5 rounded-2xl bg-[#FFF4D6] p-3 text-sm text-[#14142B]"><b>Versione di prova.</b> Il servizio non è ancora aperto: i documenti sono finti e il pagamento è simulato.</p>
    {/if}
    {#if caricamento}
      <p class="text-[#3F3F5A]">Carico i documenti disponibili…</p>
    {:else if !attivo}
      <p class="text-lg text-[#14142B]">Il servizio non è ancora attivo. Per un documento scrivici su WhatsApp o vieni in ufficio.</p>
    {:else}
      <ol class="mb-6 flex flex-wrap gap-2 text-sm font-bold" aria-label="Passi dell'ordine">
        {#each ["Scegli e scrivi i dati", "Firma e paga"] as nome, i}
          <li class="rounded-full px-4 py-1.5 {passo === i + 1 ? 'bg-[#5B3DF5] text-white' : 'bg-white text-[#3F3F5A]'}" aria-current={passo === i + 1 ? "step" : undefined}>{i + 1}. {nome}</li>
        {/each}
      </ol>

      {#if passo === 1}
        <h3 id="doc-passo" tabindex="-1" class="sr-only">Scegli e scrivi i dati</h3>
        <div class="do-domande">
          {#if percorsi.length > 1}
            <Scelte id="doc-quale" domanda="Quale documento ti serve?" opzioni={percorsi.map((p) => ({ valore: p.slug, titolo: p.nome, testo: p.testo }))} valore={slug} onscelta={scegliDocumento} />
          {/if}
          {#each strada?.domande ?? [] as q (slug + q.chiave)}
            <Scelte id={`doc-q-${q.chiave}`} domanda={q.domanda} opzioni={q.opzioni} valore={risposte[q.chiave] ?? ""} onscelta={(v) => rispondi(q.chiave, v)} />
          {/each}

          {#if scelta}
            {#each campiScelta as c (scelta.id + c.chiave)}
              <Scelte id={`doc-${c.chiave}`} domanda={domandaCampo(c)} opzioni={opzioniCampo(c)} valore={valori[c.chiave] ?? ""} onscelta={(v) => (c.chiave === "tipo_catasto" ? cambiaTipo(v) : (valori[c.chiave] = v))} />
            {/each}

            <div>
              <h4 class="do-titolo">Scrivi i dati</h4>
              <div class="mt-3 grid gap-4 sm:grid-cols-2">
                {#each campiTesto as c (scelta.id + c.chiave)}
                  {@const id = `doc-${c.chiave}`}
                  {@const aiuto = aiutoCampo(c)}
                  <div class={c.tipo === "taxCode" ? "sm:col-span-2" : ""}>
                    {#if c.tipo === "provincia" && elenchiDisponibili}
                      <SceltaElenco {id} etichetta="Provincia" voci={province} valore={valori.provincia || ""} rapide={["RM"]} segnaposto="Scrivi le prime lettere" sigla onscelta={cambiaProvincia} />
                    {:else if c.tipo === "comune" && elenchiDisponibili}
                      <SceltaElenco {id} etichetta="Comune" voci={comuni} valore={valori.comune || ""} rapide={valori.provincia === "RM" ? ["ROMA"] : []} segnaposto="Scrivi le prime lettere" bloccato={!valori.provincia ? "Prima scegli la provincia" : leggoComuni ? "Carico i comuni…" : ""} onscelta={(v) => { valori.comune = v; valori.sezione = ""; }} />
                    {:else if c.tipo === "sezione" && elenchiDisponibili}
                      <SceltaElenco {id} etichetta="Sezione (se la conosci)" voci={sezioniComune} valore={valori.sezione || ""} rapide={sezioniComune.length <= 8 ? sezioniComune.map((s) => s.codice) : []} segnaposto="Scrivi la sezione" onscelta={(v) => (valori.sezione = v)} />
                    {:else}
                      <label class={etichetta} for={id}>{nomeCampo(c)}{c.obbligatorio ? "" : " (facoltativo)"}</label>
                      <input {id} class={input} bind:value={valori[c.chiave]} autocomplete="off"
                        inputmode={c.tipo === "integer" || c.tipo === "rea" ? "numeric" : undefined}
                        style={c.tipo === "taxCode" || c.nome === "Targa" ? "text-transform:uppercase" : undefined}
                        maxlength={c.tipo === "taxCode" ? 16 : c.tipo === "provincia" || c.tipo === "cciaa" ? 2 : 60}
                        aria-describedby={aiuto ? `${id}-aiuto` : undefined} />
                      {#if aiuto}<p id={`${id}-aiuto`} class="mt-1 text-sm text-[#3F3F5A]">{aiuto}</p>{/if}
                    {/if}
                  </div>
                {/each}
              </div>
              {#if strada?.senzaDati && campiTesto.some((c) => c.chiave === "foglio")}
                {@const sd = strada.senzaDati}
                <div class="do-senza">
                  <p>{sd.testo}</p>
                  {#if sd.href}<a href={sd.href}>{sd.pulsante}</a>
                  {:else}<button type="button" onclick={() => { for (const [k, v] of Object.entries(sd.risposte ?? {})) risposte[k] = v; aggiorna(); queueMicrotask(() => document.getElementById("doc-cf_piva")?.focus()); }}>{sd.pulsante}</button>{/if}
                </div>
              {/if}
              {#if campiTesto.some((c) => c.tipo === "rea")}
                <div class="do-senza"><p>Non hai il numero REA? Mandaci il nome o la partita IVA dell'impresa: ti aiutiamo noi.</p><a href={whatsapp} target="_blank" rel="noopener">Scrivici su WhatsApp</a></div>
              {/if}
            </div>
          {/if}
        </div>

        {#if errore}<p class="mt-5 font-bold text-[#B81F56]" role="alert">{errore}</p>{/if}
        {#if scelta}
          <div class="do-riepilogo">
            <p><span class="do-riepilogo-nome">{nomeCompleto}</span><span>{euro(scelta.prezzo)} IVA compresa · {scelta.tempi}</span></p>
            <button type="button" class="do-avanti" onclick={() => vaiA(2)}>Avanti</button>
          </div>
        {/if}
      {:else if passo === 2 && scelta}
        <form onsubmit={invia} novalidate>
          <h3 id="doc-passo" tabindex="-1" class="text-2xl font-extrabold text-[#14142B]">I tuoi dati, la firma e il pagamento</h3>
          <div class="mt-4 rounded-2xl bg-white p-4 text-[#14142B]">
            <p class="font-extrabold">{nomeCompleto} · {euro(scelta.prezzo)} IVA compresa</p>
            <ul class="mt-2 text-sm text-[#3F3F5A]">
              {#each scelta.campi.filter((c) => valori[c.chiave]) as c}
                <li>{c.scelte.length ? domandaCampo(c).replace("?", "") : nomeCampo(c)}: <b>{leggibile(c)}</b></li>
              {/each}
            </ul>
          </div>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label class={etichetta} for="doc-nome">Nome</label><input id="doc-nome" name="first_name" class={input} bind:value={cliente.nome} autocomplete="given-name" /></div>
            <div><label class={etichetta} for="doc-cognome">Cognome</label><input id="doc-cognome" name="last_name" class={input} bind:value={cliente.cognome} autocomplete="family-name" /></div>
            <div><label class={etichetta} for="doc-email">Email</label><input id="doc-email" name="email" type="email" class={input} bind:value={cliente.email} autocomplete="email" aria-describedby="doc-email-aiuto" />
              <p id="doc-email-aiuto" class="mt-1 text-sm text-[#3F3F5A]">Ti mandiamo qui il documento. Usa la stessa email anche per pagare.</p></div>
            <div><label class={etichetta} for="doc-email-bis">Ripeti l'email</label><input id="doc-email-bis" type="email" class={input} bind:value={emailBis} autocomplete="off" aria-describedby="doc-email-bis-aiuto" />
              <p id="doc-email-bis-aiuto" class="mt-1 text-sm {emailBis && !cliente.email.trim().toLowerCase().startsWith(emailBis.trim().toLowerCase()) ? 'font-bold text-[#B81F56]' : 'text-[#3F3F5A]'}">{emailBis && !cliente.email.trim().toLowerCase().startsWith(emailBis.trim().toLowerCase()) ? "Le due email sono diverse: controllale." : "Serve a evitare errori: il documento arriva lì."}</p></div>
            <div><label class={etichetta} for="doc-telefono">Cellulare</label><input id="doc-telefono" name="phone" type="tel" class={input} bind:value={cliente.telefono} autocomplete="tel" aria-describedby="doc-telefono-aiuto" />
              <p id="doc-telefono-aiuto" class="mt-1 text-sm text-[#3F3F5A]">Lo usiamo solo se c'è un problema con il tuo ordine.</p></div>
          </div>
          <fieldset class="mt-6 space-y-3 text-[#14142B]">
            <legend class="mb-2 text-lg font-extrabold">Dichiarazioni</legend>
            <label class="flex gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0" bind:checked={consensi.titolo} /><span>Chiedo il documento per un interesse lecito (per esempio i miei immobili, una successione, una compravendita, un contratto) e userò i dati solo per questo, nel rispetto della legge e della riservatezza delle persone indicate.</span></label>
            <label class="flex gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0" bind:checked={consensi.esecuzione} /><span>Chiedo che la richiesta parta subito dopo il pagamento e so che, una volta partita, perdo il diritto di recesso (Codice del consumo, art. 59, comma 1, lettere a e o).</span></label>
            <label class="flex gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0" bind:checked={consensi.condizioni} /><span>Ho letto e accetto le <a href="#condizioni" class="font-bold text-[#4B2FE0] underline">condizioni del servizio</a>.</span></label>
            <label class="flex gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0" bind:checked={consensi.privacy} /><span>Ho letto l'<a href="/privacy" target="_blank" rel="noopener" class="font-bold text-[#4B2FE0] underline">informativa privacy</a>.</span></label>
          </fieldset>
          <div class="mt-6">
            <label class={etichetta} for="doc-firma">Firma: scrivi il tuo nome e cognome</label>
            <input id="doc-firma" class={input} bind:value={firma} autocomplete="off" aria-describedby="doc-firma-aiuto" />
            <p id="doc-firma-aiuto" class="mt-1 text-sm text-[#3F3F5A]">Scrivendo nome e cognome firmi le dichiarazioni qui sopra (firma elettronica semplice). Registriamo data e ora.</p>
          </div>
          {#if errore}<p class="mt-4 font-bold text-[#B81F56]" role="alert">{errore}</p>{/if}
          <div class="mt-6 flex flex-wrap gap-3">
            <button type="submit" class={bottone} disabled={invio}>{invio ? "Registro l'ordine…" : `Conferma e vai al pagamento (${euro(scelta.prezzo)})`}</button>
            <button type="button" class={secondario} onclick={() => vaiA(1)}>Correggi i dati</button>
          </div>
        </form>
      {/if}
    {/if}
  </div>
{:else}
  <div class="rounded-[28px] bg-[#F7F7FB] p-5 sm:p-8" aria-live="polite">
    {#if caricamento}
      <p class="text-[#3F3F5A]">Apro il tuo ordine…</p>
    {:else if chiediEmail}
      <form onsubmit={apriConEmail} novalidate>
        <label class={etichetta} for="doc-apri-email">Scrivi l'email con cui hai fatto l'ordine</label>
        <input id="doc-apri-email" name="email" type="email" class={input} bind:value={email} autocomplete="email" />
        {#if errore}<p class="mt-3 font-bold text-[#B81F56]" role="alert">{errore}</p>{/if}
        <button type="submit" class="mt-4 {bottone}">Apri l'ordine</button>
      </form>
    {:else if ordine}
      {@const s = (ordine.parti && STATI_PACCHETTO[ordine.stato]) || STATI[ordine.stato] || STATI.in_lavorazione}
      {#if ordine.prova}<p class="mb-4 rounded-2xl bg-[#FFF4D6] p-3 text-sm text-[#14142B]"><b>Versione di prova:</b> documento finto, pagamento simulato.</p>{/if}
      <h2 class="text-2xl font-extrabold text-[#14142B]">{s.titolo}</h2>
      <p class="mt-2 text-lg text-[#3F3F5A]">{s.testo}</p>
      {#if ordine.tempi && ["attesa_pagamento", "pagato", "in_lavorazione"].includes(ordine.stato)}<p class="mt-2 font-bold text-[#14142B]">Tempi di consegna: {ordine.tempi}.</p>{/if}
      <div class="mt-4 rounded-2xl bg-white p-4 text-[#14142B]">
        <p class="font-extrabold">{ordine.titolo} · {euro(ordine.prezzo)}</p>
        {#if ordine.parti}<ul class="mt-2 grid gap-1">{#each ordine.parti as p}<li>{p.titolo}{#if ordine.stato !== "attesa_pagamento"}: <b>{PARTE[p.stato] ?? "in arrivo"}</b>{/if}</li>{/each}</ul>{/if}
        <ul class="mt-2 text-sm text-[#3F3F5A]">{#each ordine.campi as c}<li>{c.nome}: <b>{c.valore}</b></li>{/each}</ul>
      </div>
      {#if ordine.stato === "attesa_pagamento"}
        <div class="mt-5 flex flex-wrap gap-3">
          {#if ordine.pagamento}<a href={ordine.pagamento} class="{bottone} no-underline hover:text-white">Paga {euro(ordine.prezzo)} in modo sicuro</a>{/if}
          {#if ordine.simula}<button type="button" class={bottone} onclick={simula}>Simula il pagamento (prova)</button>{/if}
        </div>
        <form class="mt-6 rounded-2xl border-2 border-[#E4E4EE] bg-white p-4" onsubmit={reclama} novalidate>
          <label class={etichetta} for="doc-pagante">Hai già pagato con un'altra email o un altro cellulare? Scrivili qui</label>
          <input id="doc-pagante" class={input} bind:value={pagante} autocomplete="off" />
          <button type="submit" class="mt-3 {secondario}">Collega il pagamento</button>
        </form>
      {:else if ordine.stato === "pronto" || ordine.file.length}
        {#if ordine.stato !== "pronto"}<p class="mt-5 font-bold text-[#14142B]">Questi sono già pronti:</p>{/if}
        {#if ordine.avviso}<p class="mt-4 rounded-2xl bg-white p-3 text-[#14142B]">{ordine.avviso}</p>{/if}
        <div class="mt-5 flex flex-wrap gap-3">
          {#each ordine.file as f}
            {#if f.scaricabile}<button type="button" class={bottone} onclick={() => scarica(f.n)} aria-label={f.titolo ? undefined : `Scarica il PDF ${f.nome}`}>{f.titolo ? `Scarica: ${f.titolo}` : "Scarica il PDF"}</button>
            {:else}<p class="text-[#14142B]">Il file è troppo grande per il download da qui: te lo mandiamo per email.</p>{/if}
          {/each}
        </div>
        <p class="mt-3 text-sm text-[#3F3F5A]">Disponibile fino al {ordine.scade.split("-").reverse().join("/")}.</p>
      {/if}
      {#if messaggio}<p class="mt-4 font-bold text-[#14142B]" role="status">{messaggio}</p>{/if}
    {:else if errore}
      <p class="font-bold text-[#B81F56]" role="alert">{errore}</p>
    {/if}
  </div>
{/if}

<style>
  .do-domande { display: grid; gap: 28px; }
  .do-titolo { font-size: 1.25rem; font-weight: 800; color: #14142B; }
  .do-senza { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-top: 18px; padding: 16px; border-radius: 18px; background: #FFF4D6; color: #14142B; }
  .do-senza p { flex: 1 1 260px; }
  .do-senza a, .do-senza button { display: inline-flex; align-items: center; min-height: 46px; padding: 8px 18px; border: 2px solid #14142B; border-radius: 999px; background: #fff; color: #14142B; font-weight: 700; text-decoration: none; cursor: pointer; }
  .do-riepilogo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; margin-top: 28px; padding: 18px 20px; border-radius: 22px; background: #14142B; color: #fff; }
  .do-riepilogo p { flex: 1 1 220px; }
  .do-riepilogo-nome { display: block; color: #D4FF4F; font-size: 1.15rem; font-weight: 800; }
  .do-avanti { min-height: 54px; padding: 12px 34px; border: 0; border-radius: 999px; background: #D4FF4F; color: #14142B; font-size: 1.1rem; font-weight: 800; cursor: pointer; }
  .do-avanti:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
  @media (max-width: 480px) { .do-avanti { width: 100%; } }
</style>
