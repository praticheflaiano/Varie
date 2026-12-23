<script lang="ts">
  /**
   * Calcolo della percentuale di invalidità a 3 passi (Malattie con la chat, Domande, Risultato) nello slot "tool"
   * di /calcolo-percentuale-invalidita, montato con client:load. Prototipo del 29/11/2026; dal 23/12/2026 si parte dalle malattie,
   * le domande vanno avanti da sole e quelle a cui ha già risposto la chat si saltano (si cambiano dal risultato).
   * Logica e testi solo da src/lib/invalidita-percorso.ts (percentuali di stima(), fatti di src/data/invalidita-stati.ts):
   * qui solo interfaccia. Il testo della chat si mostra come testo, mai come HTML. Niente salvataggi (né server né browser).
   * Progetto: docs/superpowers/specs/2026-11-29-calcolo-invalidita-percorso-design.md.
   */
  import { tick, onMount } from "svelte";
  import {
    aggiungi, togli, propostaDi, perProfilo, proposteDaChat, proposteDaArea, proposteDaRicerca, chiaviDaRicerca, domandeDi, domandePercorso, risposto, daChat as leggiChat, risultato, testoWhatsApp, testoWhatsAppSenzaVoce, messaggiPerChat,
    type Eta, type Profilo, type Chiave, type Proposta, type Domanda, type Gradino,
  } from "~/lib/invalidita-percorso";
  import { chiediVoci, CHAT_AVVISO, CHAT_MAX_CARATTERI, CHAT_MAX_MESSAGGI, type MessaggioChat } from "~/lib/invalidita-chat";
  import { AREE, senzaVoceTrovate, senzaVoceDiTesto, type SenzaVoce } from "~/lib/invalidita-guida";
  import { CONTACT } from "~/consts";

  interface Props {
    /** false = niente chat (interruttore CHAT_ATTIVA della pagina): il passo 2 parte da ricerca e parti del corpo. */
    chatAttiva?: boolean;
  }
  let { chatAttiva = true }: Props = $props();

  const PASSI = ["Malattie", "Domande", "Risultato"];
  /** Le malattie più comuni, da toccare al volo. */
  const COMUNI: [Chiave, string][] = [
    ["c:pressione", "Pressione alta"], ["c:diabete", "Diabete"], ["c:coronarie", "Infarto, coronarie"], ["c:tumore", "Tumore"],
    ["c:ernia-disco", "Ernia, mal di schiena"], ["c:artrosi", "Artrosi"], ["c:protesi-gamba", "Protesi anca o ginocchio"], ["c:depressione", "Depressione"],
    ["c:bpco", "BPCO, enfisema"], ["c:tiroide", "Tiroide"], ["udito", "Sento poco"], ["vista", "Vedo poco"],
  ];
  const ERRORE_CHAT = "Il servizio non risponde: usa la ricerca o le parti del corpo qui sotto.";
  const NESSUNA_PROPOSTA = "Non ho voci da proporti per questo messaggio: prova a dirlo con altre parole, oppure usa la ricerca o le parti del corpo qui sotto.";
  const CERCO = "Sto cercando nella tabella…";
  /** Testi del riquadro "senza voce" (30/11/2026): fonti DM 5/2/1992 (criterio analogico), legge 118/1971 art. 2, legge 289/1990 art. 1. */
  const SV_ADULTI = "La commissione la valuta \"per analogia\" con malattie simili e di gravità simile (DM 5/2/1992). Per questo il calcolo non può darti una stima. Porta la diagnosi e le visite specialistiche: possiamo guardarle insieme.";
  const SV_MINORI = "Per i minori non conta la percentuale: la commissione guarda se ci sono \"difficoltà persistenti a svolgere i compiti e le funzioni proprie dell'età\" (legge 118/1971, art. 2). Se le riconosce e il bambino o ragazzo frequenta la scuola o un centro di cura, può spettare l'indennità di frequenza (legge 289/1990, art. 1).";
  const PRENOTA = "/prenota?utm_source=calcolatore&utm_medium=sito&utm_campaign=invalidita";
  const COLORI = ["#5B3DF5", "#E07B00", "#1A7F45", "#B42318", "#0B6E99"];
  /** Stesso prezzo di "Certificato medico per invalidità e 104" in src/pages/prezzi.astro (lì non è esportato: se cambia, cambia anche qui). */
  const PREZZO_CERTIFICATO = "130 €";
  const AVVISO_MS = 2600;
  const PER_AREA = new Map(AREE.map((a) => [a.id, proposteDaArea(a.id)]));
  const RIGHE_AREE: (typeof AREE)[] = [];
  for (let i = 0; i < AREE.length; i += 2) RIGHE_AREE.push(AREE.slice(i, i + 2));

  /** fuori: la chat ha risposto "fuori tabella" (elenco vuoto = malattia non riconosciuta, riquadro generico). */
  interface Bolla { id: number; chi: "tu" | "ai"; testo: string; domanda?: string; proposte: Proposta[]; messe?: Proposta[]; nota?: string; fuori?: SenzaVoce[] }

  let passo = $state(1);
  let scelte = $state<Chiave[]>([]);
  /** Malattie aggiunte dal link diretto (?malattia=, ?voce=): al passo 1 se ne legge il nome. */
  let daLink = $state<Chiave[]>([]);
  let risposte = $state<Record<string, string>>({});
  /** Risposte scelte dalla chat (chiave → codice), per la nota "l'ha scelta la chat". */
  let daChat = $state<Record<string, string>>({});
  /** Domande riaperte con "Cambia" dal risultato e domande saltate con "Non lo so". */
  let riaperte = $state<Record<string, boolean>>({});
  let saltate = $state<Record<string, boolean>>({});
  /** Dopo "Cambia" la risposta riporta subito al risultato. */
  let ritorno = $state<string | null>(null);
  let q = $state(0);

  let bolle = $state<Bolla[]>([]);
  let storia: MessaggioChat[] = [];
  let inviati = $state(0);
  let testo = $state("");
  let attesa = $state(false);
  let nBolle = 0;
  /** Cresce a ogni "Ricomincia": una risposta della chat arrivata dopo non conta. */
  let giro = 0;

  // svelte-ignore state_referenced_locally
  let sfoglia = $state(!chatAttiva);
  let area = $state<string | null>(null);
  let cerca = $state("");
  let lista = $state(false);
  let toast = $state("");
  let nToast = $state(0);
  let lampo = $state(false);
  let annuncio = $state("");
  let aperta = $state<number | null>(null);
  let spunte = $state<Record<string, boolean>>({});
  let timer: ReturnType<typeof setTimeout> | undefined;
  let radice: HTMLDivElement;
  let contatore = $state<HTMLButtonElement | null>(null);

  const eta = $derived((risposte.eta as Eta | undefined) ?? null);
  const profilo: Profilo = $derived({ eta: eta ?? "adulto", roma: risposte.roma === "si" });
  const domande = $derived(domandePercorso(scelte, profilo, risposte).filter((d) => riaperte[d.id] || daChat[d.id] === undefined || risposte[d.id] !== daChat[d.id]));
  const qi = $derived(Math.min(q, Math.max(0, domande.length - 1)));
  const dom = $derived<Domanda | undefined>(domande[qi]);
  const sceltaOpz = $derived(dom?.opzioni.find((o) => o.id === risposte[dom.id]));
  const ris = $derived(passo === 3 ? risultato(scelte, profilo, risposte) : null);
  const adulto = $derived(profilo.eta === "adulto");
  const chatFinita = $derived(inviati >= CHAT_MAX_MESSAGGI);
  const parole = $derived(cerca.trim().length >= 2);
  const trovate = $derived(parole ? proposteDaRicerca(cerca) : []);
  const senzaVoce = $derived(parole ? senzaVoceTrovate(cerca) : []);
  const svt = $derived(parole ? senzaVoceDiTesto(cerca) : []);
  const ultima = $derived(domande.length === 0 || qi >= domande.length - 1);
  /** Testo scritto e non ancora inviato: il pulsante in basso prima lo manda alla chat. */
  const daInviare = $derived(chatAttiva && testo.trim().length > 0);
  const avantiOk = $derived(passo === 1 ? !attesa && (scelte.length > 0 || (daInviare && !chatFinita)) : passo === 2 ? !dom || risposto(dom, risposte) || !!saltate[dom.id] : false);
  const nomiDaLink = $derived(daLink.filter((k) => scelte.includes(k)).map((k) => propostaDi(k).nome));
  const waHref = $derived(ris ? `${CONTACT.whatsapp.link}?text=${encodeURIComponent(testoWhatsApp(scelte, profilo, ris))}` : CONTACT.whatsapp.link);

  // Risultato: barra, scala e conto
  const pct = (lo: number, hi: number) => (lo === hi ? `${lo}%` : `tra ${lo}% e ${hi}%`);
  const conPct = $derived(ris ? ris.righe.filter((r) => /%$/.test(r.valore)) : []);
  const senzaPct = $derived(ris ? ris.righe.filter((r) => !/%$/.test(r.valore)) : []);
  const elencoDm94 = $derived.by(() => {
    const n = ris ? ris.dm94.map((m) => m.nome) : [];
    return n.length > 1 ? `${n.slice(0, -1).join(", ")} e ${n[n.length - 1]}` : (n[0] ?? "");
  });
  const apertaN = $derived(aperta ?? ris?.sogliaPiuAlta?.n ?? ris?.scala[0]?.n ?? null);
  const banda = $derived.by(() => {
    if (!ris || ris.min === null || ris.max === null) return null;
    const largo = Math.max(1.5, ris.max - ris.min);
    return { da: Math.min(ris.min, 100 - largo), largo };
  });

  function aiuto(p: Proposta) {
    const n = domandeDi([p.chiave], profilo, {}).length;
    if (n > 0) return "Poi ti chiedo quanto è grave.";
    return p.chiave.startsWith("dm94:") ? "Senza domande: nella tabella del 1992 non ha una voce propria." : "Voce unica, senza domande.";
  }

  /** Gravità già letta dalla chat, a parole (per la scheda verde). */
  function letta(k: Chiave): string {
    if (daChat[k] === undefined || risposte[k] !== daChat[k]) return "";
    const d = domandeDi([k], profilo, risposte).find((x) => x.id === k);
    return d ? daChat[k].split(",").map((id) => d.opzioni.find((o) => o.id === id)?.testo ?? "").filter(Boolean).join(", ") : "";
  }

  const etichettaStato = (titolo: string) => (/cieco/i.test(titolo) ? "Cecità civile: uno stato a parte" : "Sordità civile");

  function statoTesto(g: Gradino) {
    if (g.stato === "raggiunta") return "Ci arrivi";
    if (g.stato === "forse") return "Ci arrivi solo con il valore più alto";
    if (g.stato === "superata") return "Superata: al tuo livello spetta di più";
    const punti = g.mancano === 1 ? "Ti manca 1 punto" : `Ti mancano ${g.mancano} punti`;
    return g.mancano <= 5 ? `${punti}: la commissione può aggiungerne fino a 5` : punti;
  }

  onMount(() => {
    const k = chiaviDaRicerca(location.search);
    if (!k.length) return;
    daLink = k;
    scelte = k.reduce(aggiungi, scelte);
  });

  /** Misura senza cookie: pagine virtuali in Vercel Web Analytics (come /_contatto/ di Analytics.astro), una volta per caricamento, nessun dato personale. */
  const misurati = new Set<string>();
  $effect(() => {
    const e = passo === 2 ? "domande" : passo === 3 ? "risultato" : "";
    if (!e || misurati.has(e)) return;
    misurati.add(e);
    try {
      (window as unknown as { va?: (...a: unknown[]) => void }).va?.("pageview", { route: `/_evento/calcolo-invalidita/${e}`, path: `/_evento/calcolo-invalidita/${e}` });
    } catch {}
  });

  // Avviso in basso ("Aggiunta"/"Tolta") e zona role="status"
  function avvisa(t: string) {
    clearTimeout(timer);
    toast = t;
    annuncio = t;
    nToast += 1;
    lampo = true;
    timer = setTimeout(() => {
      toast = "";
      lampo = false;
    }, AVVISO_MS);
  }
  function chiudiAvviso() {
    clearTimeout(timer);
    toast = "";
    lampo = false;
  }
  $effect(() => () => clearTimeout(timer));

  /**
   * Pulsante WhatsApp flottante del sito (WhatsAppFab.astro, si vede tra 768 e 1199 px): quando toccherebbe la barra in fondo
   * (o l'elenco aperto sopra la barra) sale sopra di lei, poi torna al suo posto. Solo su questa pagina, solo con uno spostamento in linea.
   */
  let sistemaFab = () => {};
  $effect(() => {
    const fab = document.querySelector<HTMLElement>(".whatsapp-fab");
    if (!fab || !radice) return;
    let su = 0;
    let raf = 0;
    const transizione = fab.style.transition;
    fab.style.transition = "box-shadow 200ms ease";
    const sposta = () => {
      raf = 0;
      const barra = radice.querySelector<HTMLElement>(".ip-barra");
      let nuovo = 0;
      if (barra && getComputedStyle(fab).display !== "none") {
        const b = barra.getBoundingClientRect();
        const lista = radice.querySelector<HTMLElement>(".ip-lista:not([hidden])");
        const alto = lista ? Math.min(b.top, lista.getBoundingClientRect().top) : b.top;
        const f = fab.getBoundingClientRect();
        const top0 = f.top + su;
        const fondo0 = f.bottom + su;
        const tocca = f.left < b.right + 8 && f.right > b.left - 8 && top0 < b.bottom + 8 && fondo0 > alto - 8;
        if (tocca) nuovo = Math.ceil(fondo0 - alto + 12);
      }
      if (nuovo !== su) {
        su = nuovo;
        fab.style.transform = su ? `translateY(${-su}px)` : "";
      }
    };
    const chiedi = () => {
      if (!raf) raf = requestAnimationFrame(sposta);
    };
    sistemaFab = chiedi;
    const ro = new ResizeObserver(chiedi);
    ro.observe(radice);
    addEventListener("scroll", chiedi, { passive: true });
    addEventListener("resize", chiedi);
    chiedi();
    return () => {
      removeEventListener("scroll", chiedi);
      removeEventListener("resize", chiedi);
      ro.disconnect();
      cancelAnimationFrame(raf);
      fab.style.transform = "";
      fab.style.transition = transizione;
      sistemaFab = () => {};
    };
  });
  /**
   * Banner dei cookie (Analytics.astro, fisso in basso, sopra tutto): finché è visibile alza barra e avvisi della sua altezza,
   * con la variabile --ip-cookie sull'elemento html (usata dalla barra e dallo scroll-padding qui sotto). Non tocca il banner.
   */
  $effect(() => {
    const box = document.getElementById("pf-cookie");
    if (!box) return;
    const html = document.documentElement;
    let raf = 0;
    const misura = () => {
      raf = 0;
      if (box.hidden) html.style.removeProperty("--ip-cookie");
      else html.style.setProperty("--ip-cookie", `${Math.ceil(box.getBoundingClientRect().height) + 20}px`);
      sistemaFab();
    };
    const chiedi = () => {
      if (!raf) raf = requestAnimationFrame(misura);
    };
    const ro = new ResizeObserver(chiedi);
    ro.observe(box);
    const mo = new MutationObserver(chiedi);
    mo.observe(box, { attributes: true, attributeFilter: ["hidden"] });
    addEventListener("resize", chiedi);
    chiedi();
    return () => {
      removeEventListener("resize", chiedi);
      ro.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
      html.style.removeProperty("--ip-cookie");
    };
  });
  $effect(() => {
    void [lista, passo, scelte.length];
    tick().then(() => sistemaFab());
  });

  // Passi
  async function mostraTitolo() {
    await tick();
    radice?.scrollIntoView({ block: "start", behavior: "instant" });
    radice?.querySelector<HTMLElement>("[data-titolo]")?.focus({ preventScroll: true });
  }
  function vaiAlPasso(n: number) {
    chiudiAvviso();
    annuncio = "";
    lista = false;
    passo = n;
    mostraTitolo();
  }
  function avanti() {
    if (!avantiOk) return;
    if (passo === 1 && daInviare && !chatFinita) {
      manda(testo);
      return;
    }
    clearTimeout(salto);
    if (passo === 2 && ritorno) {
      // "Cambia": prima le eventuali domande della stessa malattia, poi di nuovo il risultato
      const prossima = domande[qi + 1];
      if (!prossima || prossima.chiave !== dom?.chiave || risposto(prossima, risposte)) {
        ritorno = null;
        vaiAlPasso(3);
        return;
      }
    }
    if (passo === 2 && !ultima) {
      q = qi + 1;
      chiudiAvviso();
      mostraTitolo();
      return;
    }
    if (passo === 1) q = Math.max(0, domande.findIndex((d) => !risposto(d, risposte)));
    if (passo === 2) aperta = null;
    vaiAlPasso(passo + 1);
  }
  function indietro() {
    clearTimeout(salto);
    if (passo === 2 && ritorno) {
      ritorno = null;
      vaiAlPasso(3);
      return;
    }
    if (passo === 2 && qi > 0) {
      q = qi - 1;
      chiudiAvviso();
      mostraTitolo();
      return;
    }
    if (passo === 3) q = Math.max(0, domande.length - 1);
    if (passo > 1) vaiAlPasso(passo - 1);
  }
  /** Dal risultato: riapre la domanda di una malattia. */
  function cambia(id: string) {
    riaperte = { ...riaperte, [id]: true };
    ritorno = id;
    q = Math.max(0, domande.findIndex((d) => d.id === id));
    vaiAlPasso(2);
  }
  function salta() {
    if (!dom) return;
    saltate = { ...saltate, [dom.id]: true };
    const nuove = { ...risposte };
    delete nuove[dom.id];
    risposte = nuove;
    avanti();
  }
  function ricomincia() {
    giro += 1;
    scelte = [];
    daLink = [];
    risposte = {};
    daChat = {};
    riaperte = {};
    saltate = {};
    ritorno = null;
    q = 0;
    bolle = [];
    storia = [];
    inviati = 0;
    testo = "";
    attesa = false;
    sfoglia = !chatAttiva;
    area = null;
    cerca = "";
    aperta = null;
    spunte = {};
    vaiAlPasso(1);
  }

  // Malattie
  function alterna(p: Proposta) {
    if (scelte.includes(p.chiave)) {
      scelte = togli(scelte, p.chiave);
      avvisa(`Tolta: ${p.nome}`);
      return;
    }
    scelte = aggiungi(scelte, p.chiave);
    if (p.pre && risposte[p.chiave] === undefined) {
      risposte = { ...risposte, [p.chiave]: p.pre };
      daChat = { ...daChat, [p.chiave]: p.pre };
    }
    avvisa(`Aggiunta: ${p.nome}`);
  }
  async function togliDallaLista(k: Chiave, i: number) {
    scelte = togli(scelte, k);
    avvisa(`Tolta: ${propostaDi(k).nome}`);
    await tick();
    if (!scelte.length) {
      lista = false;
      await tick();
      radice?.querySelector<HTMLElement>("[data-titolo]")?.focus({ preventScroll: true });
      return;
    }
    const tasti = radice.querySelectorAll<HTMLButtonElement>("[data-togli]");
    (tasti[Math.min(i, tasti.length - 1)] ?? contatore)?.focus();
  }
  function tastiLista(e: KeyboardEvent) {
    if (e.key === "Escape" && lista) {
      lista = false;
      contatore?.focus();
    }
  }

  // Chat
  function vediBolla(id: number, fuoco: boolean) {
    const el = radice?.querySelector<HTMLElement>(`[data-bolla="${id}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 90 || r.top > window.innerHeight * 0.45) el.scrollIntoView({ block: "start" });
    if (fuoco) el.focus({ preventScroll: true });
  }
  async function manda(t: string) {
    const msg = t.trim().slice(0, CHAT_MAX_CARATTERI);
    if (!msg || attesa || chatFinita) return;
    const mio = giro;
    const id = ++nBolle;
    bolle = [...bolle, { id, chi: "tu", testo: msg, proposte: [] }];
    testo = "";
    attesa = true;
    annuncio = CERCO;
    const messaggi = messaggiPerChat(storia, msg);
    await tick();
    vediBolla(id, false);
    try {
      const r = await chiediVoci(messaggi);
      if (mio !== giro) return;
      let proposte: Proposta[];
      let messe: Proposta[] = [];
      if (r.malattie) {
        const l = leggiChat(r, msg);
        proposte = l.forse;
        messe = l.sicure;
        const nuove = Object.fromEntries(Object.entries(l.risposte).filter(([k]) => risposte[k] === undefined));
        scelte = l.sicure.map((x) => x.chiave).reduce(aggiungi, scelte);
        risposte = { ...risposte, ...nuove };
        daChat = { ...daChat, ...nuove };
      } else proposte = proposteDaChat(r, msg);
      const codici = r.malattie ? r.malattie.map((m) => m.id).join(", ") : r.voci.map((v) => v.codice).join(", ");
      storia = [...messaggi, { ruolo: "ai", testo: [r.risposta, codici, r.domanda ?? ""].filter(Boolean).join(" ").slice(0, CHAT_MAX_CARATTERI) }];
      inviati += 1;
      const conBox = r.malattie ? [...messe, ...proposte].filter((x) => x.chiave.startsWith("s:")).map((x) => x.chiave) : [];
      const fuori = r.malattie ? (r.fuori_tabella && !conBox.length ? senzaVoceDiTesto(msg) : undefined) : r.fuori_tabella ? senzaVoceDiTesto(msg) : undefined;
      bolle = [...bolle, { id: ++nBolle, chi: "ai", testo: r.risposta, domanda: r.domanda, proposte, messe, fuori, nota: proposte.length || messe.length || fuori ? undefined : NESSUNA_PROPOSTA }];
      const quante = proposte.length === 1 ? "una voce" : `${proposte.length} voci`;
      annuncio = [r.risposta, r.domanda ?? "", messe.length ? `Ho aggiunto ${messe.length === 1 ? "una malattia" : `${messe.length} malattie`}: controlla che siano giuste.` : proposte.length ? `Ti propongo ${quante}: tocca «Sì, ce l'ho» su quelle che hai.` : fuori ? "Questa malattia non ha una voce propria nella tabella: leggi il riquadro qui sotto." : NESSUNA_PROPOSTA].filter(Boolean).join(" ");
    } catch {
      if (mio !== giro) return;
      bolle = [...bolle, { id: ++nBolle, chi: "ai", testo: ERRORE_CHAT, proposte: [] }];
      annuncio = ERRORE_CHAT;
      sfoglia = true;
      if (!testo) testo = msg;
    } finally {
      if (mio === giro) attesa = false;
    }
    await tick();
    vediBolla(id, false);
  }
  function tastiChat(e: KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      manda(testo);
    }
  }

  // Domande
  /** Tocco recente su una risposta: solo allora si va avanti da soli (con la tastiera le frecce cambiano risposta e non devono saltare). */
  let tocco = 0;
  let salto: ReturnType<typeof setTimeout> | undefined;
  function rispondi(chiave: string, valore: string) {
    const nuove = { ...risposte, [chiave]: valore };
    if (valore === "") delete nuove[chiave];
    risposte = nuove;
  }
  function scegli(d: Domanda, id: string, nota?: string) {
    rispondi(d.id, id);
    clearTimeout(salto);
    if (!nota && Date.now() - tocco < 800) salto = setTimeout(avanti, 260);
  }
  function spuntaOpz(d: Domanda, id: string) {
    const ora = (risposte[d.id] ?? "").split(",").filter(Boolean);
    rispondi(d.id, (ora.includes(id) ? ora.filter((x) => x !== id) : [...ora, id]).join(","));
  }
  $effect(() => () => clearTimeout(salto));
