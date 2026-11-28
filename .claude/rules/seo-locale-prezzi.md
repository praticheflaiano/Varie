---
paths:
  - "sito/src/pages/zone/**"
  - "sito/src/components/zone/**"
  - "sito/src/pages/{prezzi,tesseramento,contatti,chi-siamo,prenota,info,recensioni,faq,certificazioni}.astro"
  - "sito/src/pages/servizi/*.astro"
  - "sito/src/pages/{730,adi-sfl,assegno-unico,bonus-famiglia,caregiver,cartelle-rateizzazione,colf-badanti,contratti-affitto,cude,dimissioni-online,disability-card,imu-tari,invalidita-104,isee,luce-gas,naspi,pensioni,raccomandata-send,red-invciv,siisl,successioni}.astro"
  - "sito/src/fragments/*.html"
  - "sito/src/consts.ts"
  - "sito/src/data/{dacasa,recensioni}.ts"
  - "sito/src/components/seo/**"
  - "sito/src/components/ui/{DaCasa,ServiceLanding,ServiceBlock,GoogleReviews}.astro"
  - "sito/scripts/sync-content.mjs"
---
# SEO locale, pagine servizio e prezzi

Si carica quando lavori su: pagine zona, pagine servizio, `/prezzi`, `/tesseramento`, `/certificazioni`, frammenti HTML, `consts.ts`, dati strutturati, `sync-content.mjs`.

## Prezzi (decisione del 28/11/2026)
- Fonte unica: `sito/src/pages/prezzi.astro`, solo prezzi pubblicati e confermati da Antonio. Nei file di conoscenza nessun elenco di prezzi, solo il rimando a /prezzi.
- Un prezzo cambia: cambialo in tutti i posti dove compare: `/prezzi`, la pagina servizio, il frammento HTML, `sito/src/data/dacasa.ts`, `INLINE_CTA` di `sito/scripts/sync-content.mjs`, `tag` di `LANDING` in `sito/src/consts.ts`, `offers` di `JsonLdService.astro`.
- Senza un prezzo pubblicato: "ti diciamo il costo prima" o preventivo su WhatsApp. Mai "gratis" se /prezzi non lo dice. Usa la formula esatta di /prezzi (es. successione "tutto compreso", mai "a partire da").
- Tessera: si pubblicizza solo l'annuale (`TESSERAMENTO` in `sito/src/consts.ts`); la semestrale no (decisione 19/11/2026). La tessera dà sconti su alcune pratiche, non rende tutto gratis.

## SEO locale (dal 27/11/2026)
- Le prenotazioni arrivano soprattutto dalle ricerche di zona ("caf vicino a me", "caf vigne nuove", "caf roma"): curare per prime le pagine zona, la home e le pagine servizio.
- Zone, indirizzo e coordinate: solo `ZONE_SERVITE` e `CONTACT` di `sito/src/consts.ts`, mai copie.
- Pagine zona (`sito/src/components/zone/ZonaPage.astro`): "Domande frequenti" con FAQPage = domande della zona (prop `faqs`, solo fatti già scritti nella pagina) + `FAQ_COMUNI` (orari, sabato chiuso, appuntamento, ISEE, telefono).
- Pagine servizio: le domande vanno nell'elenco `faqs` della pagina; la prima schermata risponde alla domanda principale. Tre schemi: frammento HTML (730, isee, assegno-unico, invalidita-104, naspi), `ServiceLanding.astro` (16 pagine), `/servizi/*` con `ServiceBlock.astro`.
- FAQPage scritta a mano nella stringa `ld` di `naspi.astro`, `invalidita-104.astro`, `assegno-unico.astro`: se cambi le FAQ del frammento cambia anche `ld` (`isee.astro` le genera tutte e due da `faqs`).
- `SEO.astro` mette `max-image-preview:large, max-snippet:-1, max-video-preview:-1` sulle pagine indicizzabili (le noindex hanno solo `noindex, follow`). Copertine in `sito/public/og/` sempre 1200x630.
- Recensioni Google: "oltre 300" (`REVIEWS` in `sito/src/consts.ts`, aggiornato a mano), mai il numero esatto.
- `/certificazioni`: indirizzo e modulo restano uguali; la società esterna non si nomina.

## Dati dell'ufficio
- Email: `consts.ts` usa l'indirizzo del dominio, gli articoli escono con la casella Gmail dell'ufficio (`sync-content.mjs`): arrivano tutte e due.
- Contatti scritti fuori da `consts.ts` (da allineare se cambiano): `sito/src/naspi/ConversionCTA.tsx`, link WhatsApp di `sync-content.mjs`, frammenti HTML.
- Calendari in `BOOKING`: `arcanisRemote` è segnato come disattivato (404) ma è ancora usato da `BookingCTA.astro`, `/prenota` e `/contatti`: controllalo a vista prima di linkarlo.
