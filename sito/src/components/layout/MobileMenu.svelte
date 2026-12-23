<script lang="ts">
  // Menu a tendina per telefono (isola Svelte, client:load in Navbar.astro), voci da NAV di consts.ts.
  interface NavItem {
    label: string;
    href: string;
    external?: boolean;
    children?: { label: string; href: string }[];
  }

  interface Props {
    items: NavItem[];
    bookingUrl: string;
    phoneRaw: string;
    whatsappLink: string;
    documenti?: boolean;
  }

  let { items, bookingUrl, phoneRaw, whatsappLink, documenti = false }: Props = $props();

  let open = $state(false);
  let openSub = $state<number | null>(null);
  let top = $state(64);

  // Il pannello viene spostato dentro <body>: l'header ha backdrop-filter,
  // che su Safari/iOS e su alcuni browser fa da contenitore per gli elementi
  // "fixed" e taglia il menu all'altezza dell'header.
  function portal(node: HTMLElement) {
    document.body.appendChild(node);
    return { destroy() { node.remove(); } };
  }

  function lock(on: boolean) {
    // Solo su <html>: bloccare anche <body> sgancia l'header "sticky".
    document.documentElement.style.overflow = on ? "hidden" : "";
  }

  function measure() {
    const h = document.querySelector(".site-header");
    top = h ? Math.max(0, Math.round(h.getBoundingClientRect().bottom)) : 64;
  }

  function setOpen(v: boolean) {
    if (v) measure();
    open = v;
    if (!open) openSub = null;
    lock(open);
  }

  function toggle() {
    setOpen(!open);
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === "Escape" && open) setOpen(false);
  }

  function handleResize() {
    if (!open) return;
    if (window.innerWidth >= 1024) setOpen(false);
    else measure();
  }

  // Tornando indietro (cache del browser) il menu non deve restare aperto
  // né la pagina bloccata.
  function handlePageShow() {
    setOpen(false);
  }

  function closeOnLink(e: MouseEvent) {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  }
</script>

<svelte:window onkeydown={handleKey} onresize={handleResize} onpageshow={handlePageShow} />

<button
  type="button"
  class="lg:hidden inline-flex items-center justify-center rounded-xl p-2 text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)]"
  aria-expanded={open}
  aria-controls="mobile-menu-panel"
  aria-label={open ? "Chiudi menu" : "Apri menu"}
  onclick={toggle}
>
  {#if open}
    <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  {:else}
    <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  {/if}
</button>

{#if open}
  <div
    use:portal
    id="mobile-menu-panel"
    class="fixed inset-x-0 bottom-0 overflow-y-auto overscroll-contain bg-white lg:hidden"
    style="top:{top}px;z-index:60;padding-bottom:env(safe-area-inset-bottom)"
    onclick={closeOnLink}
    role="dialog"
    aria-modal="true"
    aria-label="Menu di navigazione"
  >
    <nav class="px-4 py-6">
      <form action="/cerca" method="get" role="search" class="mb-4 flex items-center gap-2 rounded-full border-2 border-[var(--color-ink)] bg-white py-1 pl-4 pr-1">
        <label for="mm-q" class="sr-only">Cerca nel sito</label>
        <input id="mm-q" type="search" name="q" placeholder="Cerca: ISEE, 730, NASpI…" autocomplete="off" enterkeyhint="search" class="min-w-0 flex-1 border-0 bg-transparent py-2 text-base text-[var(--color-ink)] outline-none" />
        <button type="submit" class="rounded-full bg-[var(--color-ink)] px-4 py-2 text-sm font-extrabold text-white">Cerca</button>
      </form>
      <ul class="space-y-1">
        <li>
          <a
            href="/situazioni"
            class="block rounded-xl bg-[var(--color-brand-50)] px-4 py-3 text-lg font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]"
          >
            Cosa ti è successo?
            <span class="block text-sm font-normal text-[var(--color-ink-soft)]">Lavoro, figli, pensione, lutto, disabilità, debiti</span>
          </a>
        </li>
        <li>
          <a
            href="/calcolatori"
            class="block rounded-xl px-4 py-3 text-lg font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]"
          >
            Calcolatori gratuiti
            <span class="block text-sm font-normal text-[var(--color-ink-soft)]">NASpI, ADI, Assegno Unico, maternità e altro</span>
          </a>
        </li>
        {#if documenti}
          <li>
            <a
              href="/documenti-online"
              class="block rounded-xl px-4 py-3 text-lg font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]"
            >
              Documenti e visure online
              <span class="block text-sm font-normal text-[var(--color-ink-soft)]">Catasto, ipoteche, auto, imprese: PDF per email</span>
            </a>
          </li>
        {/if}
        {#each items as item, i}
          <li>
            {#if item.children}
              <button
                type="button"
                class="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-lg font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]"
                aria-expanded={openSub === i}
                onclick={() => (openSub = openSub === i ? null : i)}
              >
                <span>{item.label}</span>
                <svg
                  class="size-5 transition-transform {openSub === i ? 'rotate-180' : ''}"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.06l3.71-3.83a.75.75 0 0 1 1.08 1.04l-4.25 4.39a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06Z" clip-rule="evenodd" />
                </svg>
              </button>
              {#if openSub === i}
                <ul class="ml-4 mt-1 space-y-1 border-l-2 border-[var(--color-brand-100)] pl-4">
                  <li>
                    <a href={item.href} class="block rounded px-3 py-2 text-base font-medium text-[var(--color-brand-700)] hover:bg-[var(--color-surface-soft)]">
                      Panoramica {item.label}
                    </a>
                  </li>
                  {#each item.children as child}
                    <li>
                      <a href={child.href} class="block rounded px-3 py-2 text-base text-[var(--color-ink-soft)] hover:bg-[var(--color-surface-soft)]">
                        {child.label}
                      </a>
                    </li>
                  {/each}
                </ul>
              {/if}
            {:else if item.external}
              <a
                href={item.href}
                target="_blank"
                rel="noopener"
                class="flex items-center justify-between rounded-xl px-4 py-3 text-lg font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]"
              >
                <span>{item.label}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="opacity-60">
                  <path d="M7 17L17 7"></path>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </a>
            {:else}
              <a
                href={item.href}
                class="block rounded-xl px-4 py-3 text-lg font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]"
              >
                {item.label}
              </a>
            {/if}
          </li>
        {/each}
      </ul>

      <div class="mt-8 space-y-3 border-t border-[var(--color-border)] pt-6">
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener"
          class="flex items-center justify-center gap-2 rounded-xl bg-[var(--color-brand-900)] px-5 py-3 text-base font-semibold text-white hover:bg-[var(--color-brand-800)]"
        >
          Prenota appuntamento
        </a>
        <div class="grid grid-cols-2 gap-3">
          <a
            href={`tel:${phoneRaw}`}
            class="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[var(--color-brand-900)] hover:border-[var(--color-brand-400)]"
          >
            Chiama
          </a>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener"
            class="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-semibold text-[#14142B] hover:bg-[#1ebe5a]"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </nav>
  </div>
{/if}
