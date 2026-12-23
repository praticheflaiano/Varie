---
paths:
  - "sito/src/data/{ricerca-sinonimi,situazioni,domande-momento,calcolatori}.ts"
  - "sito/src/components/{search,situazioni,home}/**"
  - "sito/src/pages/{index,cerca}.astro"
  - "sito/src/pages/situazioni/**"
  - "sito/src/components/layout/{Navbar.astro,Footer.astro,MobileMenu.svelte,PageAside.astro}"
  - "sito/src/consts.ts"
---
# Ricerca, situazioni, home e menu

Si carica quando lavori su: ricerca interna, "Cosa ti è successo?", "Le domande del momento", home, menu, piè di pagina, `PageAside`, `consts.ts`.

- Ricerca interna `/cerca` (Pagefind): l'indice nasce solo con la build, quindi provala con `npm run build` e `npm run preview` (in `sito/`), non con `npm run dev`.
- "Forse cerchi" e suggerimenti: `sito/src/data/ricerca-sinonimi.ts` (logica `sito/src/components/search/ricerca.ts`, tendina `SearchBox.astro`). Ogni articolo o pagina importante nuova: aggiungi o aggiorna la voce (parole in minuscolo, anche con gli errori di battitura comuni). La voce generica /calcolatori resta IN FONDO: a parità di punti vince la voce che viene prima.
- Gli indirizzi in `ricerca-sinonimi.ts`, `calcolatori.ts` e `PortaleNaspi.astro` NON li controlla la build: verifica che esistano con `node sito/scripts/inventario.mjs <parola>`.
- Eventi della ricerca: GA4 `search` e `search_no_results` (solo con consenso) e Vercel `ricerca`, mai dati personali.
- "Cosa ti è successo?": dati in `sito/src/data/situazioni.ts`, pagine `/situazioni` e `/situazioni/<slug>`. Ogni dato dei passi è copiato da una pagina del sito con il link "Dove lo diciamo". Se un articolo citato viene rinominato la build si ferma.
- "Le domande del momento" (`sito/src/components/home/DomandeMomento.astro`, in home dopo "Cosa ti è successo?" e in fondo a `/pagamenti-inps`): ogni mese aggiorna `MESE` e le voci di `sito/src/data/domande-momento.ts` con le domande più cercate in Search Console (skill `domande-persone`). La risposta in una riga è copiata dall'articolo; uno slug inesistente ferma la build. Nell'articolo citato, prima di "In breve", un paragrafo "**Domanda?** risposta" con la fonte (≤40 parole).
- Piè di pagina: colonne "CAF e servizi vari", "Patronato", "Strumenti e info", "Dal blog", dal campo `area` di `LANDING` in `sito/src/consts.ts`; su telefono riquadri `<details>`. I singoli calcolatori non ci vanno.
- Menu (23/12/2026): sul computer la barra (`Navbar.astro`) ha voci sue e NON mostra i `children` di `NAV`; li vede solo il menu del telefono. Una voce aggiunta solo a `NAV` sul computer non si vede: Antonio non trovava i documenti online. Prima di dire "è nel menu" guarda la barra a 1366 px. La barra è piena: "Documenti" ha preso il posto di FAQ (che resta nel menu del telefono e nel piè di pagina); dopo ogni voce nuova misura da 1024 a 1920 px.
- Documenti online in vista: `DocumentiInVista.astro` in home, `/servizi`, `/successioni`, `/imu-tari`, `/contratti-affitto`; scheda "Hai bisogno di un documento?" (`SITUAZIONE_DOCUMENTO` in `consts.ts`) prima delle situazioni in home e in `/situazioni`. Tutto compare solo con `PUBLIC_DOCUMENTI_ATTIVO=1`.
- "Fallo online" (`/richiesta`, Antonio 23/12/2026): prima si sceglie la pratica, il modulo generico GHL è solo per ciò che non ha un percorso suo. Scelte in `sito/src/data/richiesta-online.ts`: un servizio con un modulo nuovo va in `SUBITO` e si toglie da `SCRIVICI`. Mai collegare NASpI, dimissioni o successione al modulo generico. `/richiesta?servizio=<chiave>` apre il modulo con l'argomento già scritto (parametro GHL `messaggio_dal_sito`). Clic contati in Vercel come `/_richiesta/<id>`.
- `PageAside` (indice, Prenota, Calcolatori) ha `data-pagefind-ignore`.
- In `sito/src/consts.ts` stanno i dati dell'ufficio (contatti, orari, chiusure, zone, tessera, calendari): sono la fonte unica, non copiarli in altri file.
