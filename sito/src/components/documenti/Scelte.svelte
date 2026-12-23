<script lang="ts">
  // Domanda con pulsanti grandi (gruppo di radio): sostituisce i menu a tendina nel modulo dei documenti online.
  type Opzione = { valore: string; titolo: string; testo?: string };
  let { id, domanda, opzioni, valore, onscelta }: { id: string; domanda: string; opzioni: Opzione[]; valore: string; onscelta: (v: string) => void } = $props();
</script>

<fieldset class="sc" {id} tabindex="-1">
  <legend>{domanda}</legend>
  <div class="sc-griglia" class:sc-tre={opzioni.length === 3}>
    {#each opzioni as o (o.valore)}
      <label class="sc-opzione">
        <input type="radio" name={id} value={o.valore} checked={valore === o.valore} onchange={() => onscelta(o.valore)} />
        <span class="sc-punto" aria-hidden="true"></span>
        <span class="sc-testo"><span class="sc-titolo">{o.titolo}</span>{#if o.testo}<span class="sc-nota">{o.testo}</span>{/if}</span>
      </label>
    {/each}
  </div>
</fieldset>

<style>
  .sc { min-width: 0; margin: 0; padding: 0; border: 0; }
  .sc:focus { outline: none; }
  legend { margin-bottom: 10px; padding: 0; font-size: 1.25rem; font-weight: 800; color: #14142B; }
  .sc-griglia { display: grid; gap: 10px; }
  @media (min-width: 640px) { .sc-griglia { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (min-width: 900px) { .sc-tre { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  .sc-opzione { position: relative; display: flex; gap: 12px; min-height: 60px; padding: 14px 16px; border: 2px solid #C9C9D9; border-radius: 18px; background: #fff; color: #14142B; cursor: pointer; }
  .sc-opzione:hover { border-color: #5B3DF5; }
  input { position: absolute; opacity: 0; width: 100%; height: 100%; inset: 0; margin: 0; cursor: pointer; }
  .sc-punto { flex: none; width: 24px; height: 24px; margin-top: 1px; border: 2px solid #5F5F78; border-radius: 999px; background: #fff; }
  .sc-opzione:has(input:checked) { border-color: #5B3DF5; background: #F1EEFF; box-shadow: 0 0 0 1px #5B3DF5; }
  input:checked + .sc-punto { border: 7px solid #5B3DF5; }
  .sc-opzione:has(input:focus-visible) { outline: 3px solid #14142B; outline-offset: 2px; }
  .sc-titolo { display: block; font-size: 1.08rem; font-weight: 800; line-height: 1.3; }
  .sc-nota { display: block; margin-top: 3px; color: #3F3F5A; font-size: .97rem; line-height: 1.4; }
</style>
