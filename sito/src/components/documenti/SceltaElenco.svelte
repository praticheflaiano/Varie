<script lang="ts">
  // Provincia, comune: si scrivono le prime lettere e si tocca il pulsante giusto. L'elenco è quello del Catasto.
  type Voce = { codice: string; nome: string };
  let { id, etichetta, voci, valore, rapide = [], segnaposto = "", bloccato = "", sigla = false, onscelta }:
    { id: string; etichetta: string; voci: Voce[]; valore: string; rapide?: string[]; segnaposto?: string; bloccato?: string; sigla?: boolean; onscelta: (codice: string) => void } = $props();
  const QUANTE = 8;
  let testo = $state("");
  const piatto = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const bello = (v: Voce) => v.nome.toLowerCase().replace(/(^|[\s'(\-/])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/ (Di|Del|Della|Delle|Dei|Degli|Dell|Dello|In|Al|Alla|Sul|Sulla|E)(?=[ '])/g, (x) => x.toLowerCase()) + (sigla ? ` (${v.codice})` : "");
  const scelta = $derived(voci.find((v) => v.codice === valore));
  const trovate = $derived.by(() => {
    const t = piatto(testo);
    if (!t) return voci.filter((v) => rapide.includes(v.codice));
    const esatte = voci.filter((v) => piatto(v.nome) === t || (sigla && piatto(v.codice) === t));
    const inizio = voci.filter((v) => !esatte.includes(v) && piatto(v.nome).startsWith(t));
    const dentro = voci.filter((v) => !esatte.includes(v) && !inizio.includes(v) && piatto(v.nome).includes(t));
    return [...esatte, ...inizio, ...dentro];
  });
  function prendi(codice: string) {
    testo = ""; onscelta(codice);
    setTimeout(() => document.getElementById(codice ? `${id}-cambia` : id)?.focus());
  }
</script>

<div class="se">
  {#if scelta}
    <p class="se-etichetta" id={`${id}-nome`}>{etichetta}</p>
    <p class="se-scelta"><span>{bello(scelta)}</span><button type="button" id={`${id}-cambia`} onclick={() => prendi("")} aria-label={`Cambia ${etichetta.toLowerCase()}, ora ${bello(scelta)}`}>Cambia</button></p>
  {:else}
    <label class="se-etichetta" for={id}>{etichetta}</label>
    <input {id} bind:value={testo} disabled={!!bloccato} placeholder={bloccato || segnaposto} autocomplete="off" aria-describedby={`${id}-stato`}
      onkeydown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (testo.trim() && trovate.length) prendi(trovate[0].codice); } }} />
    <p class="se-stato" id={`${id}-stato`} role="status">{testo.trim() ? (trovate.length ? `Tocca quello giusto${trovate.length > QUANTE ? ": scrivi qualche lettera in più per restringere" : ""}` : "Nessun nome trovato: controlla come è scritto") : ""}</p>
    {#if trovate.length && !bloccato}
      <ul>{#each trovate.slice(0, QUANTE) as v (v.codice)}<li><button type="button" onclick={() => prendi(v.codice)}>{bello(v)}</button></li>{/each}</ul>
    {/if}
  {/if}
</div>

<style>
  .se-etichetta { display: block; margin-bottom: 6px; font-weight: 700; color: #14142B; }
  input { width: 100%; min-height: 54px; padding: 12px 16px; border: 2px solid #C9C9D9; border-radius: 16px; background: #fff; color: #14142B; font-size: 1rem; }
  input::placeholder { color: #5F5F78; opacity: 1; }
  input:focus { border-color: #5B3DF5; outline: 2px solid #5B3DF5; }
  input:disabled { background: #EFEFF5; }
  .se-stato { margin-top: 6px; color: #3F3F5A; font-size: .95rem; }
  .se-stato:empty { margin: 0; }
  ul { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 0; padding: 0; list-style: none; }
  li button { min-height: 44px; padding: 8px 16px; border: 2px solid #5B3DF5; border-radius: 999px; background: #F1EEFF; color: #14142B; font-weight: 700; cursor: pointer; }
  li button:hover { background: #5B3DF5; color: #fff; }
  .se-scelta { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 54px; padding: 8px 8px 8px 16px; border: 2px solid #5B3DF5; border-radius: 16px; background: #F1EEFF; color: #14142B; font-weight: 800; }
  .se-scelta button { min-height: 40px; padding: 6px 14px; border: 2px solid #14142B; border-radius: 999px; background: #fff; color: #14142B; font-weight: 700; cursor: pointer; }
</style>