</script>

{#snippet spunta()}
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
{/snippet}

{#snippet scheda(prop: Proposta, chiave: string)}
  {@const p = perProfilo(prop, profilo)}
  {@const dentro = scelte.includes(p.chiave)}
  <div class="ip-carta" class:ip-dentro={dentro}>
    <div class="ip-carta-su">
      <div class="ip-carta-testo">
        <strong id={chiave} class="ip-carta-nome">{p.nome}</strong>
        {#if p.nota}<span class="ip-piccolo">{p.nota}</span>{/if}
        {#if dentro && letta(p.chiave)}<span class="ip-piccolo">Gravità letta da quello che hai scritto: <strong>{letta(p.chiave)}</strong>. La puoi cambiare alla fine.</span>
        {:else}<span class="ip-piccolo">{aiuto(p)}</span>{/if}
      </div>
      {#if p.fascia}<span class="ip-chip">{p.fascia}</span>{/if}
    </div>
    <button type="button" class="ip-si" aria-pressed={dentro} aria-describedby={chiave} onclick={() => alterna(prop)}>
      {#if dentro}{@render spunta()}Aggiunta (tocca per togliere){:else}Sì, ce l'ho{/if}
    </button>
  </div>
{/snippet}

{#snippet domanda(d: Domanda)}
  <fieldset class="ip-box">
    <legend class="ip-legend ip-domanda"><span class="ip-malattia">{d.malattia}</span>{d.testo}</legend>
    {#if d.avviso}<p class="ip-avviso">{d.avviso}</p>{/if}
    {#if d.tipo === "visus"}
      <div class="ip-occhi">
        {#each [["vista-dx", "Occhio destro"], ["vista-sx", "Occhio sinistro"]] as [k, nome]}
          <label class="ip-occhio" for="ip-{k}">{nome}
            <select id="ip-{k}" value={risposte[k] ?? ""} onchange={(e) => rispondi(k, e.currentTarget.value)}>
              <option value="">Scegli i decimi</option>
              {#each d.opzioni as o}<option value={o.id}>{o.testo}</option>{/each}
            </select>
          </label>
        {/each}
      </div>
      <p class="ip-piccolo">Si usano i decimi con la correzione migliore (occhiali o lenti), come nella tabella dei deficit visivi binoculari del 1992.</p>
    {:else if d.tipo === "udito"}
      {#each [["dx", "Orecchio destro"], ["sx", "Orecchio sinistro"]] as [lato, nome]}
        <div class="ip-orecchio" role="group" aria-label={nome}>
          <strong>{nome}</strong>
          <div class="ip-hz">
            {#each ["500", "1000", "2000"] as hz}
              <label for="ip-udito-{lato}-{hz}">{hz} Hz
                <input id="ip-udito-{lato}-{hz}" type="text" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="dB" value={risposte[`udito-${lato}-${hz}`] ?? ""} oninput={(e) => rispondi(`udito-${lato}-${hz}`, e.currentTarget.value.replace(/\D/g, ""))} />
              </label>
            {/each}
          </div>
        </div>
      {/each}
      <p class="ip-piccolo">Nell'audiogramma guarda la linea di ogni orecchio sotto 500, 1000 e 2000: il numero a sinistra sono i dB.</p>
    {:else if d.tipo === "multi"}
      <div class="ip-opzioni">
        {#each d.opzioni as o (o.id)}
          {@const si = (risposte[d.id] ?? "").split(",").includes(o.id)}
          <label class="ip-opz" class:ip-scelta={si}>
            <input type="checkbox" checked={si} onchange={() => spuntaOpz(d, o.id)} />
            <span class="ip-opz-testo"><span>{o.testo}</span>{#if o.fascia}<span class="ip-opz-fascia">{o.fascia}</span>{/if}</span>
          </label>
        {/each}
      </div>
    {:else}
      <div class="ip-opzioni">
        {#each d.opzioni as o (o.id)}
          <label class="ip-opz" class:ip-scelta={risposte[d.id] === o.id} onpointerup={() => (tocco = Date.now())}>
            <input type="radio" name="ip-{d.id}" value={o.id} checked={risposte[d.id] === o.id} onchange={() => scegli(d, o.id, o.nota)} />
            <span class="ip-opz-testo"><span>{o.testo}</span>{#if o.fascia}<span class="ip-opz-fascia">{o.fascia}</span>{/if}</span>
          </label>
        {/each}
      </div>
      {#if sceltaOpz?.nota}<p class="ip-nota">{sceltaOpz.nota}</p>{/if}
    {/if}
    {#if !["eta", "roma", "autonomia"].includes(d.id)}
      <button type="button" class="ip-nonso" onclick={salta}>Non lo so, salta</button>
    {/if}
    <div class="ip-spiega">
      {#if d.semplice}
        <details><summary>Cosa vuol dire, in parole semplici</summary><p>{d.semplice}</p></details>
      {/if}
      {#if d.commissione}
        <details><summary>Cosa guarda la commissione</summary><p>{d.commissione}</p></details>
      {/if}
      {#if d.inps}
        <details><summary>Cosa dicono le linee guida INPS</summary><p>{d.inps}</p></details>
      {/if}
    </div>
  </fieldset>
{/snippet}

{#snippet senzaVoceBox(sv: SenzaVoce | null, id: string)}
  {@const chiave = sv ? `s:${sv.id}` : ""}
  {@const dentro = sv ? scelte.includes(chiave) : false}
  <div class="ip-senza" role="group" aria-labelledby={id}>
    <strong id={id} class="ip-senza-titolo">{sv ? `${sv.titolo} una voce propria nella tabella` : "Questa malattia non ha una voce propria nella tabella"}</strong>
    {#if eta !== "minore"}<p>{eta === null ? "Se la persona ha 18 anni o più: " : ""}{SV_ADULTI}</p>{/if}
    {#if eta !== "adulto" && eta !== "oltre67"}<p>{eta === null ? "Se è minorenne: " : ""}{SV_MINORI}</p>{/if}
    {#if sv}
      <button type="button" class="ip-si" aria-pressed={dentro} aria-describedby={id} onclick={() => alterna(propostaDi(chiave))}>
        {#if dentro}{@render spunta()}Aggiunta (tocca per togliere){:else}Aggiungila alle tue malattie{/if}
      </button>
    {/if}
    <div class="ip-contatto-bt">
      {#if risposte.roma !== "no"}<a class="ip-prenota" href={PRENOTA}>Prenota</a>{/if}
      <a class="ip-wa" href={`${CONTACT.whatsapp.link}?text=${encodeURIComponent(testoWhatsAppSenzaVoce(sv ? sv.nome : null, profilo))}`} target="_blank" rel="noopener" aria-label={sv ? `Scrivici su WhatsApp: ${sv.nome}` : "Scrivici su WhatsApp"}>Scrivici su WhatsApp</a>
    </div>
  </div>
{/snippet}

{#snippet riga(prop: Proposta, chiave: string)}
  {@const p = perProfilo(prop, profilo)}
  {@const dentro = scelte.includes(p.chiave)}
  <li class="ip-riga" class:ip-dentro={dentro}>
    <span class="ip-riga-testo">
      <strong id={chiave}>{p.nome}</strong>
      <span class="ip-piccolo">{dentro && letta(p.chiave) ? `Ho letto: ${letta(p.chiave)}` : [p.fascia, p.nota].filter(Boolean).join(" · ")}</span>
    </span>
    <button type="button" class="ip-agg" aria-pressed={dentro} aria-describedby={chiave} onclick={() => alterna(prop)}>
      {#if dentro}{@render spunta()}Aggiunta{:else}Aggiungi{/if}
    </button>
  </li>
{/snippet}

<div class="ip" bind:this={radice}>
  <div class="ip-sr" role="status">{annuncio}</div>

  <div class="ip-testa">
    <div class="ip-testa-riga">
      {#if passo > 1}
        <button type="button" class="ip-indietro" onclick={indietro}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Indietro
        </button>
      {/if}
      <span class="ip-testa-nome" class:ip-centro={passo > 1}>Calcolo invalidità</span>
      <span class="ip-testa-passo">Passo {passo} di 3</span>
    </div>
    <ol class="ip-passi" aria-label="Passi del percorso">
      {#each PASSI as nome, i}
        <li class:ip-fatto={i + 1 <= passo} class:ip-ora={i + 1 === passo} aria-current={i + 1 === passo ? "step" : undefined}>
          <span class="ip-passi-barra"></span><span class="ip-passi-nome">{nome}</span>
        </li>
      {/each}
    </ol>
  </div>

  <div class="ip-corpo">
    {#if passo === 1}
      <div class="ip-intro">
        {#if chatAttiva}
          <h2 class="ip-h2" tabindex="-1" data-titolo>Che malattie hai?</h2>
          <p>Scrivile tutte insieme, come le diresti al medico, oppure tocca quelle qui sotto. Circa 2 minuti, senza registrarti.</p>
        {:else}
          <h2 class="ip-h2" tabindex="-1" data-titolo>Scegli le malattie</h2>
          <p>Tocca quelle qui sotto, cerca per nome o scegli la parte del corpo.</p>
        {/if}
        {#if nomiDaLink.length}<p class="ip-piccolo">Hai già aggiunto: {nomiDaLink.join(", ")}</p>{/if}
      </div>

      {#if chatAttiva}
      {#if bolle.length}
      <div class="ip-chat">
        {#each bolle as b (b.id)}
          <div class="ip-msg" class:ip-tu={b.chi === "tu"}>
            {#if b.testo}
              <div class="ip-bolla" data-bolla={b.id} tabindex={b.chi === "tu" ? -1 : undefined}>
                <span class="ip-sr">{b.chi === "tu" ? "Tu:" : "Risposta:"}</span>
                {b.testo}
                {#if b.domanda}<strong class="ip-bolla-domanda">{b.domanda}</strong>{/if}
              </div>
            {/if}
            {#if b.nota}<p class="ip-bolla ip-bolla-nota">{b.nota}</p>{/if}
            {#if b.messe?.length}
              <ul class="ip-righe ip-messe" aria-label="Malattie aggiunte">
                {#each b.messe as p, i (p.chiave)}{@render riga(p, `ip-m-${b.id}-${i}`)}{/each}
              </ul>
              <p class="ip-piccolo">Sono giuste? Tocca «Aggiunta» per togliere quelle sbagliate, poi vai Avanti.</p>
            {/if}
            {#each b.proposte as p, i (p.chiave)}
              {@render scheda(p, `ip-p-${b.id}-${i}`)}
            {/each}
            {#if b.fuori}
              {#if b.fuori.length}
                {#each b.fuori as x (x.id)}{@render senzaVoceBox(x, `ip-sv-${b.id}-${x.id}`)}{/each}
              {:else}
                {@render senzaVoceBox(null, `ip-sv-${b.id}`)}
              {/if}
            {/if}
          </div>
        {/each}
        {#if attesa}
          <div class="ip-msg"><div class="ip-bolla ip-attesa">{CERCO}</div></div>
        {/if}
      </div>
      {/if}

      <div class="ip-scrivi">
        <label for="ip-chat-testo" class="ip-forte">{bolle.length ? "Ne hai altre? Scrivile qui" : "Scrivi qui le malattie"}</label>
        <textarea
          id="ip-chat-testo"
          rows="3"
          maxlength={CHAT_MAX_CARATTERI}
          placeholder="Per esempio: diabete con l'insulina, protesi a un ginocchio, soffro di depressione da 5 anni"
          aria-describedby="ip-chat-avviso"
          disabled={chatFinita}
          bind:value={testo}
          onkeydown={tastiChat}
        ></textarea>
        <div class="ip-scrivi-giu">
          <span class="ip-piccolo">{testo.length} / {CHAT_MAX_CARATTERI}</span>
          <button type="button" class="ip-invia" aria-disabled={!testo.trim() || attesa || chatFinita} onclick={() => manda(testo)}>
            Invia<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>
      {#if chatFinita}
        <p class="ip-avviso">Hai scritto {CHAT_MAX_MESSAGGI} messaggi, il massimo per questa chat. Per aggiungere altre malattie usa la ricerca o le parti del corpo qui sotto.</p>
      {/if}

      {/if}
      <p class="ip-forte">Oppure tocca le più comuni</p>
      <div class="ip-comuni" role="group" aria-label="Le malattie più comuni">
        {#each COMUNI as [k, t] (k)}
          {@const dentro = scelte.includes(k)}
          <button type="button" class="ip-comune" aria-pressed={dentro} onclick={() => alterna(propostaDi(k))}>{#if dentro}{@render spunta()}{/if}{t}</button>
        {/each}
      </div>
      {#if chatAttiva}
      <p id="ip-chat-avviso" class="ip-piccolo">{CHAT_AVVISO}</p>
      <button type="button" class="ip-sfoglia" aria-expanded={sfoglia} aria-controls="ip-sfoglia" onclick={() => (sfoglia = !sfoglia)}>
        Non la trovi? Cerca tra tutte le malattie
        <svg class:ip-giu={sfoglia} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {/if}
      <div id="ip-sfoglia" class="ip-sfoglia-dentro" hidden={!sfoglia}>
        <div class="ip-cerca">
          <label for="ip-cerca" class="ip-forte">Cerca per nome</label>
          <input id="ip-cerca" type="search" autocomplete="off" placeholder="es. infarto, ictus, protesi d'anca, depressione" bind:value={cerca} />
          <p class="ip-piccolo" aria-live="polite">{#if parole}{trovate.length ? (trovate.length === 1 ? "1 voce trovata" : `${trovate.length} voci trovate`) : senzaVoce.length || svt.length ? "" : "Nessuna voce trovata: prova con un'altra parola o scegli la parte del corpo."}{/if}</p>
          {#if parole}
            {#each senzaVoce as x}
              <p class="ip-avviso">«{x.testo}» non ha una voce propria nella tabella del 1992: la commissione la valuta per analogia con le voci più simili.{x.area.avviso ? ` ${x.area.avviso}` : ""}</p>
            {/each}
            {#each svt as x (x.id)}{@render senzaVoceBox(x, `ip-sv-c-${x.id}`)}{/each}
            {#if trovate.length}
              <ul class="ip-righe" aria-label="Voci trovate">
                {#each trovate as p, i (p.chiave)}{@render riga(p, `ip-c-${i}`)}{/each}
              </ul>
            {/if}
          {/if}
        </div>

        <h3 class="ip-h3">Parti del corpo</h3>
        <div class="ip-aree">
          {#each RIGHE_AREE as coppia}
            <div class="ip-aree-riga">
              {#each coppia as a (a.id)}
                {@const n = PER_AREA.get(a.id)?.length ?? 0}
                <button type="button" class="ip-area" class:ip-scelta={area === a.id} aria-expanded={area === a.id} aria-controls={area === a.id ? `ip-area-${a.id}` : undefined} onclick={() => (area = area === a.id ? null : a.id)}>
                  {a.nome}<span class="ip-piccolo">{n === 1 ? "1 voce" : `${n} voci`}</span>
                </button>
              {/each}
            </div>
            {#each coppia as a (a.id)}
              {#if area === a.id}
                <div id="ip-area-{a.id}" class="ip-area-dentro">
                  {#if a.avviso}<p class="ip-avviso">{a.avviso}</p>{/if}
                  <ul class="ip-righe" aria-label={a.nome}>
                    {#each PER_AREA.get(a.id) ?? [] as p, i (p.chiave)}{@render riga(p, `ip-a-${a.id}-${i}`)}{/each}
                  </ul>
                  {#if a.senzaVoce?.length}
                    <p class="ip-piccolo">Non hanno una voce propria nella tabella del 1992: {a.senzaVoce.join(", ")}. La commissione le valuta per analogia con le voci più simili.</p>
                  {/if}
                </div>
              {/if}
            {/each}
          {/each}
        </div>
      </div>
    {:else if passo === 2}
      <div class="ip-intro">
        <h2 class="ip-h2" tabindex="-1" data-titolo>{dom?.chiave === "profilo" ? "Per chi è?" : dom?.chiave === "autonomia" ? "Ultima domanda" : "Quanto è grave?"}{#if domande.length}<span class="ip-sr"> Domanda {qi + 1} di {domande.length}</span>{/if}</h2>
        <p>{dom ? dom.tipo === "scelta" ? "Tocca la risposta più vicina: si passa da soli alla domanda dopo." : "Rispondi e tocca Avanti." : "Nessuna domanda in più."}</p>
      </div>
      {#if dom}
        {#key dom.id}
          {@render domanda(dom)}
        {/key}
      {:else}
        <div class="ip-box"><p>Per le malattie che hai scelto non servono altre domande. Vai al risultato.</p></div>
      {/if}
    {:else if ris}
      <div class="ip-stima">
        <p class="ip-stima-etichetta">{adulto ? "La tua stima" : profilo.eta === "minore" ? "Meno di 18 anni" : "Più di 67 anni"}</p>
        <h2 class="ip-stima-titolo" class:ip-eta-titolo={!adulto} tabindex="-1" data-titolo>
          {#if !adulto}{profilo.eta === "minore" ? "Si guarda l'età, non una percentuale" : "Si guarda l'autonomia, non una percentuale"}
          {:else if ris.min === null || ris.max === null}Nessuna stima
          {:else if ris.min === ris.max}{ris.min}%
          {:else}Tra {ris.min}% e {ris.max}%{/if}
        </h2>
        {#if adulto && banda && ris.min !== null && ris.max !== null}
          <div class="ip-misura">
            <div class="ip-misura-barra" role="img" aria-label="Stima {pct(ris.min, ris.max)} su una scala da 0 a 100. Le linee sono le soglie: {ris.scala.map((g) => `${g.n}%`).join(', ')}.">
              <div class="ip-misura-banda" style="left:{banda.da}%;width:{banda.largo}%"></div>
              {#each ris.scala as g (g.n)}<span class="ip-tacca" style="left:calc({g.n}% - 1px)"></span>{/each}
            </div>
            <div class="ip-misura-scala" aria-hidden="true"><span>0%</span><span>le linee sono le soglie</span><span>100%</span></div>
          </div>
          <p class="ip-stima-soglia">
            {#if ris.sogliaPiuAlta}Soglia più alta: {ris.sogliaPiuAlta.n}% · {ris.sogliaPiuAlta.titoli[0]}
            {:else if ris.max >= 34}Nessuna soglia sicura: il 34% solo con il valore più alto
            {:else}Sotto il 34% non si è invalidi civili per la legge{/if}
          </p>
        {/if}
        <p class="ip-stima-sotto">
          {#if adulto}
            {#if ris.min === null}Per le malattie che hai scelto questa stima non trova una percentuale: le trovi spiegate qui sotto.{:else if ris.dm94.length}Stima con la tabella del 1992 e, per {elencoDm94}, con i criteri del DM 94/2025. La percentuale la decide la commissione dopo la visita: può aggiungere o togliere fino a 5 punti.{:else}Stima con la tabella del DM Sanità 5/2/1992{ris.righe.some((x) => /linee guida INPS/.test(x.spiega)) ? " e, per le malattie che non ha, con le linee guida INPS" : ""}. La percentuale la decide la commissione dopo la visita: può aggiungere o togliere fino a 5 punti.{/if}
          {:else}
            Per {profilo.eta === "minore" ? "i minori" : "chi ha più di 67 anni"} la commissione non guarda la capacità di lavoro, ma le difficoltà persistenti a fare le cose della propria età.
            {#if ris.min !== null && ris.max !== null}Con la tabella del 1992 le malattie peserebbero {pct(ris.min, ris.max)}: serve solo a capire quanto contano.{/if}
          {/if}
        </p>
      </div>

      {#if ris.autonomia}
        <div class="ip-stato">
          <p class="ip-stato-etichetta">Accompagnamento</p>
          <strong class="ip-stato-titolo">{ris.autonomia.titolo}</strong>
          <p>{ris.autonomia.testo}</p>
        </div>
      {/if}

      <div class="ip-contatto">
        {#if profilo.roma}
          <p>Il certificato medico introduttivo lo prepara e lo invia all'INPS il nostro medico in sede: <strong>{PREZZO_CERTIFICATO}</strong>.</p>
          <div class="ip-contatto-bt">
            <a class="ip-prenota" href={PRENOTA}>Prenota</a>
            <a class="ip-wa" href={waHref} target="_blank" rel="noopener">Scrivici su WhatsApp</a>
          </div>
        {:else}
          <p>Ti seguiamo anche a distanza, da tutta Italia: prepariamo con te documenti e domanda.</p>
          <div class="ip-contatto-bt">
            <a class="ip-wa" href={waHref} target="_blank" rel="noopener">Scrivici su WhatsApp</a>
          </div>
        {/if}
      </div>

      {#if adulto && ris.min !== null}
        <div class="ip-box">
          <h3 id="ip-scala-titolo" class="ip-h3">Cosa ti spetta</h3>
          {#if ris.cecita}<p class="ip-avviso">Per la cecità valgono le prestazioni della scheda qui sotto, non quelle dell'invalidità civile. La scala riguarda solo le altre malattie.</p>{/if}
          <p class="ip-piccolo">Tocca una soglia per leggere cosa dà. Importi e limiti di reddito del 2026.</p>
          <ol class="ip-scala">
            {#each ris.scala as g (g.n)}
              {@const su = apertaN === g.n}
              <li class="ip-gradino ip-{g.stato}">
                <button type="button" class="ip-gradino-tasto" aria-expanded={su} aria-controls="ip-g-{g.n}" onclick={() => (aperta = su ? -1 : g.n)}>
                  <span class="ip-gradino-n">{g.n}%</span>
                  <span class="ip-gradino-testo">
                    <strong>{g.titoli.join(" · ")}</strong>
                    <span class="ip-gradino-stato">{statoTesto(g)}</span>
                  </span>
                  <span class="ip-segno" aria-hidden="true">{su ? "−" : "+"}</span>
                </button>
                <div id="ip-g-{g.n}" class="ip-gradino-dentro" hidden={!su}>
                  {#each g.testi as t, i}<p>{#if g.titoli.length > 1}<strong>{g.titoli[i]}.</strong> {/if}{t}</p>{/each}
                </div>
              </li>
            {/each}
          </ol>
        </div>
      {/if}

      {#if !adulto}
        <div class="ip-box">
          <h3 id="ip-eta-titolo" class="ip-h3">Cosa può spettare</h3>
          {#each ris.etaSchede as s}
            <div class="ip-eta-scheda"><strong>{s.titolo}</strong><p>{s.testo}</p></div>
          {/each}
        </div>
      {/if}

      {#each ris.stati as s}
        <div class="ip-stato">
          <p class="ip-stato-etichetta">{etichettaStato(s.titolo)}</p>
          <strong class="ip-stato-titolo">{s.titolo}</strong>
          <p>{s.testo}</p>
        </div>
      {/each}
      {#each ris.dm94 as m}
        <div class="ip-stato">
          <p class="ip-stato-etichetta">Roma, riforma della disabilità</p>
          <strong class="ip-stato-titolo">{m.nome} con il DM 94/2025</strong>
          <p>Per gli adulti a Roma la percentuale di questa malattia segue i criteri del DM 94/2025, non la tabella del 1992: nel conto c'è la sua fascia, {pct(m.lo, m.hi)}.</p>
        </div>
      {/each}

      {#if ris.righe.length && profilo.eta !== "minore"}
        <div class="ip-box">
          <h3 id="ip-conto-titolo" class="ip-h3">{adulto ? "Come abbiamo fatto il conto" : "Quanto pesano le malattie con la tabella"}</h3>
          {#if conPct.length}
            <p class="ip-piccolo">Le percentuali non si sommano: la malattia più pesante conta per intero, ogni altra si calcola solo su quello che resta. Qui con i valori più bassi di ogni fascia.</p>
            <div class="ip-conto-barra" role="img" aria-label="Il conto: {conPct.map((r) => `${r.nome} ${r.valore}`).join(', ')}. Totale {ris.min}%.">
              {#each conPct as r, i}
                {#if r.largo > 0}<span class="ip-conto-pezzo" style="left:{r.da}%;width:{r.largo}%;background:{COLORI[i % COLORI.length]}"></span>{/if}
              {/each}
            </div>
            {#if ris.concorso.length}<p class="ip-avviso">Più malattie della stessa parte del corpo: la commissione le valuta insieme. Qui usiamo la formula delle linee guida INPS (p. 7): metà strada tra la somma e il calcolo sul resto.</p>{/if}
            <ul class="ip-legenda">
              {#each conPct as r, i}
                <li>
                  <span class="ip-legenda-colore" style="background:{COLORI[i % COLORI.length]}"></span>
                  <span class="ip-legenda-testo">
                    <span class="ip-forte">{r.nome} <span class="ip-viola">{r.valore}</span></span>
                    <span class="ip-piccolo">{r.spiega} {r.largo > 0 ? `Aggiunge ${r.largo} ${r.largo === 1 ? "punto" : "punti"}.` : "Non aggiunge punti."}</span>
                    {#if r.inps}<span class="ip-piccolo">{r.inps}</span>{/if}
                    {#if r.domanda}<button type="button" class="ip-cambia" aria-label="Cambia la risposta: {r.nome}" onclick={() => cambia(r.domanda!)}>Cambia risposta</button>{/if}
                  </span>
                </li>
              {/each}
            </ul>
          {/if}
          {#if senzaPct.length}
            <p class="ip-forte">Senza percentuale nel conto</p>
            <ul class="ip-legenda">
              {#each senzaPct as r}
                <li>
                  <span class="ip-legenda-colore ip-grigio"></span>
                  <span class="ip-legenda-testo"><span class="ip-forte">{r.nome}</span><span class="ip-piccolo">{r.spiega}</span>{#if r.domanda}<button type="button" class="ip-cambia" aria-label="Rispondi: {r.nome}" onclick={() => cambia(r.domanda!)}>Rispondi alla domanda</button>{/if}</span>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      {/if}

      <details class="ip-info">
        <summary>Cosa portare alla visita</summary>
        <div class="ip-info-dentro">
          <p>Spunta quello che hai già.</p>
          {#each ris.portare as t}
            <label class="ip-spunta"><input type="checkbox" checked={!!spunte[t]} onchange={() => (spunte = { ...spunte, [t]: !spunte[t] })} /><span>{t}</span></label>
          {/each}
        </div>
      </details>
      {#each ris.info as k}
        <details class="ip-info">
          <summary>{k.titolo}</summary>
          <div class="ip-info-dentro">
            <p class="ip-forte">{k.testo}</p>
            {#each k.paragrafi as t}<p>{t}</p>{/each}
          </div>
        </details>
      {/each}

      <button type="button" class="ip-ricomincia" onclick={ricomincia}>Ricomincia da capo</button>
    {/if}
  </div>

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="ip-barra" class:ip-lampo={lampo} onkeydown={tastiLista}>
    {#if toast}
      {#key nToast}
        <div class="ip-toast" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D4FF4F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10" /></svg>{toast}
        </div>
      {/key}
    {/if}
    {#if passo === 1}
      <div id="ip-lista" class="ip-lista" hidden={!(lista && scelte.length)}>
        <strong>Le malattie che hai scelto</strong>
        <ul>
          {#each scelte as k, i (k)}
            {@const nome = propostaDi(k).nome}
            <li><span>{nome}</span><button type="button" class="ip-togli" data-togli aria-label="Togli {nome}" onclick={() => togliDallaLista(k, i)}>Togli</button></li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if passo === 3}
      <div class="ip-barra-due">
        <a class="ip-wa" href={waHref} target="_blank" rel="noopener">Riepilogo su WhatsApp</a>
        <a class="ip-prenota" href={PRENOTA}>Prenota una consulenza</a>
      </div>
    {:else}
      <div class="ip-barra-riga">
        {#if passo === 1}
          {#if scelte.length}
            <button type="button" class="ip-conta" bind:this={contatore} aria-expanded={lista} aria-controls="ip-lista" onclick={() => (lista = !lista)}>
              <span class="ip-conta-n">{scelte.length}</span>{scelte.length === 1 ? "malattia scelta" : "malattie scelte"}
              <svg class:ip-giu={!lista} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
          {:else}
            <span class="ip-conta ip-conta-vuoto">Nessuna malattia scelta</span>
          {/if}
        {:else if passo === 2 && domande.length}
          <span class="ip-progresso">Domanda {qi + 1} di {domande.length}</span>
        {/if}
        <button type="button" class="ip-avanti" disabled={!avantiOk} onclick={avanti}>
          {passo === 2 && (ultima || ritorno) ? "Vedi il risultato" : passo === 1 && daInviare && !chatFinita ? "Trova le malattie" : "Avanti"}
        </button>
      </div>
    {/if}
  </div>
</div>

<style>
  .ip {
    max-width: 720px;
    margin: 0 auto;
    background: #f7f7fb;
    border: 2px solid #14142b;
    border-radius: 24px;
    box-shadow: 0 6px 0 #14142b;
    color: #14142b;
    font-size: 16px;
    line-height: 1.45;
    position: relative;
    /* clip e non hidden: hidden farebbe del componente un contenitore di scorrimento e la barra in fondo non resterebbe ferma */
    overflow: clip;
  }
  .ip p { margin: 0; }
  .ip-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
  .ip-piccolo { font-size: 14px; line-height: 1.45; color: #5a5a72; }
  .ip-forte { font-weight: 700; }
  .ip-viola { color: #3a20c0; }

  /* Intestazione */
  .ip-testa { background: #fff; border-bottom: 1px solid #e4e4ee; border-radius: 22px 22px 0 0; padding: 10px 16px 12px; display: flex; flex-direction: column; gap: 10px; }
  .ip-testa-riga { display: flex; align-items: center; gap: 8px; min-height: 44px; }
  .ip-indietro { display: flex; align-items: center; gap: 4px; border: 0; background: transparent; color: #4b2fe0; font-weight: 700; font-size: 15px; padding: 8px 8px 8px 0; min-height: 44px; cursor: pointer; }
  .ip-testa-nome { flex: 1; min-width: 0; font-weight: 800; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ip-testa-nome.ip-centro { text-align: center; }
  @media (max-width: 479px) {
    /* con "Indietro" non c'è posto per il nome: restano i nomi dei passi qui sotto */
    .ip-testa-nome.ip-centro { visibility: hidden; }
  }
  .ip-testa-passo { font-size: 13px; color: #5a5a72; font-weight: 600; white-space: nowrap; }
  .ip-passi { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .ip-passi li { display: flex; flex-direction: column; gap: 5px; margin: 0; padding: 0; }
  .ip-passi-barra { display: block; height: 5px; border-radius: 3px; background: #e4e4ee; }
  .ip-fatto .ip-passi-barra { background: #5b3df5; }
  .ip-passi-nome { font-size: 12px; font-weight: 600; color: #5a5a72; }
  .ip-ora .ip-passi-nome { font-weight: 800; color: #14142b; }

  /* Corpo */
  .ip-corpo { padding: 18px 16px 24px; display: flex; flex-direction: column; gap: 16px; }
  .ip-intro { display: flex; flex-direction: column; gap: 6px; }
  .ip-intro p { font-size: 15px; color: #3d3d55; }
  .ip-h2 { margin: 0; font-family: var(--font-display); font-size: 26px; line-height: 1.15; font-weight: 800; letter-spacing: -0.01em; color: #14142b; }
  .ip-h3 { margin: 0; font-family: var(--font-display); font-size: 19px; line-height: 1.2; font-weight: 800; color: #14142b; }
  [data-titolo]:focus, [data-bolla]:focus { outline: none; }
  .ip-box { background: #fff; border: 1px solid #e4e4ee; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 12px; margin: 0; min-width: 0; }
  fieldset.ip-box { padding-top: 14px; }
  /* float: la legenda diventa un elemento normale del flex (niente intaglio nel bordo), il nome del gruppo resta */
  .ip-legend { float: left; width: 100%; padding: 0; margin: 0; font-size: 18px; font-weight: 800; line-height: 1.3; }
  .ip-domanda { display: flex; flex-direction: column; gap: 6px; font-size: 19px; }
  .ip-malattia { font-size: 13px; font-weight: 700; color: #4b2fe0; text-transform: uppercase; letter-spacing: 0.04em; }
  .ip-opzioni { display: flex; flex-direction: column; gap: 8px; }
  .ip-due { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ip-opz { display: flex; align-items: flex-start; gap: 12px; min-height: 52px; padding: 13px 14px; border-radius: 12px; border: 2px solid #e4e4ee; background: #fff; font-size: 16px; font-weight: 600; line-height: 1.4; cursor: pointer; }
  .ip-opz.ip-scelta { border-color: #5b3df5; background: #f1eeff; }
  .ip-opz input { width: 22px; height: 22px; margin: 0; flex: none; accent-color: #5b3df5; }
  .ip-opz-testo { display: flex; flex-direction: column; gap: 4px; font-weight: 500; font-size: 15px; }
  .ip-opz-fascia { font-size: 13px; font-weight: 700; color: #3a20c0; }
  .ip-avviso { font-size: 14px; line-height: 1.45; background: #f8ffe3; border: 1px solid #c2ee3a; border-radius: 10px; padding: 10px 12px; }
  .ip-nota { font-size: 14px; line-height: 1.45; color: #3d3d55; background: #f7f7fb; border-radius: 10px; padding: 10px 12px; }
  .ip-spiega { display: flex; flex-direction: column; border-top: 1px solid #e4e4ee; padding-top: 4px; }
  .ip-spiega summary { display: flex; align-items: center; justify-content: space-between; min-height: 44px; color: #4b2fe0; font-weight: 700; font-size: 15px; cursor: pointer; list-style: none; }
  .ip-spiega summary::-webkit-details-marker, .ip-info summary::-webkit-details-marker { display: none; }
  .ip-spiega summary::after, .ip-info summary::after { content: "+"; font-size: 22px; font-weight: 700; color: #5b3df5; line-height: 1; }
  .ip-spiega details[open] summary::after, .ip-info[open] summary::after { content: "−"; }
  .ip-spiega details p { font-size: 14px; line-height: 1.5; color: #3d3d55; padding-bottom: 10px; }
  .ip-occhi { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
  .ip-occhio { display: flex; flex-direction: column; gap: 6px; font-weight: 700; }
  .ip-occhio select, .ip-cerca input { border: 2px solid #14142b; border-radius: 12px; padding: 10px 12px; font-size: 16px; background: #fff; color: #14142b; width: 100%; min-height: 48px; font-family: inherit; }

  /* Chat */
  .ip-chat { display: flex; flex-direction: column; gap: 12px; }
  .ip-msg { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
  .ip-msg.ip-tu { align-items: flex-end; }
  .ip-bolla { max-width: 88%; padding: 12px 14px; border-radius: 16px 16px 16px 4px; background: #fff; border: 1px solid #e4e4ee; font-size: 15px; line-height: 1.45; white-space: pre-line; overflow-wrap: anywhere; }
  .ip-tu .ip-bolla { background: #5b3df5; border-color: #5b3df5; color: #fff; border-radius: 16px 16px 4px 16px; }
  .ip-bolla-domanda { display: block; margin-top: 8px; }
  .ip-bolla-nota { color: #3d3d55; }
  .ip-attesa { color: #5a5a72; }
  .ip-carta { width: 100%; box-sizing: border-box; background: #fff; border: 2px solid #cfc5ff; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 10px; animation: ip-entra 0.25s ease-out; }
  .ip-carta.ip-dentro { background: #eaf7ef; border-color: #1a7f45; }
  .ip-carta-su { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
  .ip-carta-testo { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .ip-carta-nome { font-size: 16px; line-height: 1.3; }
  .ip-dentro .ip-piccolo { color: #3d3d55; }
  .ip-chip { flex: none; max-width: 45%; font-size: 13px; font-weight: 700; color: #3a20c0; background: #f1eeff; border-radius: 999px; padding: 4px 10px; text-align: center; }
  .ip-si { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; border-radius: 12px; border: 2px solid #5b3df5; background: #fff; color: #3a20c0; font-size: 16px; font-weight: 700; cursor: pointer; }
  .ip-si[aria-pressed="true"] { background: #1a7f45; border-color: #1a7f45; color: #fff; }
  .ip-comuni { display: flex; flex-wrap: wrap; gap: 8px; }
  .ip-comune { display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 8px 14px; border-radius: 22px; border: 2px solid #cfc5ff; background: #fff; color: #3a20c0; font-size: 15px; font-weight: 700; cursor: pointer; }
  .ip-comune[aria-pressed="true"] { background: #1a7f45; border-color: #1a7f45; color: #fff; }
  .ip-nonso, .ip-cambia { align-self: flex-start; min-height: 44px; padding: 0; border: 0; background: transparent; color: #4b2fe0; font-size: 15px; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .ip-cambia { font-size: 14px; }
  .ip-orecchio { display: flex; flex-direction: column; gap: 8px; }
  .ip-hz { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .ip-hz label { display: flex; flex-direction: column; gap: 4px; font-size: 14px; font-weight: 700; }
  .ip-hz input { border: 2px solid #14142b; border-radius: 12px; padding: 10px; font-size: 16px; min-height: 48px; width: 100%; box-sizing: border-box; background: #fff; color: #14142b; font-family: inherit; }
  .ip-scrivi { background: #fff; border: 2px solid #5b3df5; border-radius: 16px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
  .ip-scrivi label { font-size: 14px; }
  .ip-scrivi textarea { border: 0; resize: vertical; font-size: 16px; line-height: 1.4; color: #14142b; padding: 4px 0; font-family: inherit; background: transparent; min-height: 66px; }
  .ip-scrivi textarea:focus-visible { outline-offset: 6px; }
  .ip-scrivi-giu { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .ip-invia { display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 18px; border-radius: 12px; border: 0; background: #5b3df5; color: #fff; font-size: 16px; font-weight: 700; cursor: pointer; }
  .ip-invia[aria-disabled="true"] { background: #e4e4ee; color: #5a5a72; cursor: default; }
  .ip-sfoglia { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; padding: 0 16px; border-radius: 14px; border: 1px solid #c9c9da; background: #fff; color: #14142b; font-size: 15px; font-weight: 700; text-align: left; cursor: pointer; }
  .ip-sfoglia svg, .ip-conta svg { flex: none; transition: transform 0.2s; }
  .ip-giu { transform: rotate(180deg); }
  .ip-sfoglia-dentro { display: flex; flex-direction: column; gap: 14px; }
  .ip-sfoglia-dentro[hidden] { display: none; }
  .ip-cerca { display: flex; flex-direction: column; gap: 8px; }
  .ip-righe { list-style: none; margin: 0; padding: 4px 14px; background: #fff; border: 1px solid #e4e4ee; border-radius: 14px; }
  .ip-riga { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 0; border-bottom: 1px solid #e4e4ee; margin: 0; }
  .ip-riga:last-child { border-bottom: 0; }
  .ip-messe { width: 100%; box-sizing: border-box; overflow: hidden; }
  .ip-riga.ip-dentro { background: #eaf7ef; margin: 0 -14px; padding: 10px 14px; }
  .ip-riga-testo { display: flex; flex-direction: column; gap: 2px; min-width: 0; font-size: 15px; line-height: 1.35; }
  .ip-agg { flex: none; display: flex; align-items: center; gap: 4px; min-height: 44px; padding: 0 14px; border-radius: 10px; border: 2px solid #5b3df5; background: #fff; color: #3a20c0; font-size: 14px; font-weight: 700; cursor: pointer; }
  .ip-agg[aria-pressed="true"] { background: #1a7f45; border-color: #1a7f45; color: #fff; }
  .ip-aree { display: flex; flex-direction: column; gap: 8px; }
  .ip-aree-riga { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .ip-area { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-height: 76px; padding: 12px; border-radius: 14px; border: 2px solid #e4e4ee; background: #fff; color: #14142b; font-size: 15px; font-weight: 700; line-height: 1.3; text-align: left; cursor: pointer; }
  .ip-area.ip-scelta { border-color: #5b3df5; background: #f1eeff; }
  .ip-area .ip-piccolo { font-size: 13px; font-weight: 600; }
  .ip-area-dentro { display: flex; flex-direction: column; gap: 10px; padding: 4px 0 8px; }

  /* Risultato */
  .ip-stima { background: #14142b; color: #fff; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 10px; }
  .ip-stima-etichetta { font-size: 13px; font-weight: 700; color: #d4ff4f; text-transform: uppercase; letter-spacing: 0.05em; }
  .ip-stima-titolo { margin: 0; font-family: var(--font-display); font-size: 34px; line-height: 1.1; font-weight: 800; letter-spacing: -0.01em; color: #fff; }
  .ip-stima-titolo.ip-eta-titolo { font-size: 28px; }
  .ip-misura { display: flex; flex-direction: column; gap: 6px; padding: 4px 0 2px; }
  .ip-misura-barra { position: relative; height: 14px; border-radius: 7px; background: #3a3a5c; }
  .ip-misura-banda { position: absolute; top: 0; bottom: 0; border-radius: 7px; background: #d4ff4f; }
  .ip-tacca { position: absolute; top: -4px; bottom: -4px; width: 2px; background: #fff; opacity: 0.6; }
  .ip-misura-scala { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: #cfc5ff; }
  .ip-stima-soglia { font-size: 15px; font-weight: 700; }
  .ip-stima-sotto { font-size: 14px; line-height: 1.5; color: #e4deff; }
  .ip-scala { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  .ip-gradino { margin: 0; border-radius: 12px; border: 2px solid #e4e4ee; background: #fff; }
  .ip-gradino.ip-raggiunta { border-color: #1a7f45; background: #eaf7ef; }
  .ip-gradino.ip-forse { border-color: #e0b000; background: #fff8e1; }
  .ip-gradino.ip-superata { background: #f7f7fb; }
  .ip-gradino-tasto { width: 100%; display: flex; align-items: center; gap: 12px; min-height: 58px; padding: 8px 12px; border: 0; background: transparent; color: #14142b; text-align: left; cursor: pointer; border-radius: 10px; }
  .ip-gradino-n { flex: none; width: 54px; font-size: 19px; font-weight: 800; color: #3a20c0; }
  .ip-manca .ip-gradino-n, .ip-superata .ip-gradino-n { color: #5a5a72; }
  .ip-gradino-testo { flex: 1; display: flex; flex-direction: column; gap: 2px; font-size: 15px; line-height: 1.3; min-width: 0; }
  .ip-gradino-stato { font-size: 13px; font-weight: 700; color: #5a5a72; }
  .ip-raggiunta .ip-gradino-stato { color: #1a7f45; }
  .ip-forse .ip-gradino-stato { color: #8a5a00; }
  .ip-segno { flex: none; font-size: 22px; color: #5b3df5; }
  .ip-gradino-dentro { padding: 0 12px 12px 78px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; line-height: 1.5; color: #3d3d55; }
  .ip-gradino-dentro[hidden] { display: none; }
  .ip-eta-scheda { border-radius: 12px; background: #f7f7fb; padding: 12px; display: flex; flex-direction: column; gap: 4px; }
  .ip-eta-scheda p { font-size: 14px; line-height: 1.5; color: #3d3d55; }
  .ip-stato { background: #f8ffe3; border: 2px solid #c2ee3a; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 6px; }
  .ip-stato-etichetta { font-size: 13px; font-weight: 800; color: #3a5200; }
  .ip-stato-titolo { font-size: 16px; line-height: 1.3; }
  .ip-stato p:last-child { font-size: 14px; line-height: 1.5; color: #3d3d55; }
  .ip-conto-barra { position: relative; height: 18px; border-radius: 9px; background: #e4e4ee; overflow: hidden; }
  .ip-conto-pezzo { position: absolute; top: 0; bottom: 0; border-right: 2px solid #fff; }
  .ip-legenda { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  .ip-legenda li { display: flex; align-items: flex-start; gap: 10px; margin: 0; }
  .ip-legenda-colore { flex: none; margin-top: 3px; width: 14px; height: 14px; border-radius: 4px; }
  .ip-legenda-colore.ip-grigio { background: #c9c9da; }
  .ip-legenda-testo { display: flex; flex-direction: column; gap: 2px; font-size: 14px; line-height: 1.4; min-width: 0; }
  .ip-contatto { background: #fff; border: 2px solid #5b3df5; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 12px; font-size: 16px; font-weight: 600; }
  .ip-senza { width: 100%; box-sizing: border-box; background: #fff; border: 2px solid #5b3df5; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 10px; font-size: 15px; line-height: 1.45; }
  .ip-senza-titolo { font-size: 16px; line-height: 1.3; }
  .ip-contatto-bt { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
  .ip-info { background: #fff; border: 1px solid #e4e4ee; border-radius: 16px; }
  .ip-info summary { display: flex; justify-content: space-between; align-items: center; gap: 10px; min-height: 56px; padding: 0 16px; font-size: 16px; font-weight: 800; cursor: pointer; list-style: none; border-radius: 16px; }
  .ip-info-dentro { padding: 0 16px 16px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; line-height: 1.5; color: #3d3d55; }
  .ip-spunta { display: flex; align-items: flex-start; gap: 10px; min-height: 44px; cursor: pointer; color: #14142b; }
  .ip-spunta input { width: 22px; height: 22px; margin: 0; flex: none; accent-color: #5b3df5; }
  .ip-ricomincia { min-height: 48px; border: 0; background: transparent; color: #4b2fe0; font-size: 15px; font-weight: 700; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; align-self: center; padding: 0 16px; }

  /* Barra fissa in fondo al componente (sopra la barra del sito su telefono) */
  .ip-barra { position: sticky; bottom: var(--ip-cookie, 0px); z-index: 41; background: #fff; border-top: 1px solid #e4e4ee; padding: 12px 16px; transition: background 0.3s; }
  .ip-barra.ip-lampo { background: #f8ffe3; }
  .ip-barra-riga { display: flex; align-items: center; gap: 10px; }
  .ip-barra-due { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .ip-avanti { flex: none; min-height: 52px; padding: 0 22px; border-radius: 14px; border: 0; background: #5b3df5; color: #fff; font-size: 16px; font-weight: 800; cursor: pointer; margin-left: auto; }
  .ip-avanti:disabled { background: #e4e4ee; color: #5a5a72; cursor: default; }
  .ip-conta { flex: 1; display: flex; align-items: center; gap: 8px; min-height: 48px; border: 0; background: transparent; color: #14142b; font-size: 15px; font-weight: 700; text-align: left; padding: 0; cursor: pointer; }
  .ip-conta-vuoto { color: #5a5a72; cursor: default; }
  .ip-conta-n { display: flex; align-items: center; justify-content: center; min-width: 30px; height: 30px; border-radius: 15px; background: #5b3df5; color: #fff; font-size: 15px; font-weight: 800; }
  .ip-progresso { flex: 1; font-size: 15px; font-weight: 700; color: #3d3d55; }
  .ip-wa, .ip-prenota { display: flex; align-items: center; justify-content: center; text-align: center; min-height: 52px; padding: 0 8px; border-radius: 14px; color: #fff; font-size: 15px; font-weight: 800; text-decoration: none; line-height: 1.2; }
  .ip-wa { background: #1a7f45; }
  .ip-prenota { background: #5b3df5; }
  .ip-toast { position: absolute; left: 12px; right: 12px; bottom: calc(100% + 10px); display: flex; align-items: center; gap: 10px; background: #14142b; color: #fff; border-radius: 14px; padding: 12px 14px; font-size: 15px; font-weight: 600; box-shadow: 0 8px 24px rgba(20, 20, 43, 0.25); pointer-events: none; animation: ip-entra 0.2s ease-out; }
  .ip-toast svg { flex: none; }
  .ip-lista { position: absolute; left: 0; right: 0; bottom: 100%; max-height: min(320px, 50vh); overflow-y: auto; background: #fff; border-top: 1px solid #e4e4ee; border-radius: 18px 18px 0 0; box-shadow: 0 -8px 24px rgba(20, 20, 43, 0.12); padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
  .ip-lista[hidden] { display: none; }
  .ip-lista ul { list-style: none; margin: 0; padding: 0; }
  .ip-lista li { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-top: 1px solid #e4e4ee; padding: 4px 0; margin: 0; font-size: 15px; font-weight: 600; }
  .ip-togli { flex: none; min-height: 44px; padding: 0 12px; border: 0; background: transparent; color: #b42318; font-size: 14px; font-weight: 700; cursor: pointer; }

  @keyframes ip-entra { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

  /* Il fuoco da tastiera non finisce sotto la barra (e su telefono sotto la barra del sito, alta 67 px: MobileActionBar.astro) */
  :global(html) { scroll-padding-bottom: calc(100px + var(--ip-cookie, 0px)); }
  @media (max-width: 767px) {
    .ip-barra { bottom: max(calc(66px + env(safe-area-inset-bottom)), var(--ip-cookie, 0px)); }
    :global(html) { scroll-padding-bottom: calc(170px + env(safe-area-inset-bottom) + var(--ip-cookie, 0px)); }
  }
  @media (min-width: 600px) {
    .ip-corpo { padding: 22px 24px 28px; }
    .ip-testa { padding: 10px 24px 12px; }
    .ip-barra { padding: 12px 24px; }
    .ip-h2 { font-size: 30px; }
  }
</style>
