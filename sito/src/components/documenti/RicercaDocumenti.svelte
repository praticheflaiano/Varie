<script lang="ts">
  import { cerca, perStatistiche } from "~/data/ricerca-documenti.mjs";
  type Voce = { nome: string; parole: string; prezzo: string; tempi: string; href: string };
  let { voci, whatsapp }: { voci: Voce[]; whatsapp: string } = $props();
  const QUANTE = 6;
  let testo = $state("");
  let tutte = $state(false);
  const esito = $derived(cerca(testo, voci) as { trovate: Voce[]; parziale: boolean });
  const scritto = $derived(testo.trim().length >= 2);
  const mostrate = $derived(tutte ? esito.trovate : esito.trovate.slice(0, QUANTE));
  const messaggio = $derived(!scritto ? "" : !esito.trovate.length ? "Nessun documento trovato."
    : esito.parziale ? "Non c'è un documento con tutte queste parole. I più vicini:"
    : esito.trovate.length === 1 ? "1 documento trovato" : `${esito.trovate.length} documenti trovati`);
  // Cosa si cerca (Antonio, 23/12/2026): conteggio senza cookie, 1,5 s dopo l'ultima lettera, solo parole di documenti.
  const contate = new Set<string>();
  $effect(() => {
    const parole = testo.trim().length >= 3 ? perStatistiche(testo) : "";
    const come = !esito.trovate.length ? "nessuno" : esito.parziale ? "parziale" : "trovato";
    if (!parole || contate.has(parole)) return;
    const t = setTimeout(() => {
      contate.add(parole);
      try { (window as any).va?.("pageview", { route: `/_ordine/cerca-${come}`, path: `/_ordine/cerca-${come}/${parole}` }); } catch {}
    }, 1500);
    return () => clearTimeout(t);
  });
  const esempi = ["visura catastale storica", "targa", "visura camerale srl", "ipoteca"];
</script>

<search class="rd">
  <form onsubmit={(e) => { e.preventDefault(); if (scritto && esito.trovate.length && !esito.parziale) location.href = esito.trovate[0].href; }}>
    <label class="rd-etichetta" for="rd-testo">Cerca il documento che ti serve</label>
    <div class="rd-campo">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
      <input id="rd-testo" type="search" bind:value={testo} oninput={() => (tutte = false)} placeholder="Per esempio: visura catastale storica" autocomplete="off" enterkeyhint="search" maxlength="80" />
    </div>
  </form>
  {#if !scritto}
    <p class="rd-esempi"><span>Prova con:</span>
      {#each esempi as e}<button type="button" onclick={() => { testo = e; document.getElementById("rd-testo")?.focus(); }}>{e}</button>{/each}
    </p>
  {/if}
  <p class="rd-messaggio" role="status">{messaggio}</p>
  {#if scritto && esito.trovate.length}
    <ul>
      {#each mostrate as v (v.nome)}
        <li><a href={v.href}><span class="rd-nome">{v.nome}</span><span class="rd-info"><b>{v.prezzo}</b> · {v.tempi}</span></a></li>
      {/each}
    </ul>
    {#if esito.trovate.length > mostrate.length}<button type="button" class="rd-altri" onclick={() => (tutte = true)}>Mostra tutti ({esito.trovate.length})</button>{/if}
  {:else if scritto}
    <p class="rd-aiuto">Prova con altre parole, oppure <a href={whatsapp} target="_blank" rel="noopener">chiedilo a noi su WhatsApp</a>.</p>
  {/if}
</search>

<style>
  .rd { display: block; max-width: 44rem; }
  .rd-etichetta { display: block; margin-bottom: 8px; font-size: 1.1rem; font-weight: 800; color: #14142B; }
  .rd-campo { position: relative; color: #14142B; }
  .rd-campo svg { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); pointer-events: none; }
  input { width: 100%; min-height: 62px; padding: 14px 18px 14px 56px; border: 2px solid #14142B; border-radius: 999px; background: #fff; color: #14142B; font-size: 1.1rem; box-shadow: 0 5px 0 #14142B; }
  input::placeholder { color: #5F5F78; opacity: 1; }
  input:focus { outline: 3px solid #5B3DF5; outline-offset: 2px; }
  .rd-esempi { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 18px; color: #3F3F5A; }
  .rd-esempi button, .rd-altri { min-height: 44px; padding: 8px 16px; border: 2px solid #C9C9D9; border-radius: 999px; background: #fff; color: #14142B; font-weight: 700; cursor: pointer; }
  .rd-esempi button:hover, .rd-altri:hover { border-color: #14142B; }
  .rd-messaggio { margin-top: 18px; font-weight: 700; color: #3F3F5A; }
  .rd-messaggio:empty { margin: 0; }
  ul { display: grid; gap: 10px; margin: 10px 0 0; padding: 0; list-style: none; }
  li a { display: block; padding: 14px 18px; border: 2px solid #E4E4EE; border-radius: 18px; background: #fff; color: #14142B; text-decoration: none; }
  li a:hover, li a:focus-visible { border-color: #5B3DF5; background: #F7F5FF; }
  .rd-nome { display: block; font-size: 1.1rem; font-weight: 800; }
  .rd-info { display: block; margin-top: 2px; color: #3F3F5A; }
  .rd-info b { color: #4B2FE0; }
  .rd-altri { margin-top: 12px; }
  .rd-aiuto { margin-top: 8px; color: #3F3F5A; }
  .rd-aiuto a { font-weight: 700; text-decoration: underline; }
</style>
