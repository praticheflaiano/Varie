---
name: post-social
description: Usa quando devi preparare, far approvare o pubblicare post per la pagina Facebook, Instagram o la scheda Google di Centro Pratiche Flaiano (da un articolo o una pagina del sito, dal radar delle novità o per il piano settimanale), con testi, immagini e programmazione tramite GHL.
---

# Post social (Facebook, Instagram, scheda Google)

Dettagli tecnici di GHL (API e caricamento CSV): `.claude/skills/post-social/ghl.md`. Dati e scelte di fondo: `vault/riferimenti/strategia-social.md` (da rivedere ogni 2-3 mesi).

## Regola di approvazione (Antonio, 31/12/2026)
- Nessun post esce senza l'ok di Antonio sul **testo esatto**. Vale per Facebook, Instagram e, finché non dice altro, anche per la scheda Google (dal 14/11 i post Google uscivano senza ok).
- **Instagram lo pubblica Antonio**: gli si danno testo e immagine pronti. Facebook si programma in GHL dopo il suo ok.
- Nessun post su un articolo che non è ancora online (`status: published` o `ready`, deploy fatto).

## 1. Scegliere l'argomento (Antonio, 31/12/2026)
- Vince il **beneficio locale concreto**: Roma o Lazio, cifra precisa, beneficiario nominato ("hai un genitore o un nonno che…?"), requisiti chiari.
- Secondo formato: **Antonio in video** con una checklist pratica (copione breve: gancio, 3 punti, domanda).
- **Vietati**: post-notizia generici ("l'INPS ha comunicato…") e liste di scadenze senza gancio. Fanno 25-66 visualizzazioni; il post Rome for Senior del 28/12/2026 ha portato circa 5.800 visualizzazioni in un giorno alla pagina.
- Una notizia nazionale si usa solo se diventa un beneficio per una persona precisa, meglio se con un aiuto di Roma o del Lazio accanto.
- Un solo argomento al giorno: prima guarda i giorni già occupati nell'agenda social di GHL. Ritmo: 3-4 post a settimana.

## 2. Scrivere
- **Struttura fissa**: gancio nella prima riga; 3 punti (quanto, per chi, entro quando); una sola chiamata all'azione; ultima riga = una domanda per i commenti. La domanda non deve spingere a scrivere in pubblico dati di salute o di reddito.
- **Il link va solo nel primo commento**, mai nel testo. Un link solo.
- **Lingua**: italiano semplice, "tu", frasi corte, tono tranquillo, niente allarmismi né urgenze finte, niente concorrenti.
- **Numeri**: le cifre dei benefici sempre e precise, con l'anno. **Mai** prezzi dei nostri servizi (nemmeno "gratis") e **mai** numeri di telefono nel testo.
- **Affiliazione**: solo CAF UNSIC e Patronato ENASC.
- Solo fatti verificati dal sito, dal blog o da fonti ufficiali; nessun dato nuovo nel post.
- Per canale:
  | Canale | Testo | Link |
  |---|---|---|
  | Facebook | struttura fissa completa | nel **primo commento** |
  | Instagram | più breve, **3-5 hashtag** | nessuno nel testo |
  | Scheda Google | professionale, senza riempitivi | pulsante "Scopri di più" verso l'articolo |
- Indirizzo dell'articolo: `https://praticheflaiano.it/blog/<slug>` (mai `info.praticheflaiano.it`).
- Modello: `social/2027-01/testi.md`.

## 3. Immagine e video
- Solo **viola #5B3DF5 e bianco**; niente foto di persone reali, niente loghi di enti (Antonio, 31/12/2026).
- Video: Antonio in camera, pannelli di fianco a lui (mai sopra il viso), clip brevi; dopo l'export controllare che si veda bene sul telefono.
- Scheda Google: la copertina dell'articolo in `sito/public/og/`, mai quelle delle pagine servizio (`p-*.jpg`): mostrano prezzi ("gratis", "da 10 €"). Testi di esempio: `social/2027-01/google/testi.md`. `genera-og-card.py --formato quadrato` usa anche verde lime e rosa: non usarlo per Facebook e Instagram.
- Verticale 1080x1350: `node scripts/social-img.js <dati.json>` (Playwright del sistema; campi `pill`, `title`, `items`, `out`; esempio `social/2027-01/05-caregiver-roma.json`; i font Bricolage Grotesque e Inter vanno nella cartella fonts accanto allo script, ignorata da git).
- Per avere un URL pubblico copia l'immagine in `sito/public/social/` e pubblica il sito (skill `pubblica-sito`), oppure caricala nella libreria media di GHL (`ghl.md`).
- Le grafiche sono originali (Instagram premia i contenuti originali): mai immagini prese da altri.

## 4. Far approvare
Manda ad Antonio, in un unico messaggio o nel documento del piano settimanale del progetto claude.ai: giorno e ora, canale, testo completo, immagine, link. Aspetta l'ok esplicito; se chiede modifiche, rimanda la versione nuova.

## 5. Programmare e pubblicare (GHL)
- **Orario dai dati dei follower, non fisso** (Antonio, 31/12/2026). GHL non dà l'orario in cui i follower sono online: si legge in Meta Business Suite (Insights, Pubblico) dal browser. Finché non è letto, dirlo ad Antonio. Le visualizzazioni per giorno si leggono con `get-statistics` (usare i `profileId` degli account, non gli `id`).
- Con il token API (nome della variabile e dove sta: decide Antonio, mai in chat né nel repo): un post per piattaforma, così il testo si adatta. Passi in `ghl.md`.
- Senza token: caricamento CSV "formato avanzato" dal browser integrato, dove Antonio è già collegato (passi in `ghl.md`). Mai inserire password.
- Verifica: nella vista elenco dell'agenda social lo stato diventa Programmato e poi Pubblicato (Instagram impiega circa un minuto).

## 6. Archivio e resoconto
- Testi in `social/AAAA-MM-GG-social-<slug>.md` (tutti i canali in un file), immagini in `social/immagini/` (il sito non li legge).
- Resoconto ad Antonio: cosa è programmato e quando; registro dei post della scheda Google nel documento del progetto `claude/social-scheda-google-recensioni.md`.

## Trappole
- Due pagine Facebook: GHL pubblica su "Caf&patronato-Centro Pratiche Flaiano" (quella in `SOCIAL.facebook` di `sito/src/consts.ts`); l'altra va chiarita con Antonio (`vault/riferimenti/strategia-social.md`).
- I post vecchi di aprile in `social/` (Facebook e WhatsApp, in "Lei") sono superati: non usarli come modello.
- I post della scheda Google oltre i 6 mesi vengono archiviati da Google: per i temi stagionali rifalli ogni anno.
