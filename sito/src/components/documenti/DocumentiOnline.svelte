<script lang="ts">
  // Documenti online (visure catastali, ispezioni ipotecarie): ordine e pagina dell'ordine.
  // Logica sul server: sito/api/_documenti/ordini.py (procedura in vault/procedure/09-documenti-online.md).
  // I prezzi arrivano dal server con il catalogo: qui non ce ne sono.
  interface Props {
    /** Indirizzo delle funzioni (progetto praticheflaiano-sito); vuoto = stesso sito. */
    api?: string;
    /** "ordina" = scelta, dati, firma e pagamento; "ordine" = stato e download di un ordine. */
    modo?: "ordina" | "ordine";
    /** Solo queste voci (pagine /documenti-online/<slug>); con una sola voce si parte dai dati. */
    documenti?: string[];
  }
  let { api = "", modo = "ordina", documenti = [] }: Props = $props();
  const URL_FUNZIONE = `${api}/api/documenti/ordine`;
  const CHIAVE = "pf-documenti-ordine";

  type Campo = { chiave: string; nome: string; tipo: string; obbligatorio: boolean; aiuto: string; scelte: { codice: string; nome: string }[] };
  type Voce = { id: string; nome: string; descrizione: string; tempi: string; prezzo: number; campi: Campo[] };
  type Territorio = { codice: string; nome: string; sezioni?: { codice: string; nome: string }[] };
  type Ordine = { codice: string; stato: string; titolo: string; tempi?: string; campi: { nome: string; valore: string }[]; prezzo: number; creato: string;
    pagamento: string; simula: boolean; prova: boolean; avviso?: string; file: { n: number; nome: string; scaricabile: boolean }[]; scade: string };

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
  let elenchiDisponibili = $state(true);
  let cliente = $state({ nome: "", cognome: "", email: "", telefono: "" });
  let consensi = $state({ titolo: false, esecuzione: false, condizioni: false, privacy: false });
  let firma = $state("");
  let invio = $state(false);

  const tipoTerritorio = $derived((valori.tipo_catasto || "F") === "T" ? "T" : "F");
  const sezioniComune = $derived(comuni.find((c) => c.codice === valori.comune)?.sezioni ?? []);

  async function caricaCatalogo() {
    const { ok, dati } = await chiama({ azione: "catalogo" });
    caricamento = false;
    if (!ok) { errore = "Il servizio non risponde in questo momento. Riprova tra poco o scrivici su WhatsApp."; return; }
    const tutte: Voce[] = dati.voci || [];
    voci = documenti.length ? documenti.map((id) => tutte.find((v) => v.id === id)).filter((v): v is Voce => !!v) : tutte;
    attivo = dati.attivo !== false; prova = !!dati.prova;
    if (documenti.length && !voci.length) errore = "Questo documento oggi non è disponibile online. Scrivici su WhatsApp e lo chiediamo noi per te.";
    else if (attivo) {
      // Arrivo dalla barra di ricerca (RicercaDocumenti): ?doc=<voce>&tipo=storica = documento e tipo già scelti.
      const q = new URLSearchParams(location.search);
      const chiesta = voci.find((v) => v.id === q.get("doc"));
      if (chiesta) {
        scegli(chiesta, false);
        const tipo = q.get("tipo");
        if (tipo && chiesta.campi.find((c) => c.chiave === "tipo_visura")?.scelte.some((s) => s.codice === tipo)) valori.tipo_visura = tipo;
      } else if (documenti.length === 1 && voci.length === 1) scegli(voci[0], false);
    }
  }

  async function caricaProvince() {
    const { ok, dati } = await chiama({ azione: "territorio", tipo_catasto: tipoTerritorio });
    province = ok ? dati.voci : []; elenchiDisponibili = ok && dati.disponibile !== false && province.length > 0;
  }
  async function caricaComuni(sigla: string) {
    comuni = [];
    if (!sigla) return;
    const { ok, dati } = await chiama({ azione: "territorio", provincia: sigla, tipo_catasto: tipoTerritorio });
    comuni = ok ? dati.voci : [];
    // Elenco dei comuni non leggibile (Catasto che non risponde): campi liberi, il server ricontrolla comunque.
    if (!ok || dati.disponibile === false || !comuni.length) elenchiDisponibili = false;
  }

  function scegli(v: Voce, fuoco = true) {
    scelta = v; valori = {}; comuni = []; errore = "";
    for (const c of v.campi) if (c.scelte.length && c.obbligatorio) valori[c.chiave] = c.scelte[0].codice;
    if (v.campi.some((c) => c.tipo === "provincia")) caricaProvince();
    passo = 2;
    if (fuoco) queueMicrotask(() => document.getElementById("doc-passo")?.focus());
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

  function datiDocumentoCompleti() {
    if (!scelta) return false;
    for (const c of scelta.campi) {
      const v = (valori[c.chiave] || "").trim();
      if (c.obbligatorio && !v) { errore = `Manca: ${c.nome}.`; return false; }
      if (v && c.tipo === "integer" && !/^\d{1,9}$/.test(v)) { errore = `${c.nome}: scrivi solo il numero.`; return false; }
      if (v && c.tipo === "taxCode" && !codiceValido(v)) { errore = `${c.nome}: c'è un errore di battitura. Ricontrolla il codice sulla tessera sanitaria (16 caratteri) o la partita IVA (11 cifre).`; return false; }
    }
    errore = ""; return true;
  }
  function vaiA(n: number) {
    if (n === 3 && !datiDocumentoCompleti()) return;
    if (n === 3) traccia("dati-completi");
    passo = n; errore = "";
    queueMicrotask(() => document.getElementById("doc-passo")?.focus());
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
    if (!ok) { ordine = null; chiediEmail = true; errore = status === 404 ? "Ordine non trovato con questa email: controlla di aver scritto quella usata per l'ordine." : "Il servizio non risponde. Riprova tra poco."; return; }
    ordine = dati.ordine; chiediEmail = false; errore = "";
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
        {#each ["Documento", "Dati", "Firma e pagamento"] as nome, i}
          <li class="rounded-full px-4 py-1.5 {passo === i + 1 ? 'bg-[#5B3DF5] text-white' : 'bg-white text-[#3F3F5A]'}" aria-current={passo === i + 1 ? "step" : undefined}>{i + 1}. {nome}</li>
        {/each}
      </ol>

      {#if passo === 1}
        <h2 id="doc-passo" tabindex="-1" class="text-2xl font-extrabold text-[#14142B]">Quale documento ti serve?</h2>
        <ul class="mt-5 grid gap-4 sm:grid-cols-2">
          {#each voci as v (v.id)}
            <li class="flex flex-col rounded-2xl border-2 border-[#E4E4EE] bg-white p-5">
              <h3 class="text-lg font-extrabold text-[#14142B]">{v.nome}</h3>
              <p class="mt-2 flex-1 text-[#3F3F5A]">{v.descrizione}</p>
              <p class="mt-3 text-sm font-bold text-[#14142B]">Tempi di consegna: {v.tempi}</p>
              <div class="mt-4 flex items-center justify-between gap-3">
                <span class="text-xl font-extrabold text-[#14142B]">{euro(v.prezzo)}</span>
                <button type="button" class="rounded-full bg-[#5B3DF5] px-5 py-2.5 font-bold text-white" onclick={() => scegli(v)} aria-label={`Scegli: ${v.nome}`}>Scegli</button>
              </div>
            </li>
          {/each}
        </ul>
      {:else if passo === 2 && scelta}
        <h2 id="doc-passo" tabindex="-1" class="text-2xl font-extrabold text-[#14142B]">{scelta.nome}: i dati per la richiesta</h2>
        <p class="mt-2 text-[#3F3F5A]">{scelta.descrizione}</p>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          {#each scelta.campi as c (c.chiave)}
            {@const id = `doc-${c.chiave}`}
            <div class={c.tipo === "taxCode" ? "sm:col-span-2" : ""}>
              <label class={etichetta} for={id}>{c.nome}{c.obbligatorio ? "" : " (facoltativo)"}</label>
              {#if c.chiave === "tipo_catasto"}
                <select {id} class={input} value={valori.tipo_catasto} onchange={(e) => cambiaTipo(e.currentTarget.value)}>
                  {#each c.scelte as s}<option value={s.codice}>{s.nome}</option>{/each}
                </select>
              {:else if c.scelte.length}
                <select {id} class={input} bind:value={valori[c.chiave]}>
                  {#if !c.obbligatorio}<option value="">Nessuno</option>{/if}
                  {#each c.scelte as s}<option value={s.codice}>{s.nome}</option>{/each}
                </select>
              {:else if c.tipo === "provincia" && elenchiDisponibili}
                <select {id} class={input} value={valori.provincia || ""} onchange={(e) => cambiaProvincia(e.currentTarget.value)}>
                  <option value="">Scegli la provincia</option>
                  {#each province as p}<option value={p.codice}>{p.nome} ({p.codice})</option>{/each}
                </select>
              {:else if c.tipo === "comune" && elenchiDisponibili}
                <select {id} class={input} bind:value={valori.comune} disabled={!valori.provincia || !comuni.length}>
                  <option value="">{valori.provincia ? "Scegli il comune" : "Prima scegli la provincia"}</option>
                  {#each comuni as m}<option value={m.codice}>{m.nome}</option>{/each}
                </select>
              {:else if c.tipo === "sezione" && elenchiDisponibili}
                <select {id} class={input} bind:value={valori.sezione} disabled={!sezioniComune.length}>
                  <option value="">{sezioniComune.length ? "Nessuna" : "Il comune non ha sezioni"}</option>
                  {#each sezioniComune as s}<option value={s.codice}>{s.nome}</option>{/each}
                </select>
              {:else}
                <input {id} class={input} bind:value={valori[c.chiave]} autocomplete="off"
                  inputmode={c.tipo === "integer" ? "numeric" : undefined}
                  style={c.tipo === "taxCode" ? "text-transform:uppercase" : undefined}
                  maxlength={c.tipo === "taxCode" ? 16 : c.tipo === "provincia" ? 2 : 60}
                  aria-describedby={c.aiuto ? `${id}-aiuto` : undefined} />
              {/if}
              {#if c.aiuto}<p id={`${id}-aiuto`} class="mt-1 text-sm text-[#3F3F5A]">{c.aiuto}</p>{/if}
            </div>
          {/each}
        </div>
        {#if errore}<p class="mt-4 font-bold text-[#B81F56]" role="alert">{errore}</p>{/if}
        <div class="mt-6 flex flex-wrap gap-3">
          <button type="button" class={bottone} onclick={() => vaiA(3)}>Avanti</button>
          <button type="button" class={secondario} onclick={() => vaiA(1)}>Cambia documento</button>
        </div>
      {:else if passo === 3 && scelta}
        <form onsubmit={invia} novalidate>
          <h2 id="doc-passo" tabindex="-1" class="text-2xl font-extrabold text-[#14142B]">I tuoi dati, la firma e il pagamento</h2>
          <div class="mt-4 rounded-2xl bg-white p-4 text-[#14142B]">
            <p class="font-extrabold">{scelta.nome} · {euro(scelta.prezzo)} IVA compresa</p>
            <ul class="mt-2 text-sm text-[#3F3F5A]">
              {#each scelta.campi.filter((c) => valori[c.chiave]) as c}
                <li>{c.nome}: <b>{c.scelte.find((s) => s.codice === valori[c.chiave])?.nome ?? valori[c.chiave]}</b></li>
              {/each}
            </ul>
          </div>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label class={etichetta} for="doc-nome">Nome</label><input id="doc-nome" class={input} bind:value={cliente.nome} autocomplete="given-name" /></div>
            <div><label class={etichetta} for="doc-cognome">Cognome</label><input id="doc-cognome" class={input} bind:value={cliente.cognome} autocomplete="family-name" /></div>
            <div><label class={etichetta} for="doc-email">Email</label><input id="doc-email" type="email" class={input} bind:value={cliente.email} autocomplete="email" aria-describedby="doc-email-aiuto" />
              <p id="doc-email-aiuto" class="mt-1 text-sm text-[#3F3F5A]">Ti mandiamo qui il documento. Usa la stessa email anche per pagare.</p></div>
            <div><label class={etichetta} for="doc-telefono">Cellulare (facoltativo)</label><input id="doc-telefono" type="tel" class={input} bind:value={cliente.telefono} autocomplete="tel" /></div>
          </div>
          <fieldset class="mt-6 space-y-3 text-[#14142B]">
            <legend class="mb-2 text-lg font-extrabold">Dichiarazioni</legend>
            <label class="flex gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0" bind:checked={consensi.titolo} /><span>Chiedo il documento per un interesse lecito (per esempio i miei immobili, una successione, una compravendita, un contratto) e userò i dati solo per questo, nel rispetto della legge e della riservatezza delle persone indicate.</span></label>
            <label class="flex gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0" bind:checked={consensi.esecuzione} /><span>Chiedo che la richiesta parta subito dopo il pagamento e so che, una volta partita, perdo il diritto di recesso (Codice del consumo, art. 59, comma 1, lettere a e o).</span></label>
            <label class="flex gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0" bind:checked={consensi.condizioni} /><span>Ho letto e accetto le <a href="#condizioni" class="font-bold text-[#4B2FE0] underline">condizioni del servizio</a>.</span></label>
            <label class="flex gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0" bind:checked={consensi.privacy} /><span>Ho letto l'<a href="/privacy" class="font-bold text-[#4B2FE0] underline">informativa privacy</a>.</span></label>
          </fieldset>
          <div class="mt-6">
            <label class={etichetta} for="doc-firma">Firma: scrivi il tuo nome e cognome</label>
            <input id="doc-firma" class={input} bind:value={firma} autocomplete="off" aria-describedby="doc-firma-aiuto" />
            <p id="doc-firma-aiuto" class="mt-1 text-sm text-[#3F3F5A]">Scrivendo nome e cognome firmi le dichiarazioni qui sopra (firma elettronica semplice). Registriamo data e ora.</p>
          </div>
          {#if errore}<p class="mt-4 font-bold text-[#B81F56]" role="alert">{errore}</p>{/if}
          <div class="mt-6 flex flex-wrap gap-3">
            <button type="submit" class={bottone} disabled={invio}>{invio ? "Registro l'ordine…" : `Conferma e vai al pagamento (${euro(scelta.prezzo)})`}</button>
            <button type="button" class={secondario} onclick={() => vaiA(2)}>Indietro</button>
          </div>
        </form>
      {/if}
      {#if errore && passo === 1}<p class="mt-4 font-bold text-[#B81F56]" role="alert">{errore}</p>{/if}
    {/if}
  </div>
{:else}
  <div class="rounded-[28px] bg-[#F7F7FB] p-5 sm:p-8" aria-live="polite">
    {#if caricamento}
      <p class="text-[#3F3F5A]">Apro il tuo ordine…</p>
    {:else if chiediEmail}
      <form onsubmit={apriConEmail} novalidate>
        <label class={etichetta} for="doc-apri-email">Scrivi l'email con cui hai fatto l'ordine</label>
        <input id="doc-apri-email" type="email" class={input} bind:value={email} autocomplete="email" />
        {#if errore}<p class="mt-3 font-bold text-[#B81F56]" role="alert">{errore}</p>{/if}
        <button type="submit" class="mt-4 {bottone}">Apri l'ordine</button>
      </form>
    {:else if ordine}
      {@const s = STATI[ordine.stato] ?? STATI.in_lavorazione}
      {#if ordine.prova}<p class="mb-4 rounded-2xl bg-[#FFF4D6] p-3 text-sm text-[#14142B]"><b>Versione di prova:</b> documento finto, pagamento simulato.</p>{/if}
      <h2 class="text-2xl font-extrabold text-[#14142B]">{s.titolo}</h2>
      <p class="mt-2 text-lg text-[#3F3F5A]">{s.testo}</p>
      {#if ordine.tempi && ["attesa_pagamento", "pagato", "in_lavorazione"].includes(ordine.stato)}<p class="mt-2 font-bold text-[#14142B]">Tempi di consegna di questo documento: {ordine.tempi}.</p>{/if}
      <div class="mt-4 rounded-2xl bg-white p-4 text-[#14142B]">
        <p class="font-extrabold">{ordine.titolo} · {euro(ordine.prezzo)}</p>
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
      {:else if ordine.stato === "pronto"}
        {#if ordine.avviso}<p class="mt-4 rounded-2xl bg-white p-3 text-[#14142B]">{ordine.avviso}</p>{/if}
        <div class="mt-5 flex flex-wrap gap-3">
          {#each ordine.file as f}
            {#if f.scaricabile}<button type="button" class={bottone} onclick={() => scarica(f.n)} aria-label={`Scarica ${f.nome}`}>Scarica il PDF</button>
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
