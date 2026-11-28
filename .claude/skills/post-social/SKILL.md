---
name: post-social
description: Usa quando devi preparare, far approvare o pubblicare post per la pagina Facebook, Instagram o la scheda Google di Centro Pratiche Flaiano (da un articolo o una pagina del sito, dal radar delle novità o per il piano settimanale), con testi, immagini e programmazione tramite GHL.
---

# Post social (Facebook, Instagram, scheda Google)

Dettagli tecnici di GHL (API e caricamento CSV): `.claude/skills/post-social/ghl.md`. Dati e scelte di fondo: `vault/riferimenti/strategia-social.md` (da rivedere ogni 2-3 mesi).

## Regola di approvazione
- **Facebook e Instagram**: si pubblicano solo dopo l'ok esplicito di Antonio su testo e immagine. Di solito riceve il piano della settimana e lo approva in blocco.
- **Scheda Google**: i post si pubblicano appena pronti, senza aspettare l'ok (stessi controlli sui fatti).
- Nessun post su un articolo che non è ancora online (`status: published` o `ready`, deploy fatto).

## 1. Scegliere
- Un solo argomento al giorno: prima guarda i giorni già occupati nell'agenda social di GHL.
- Prima scelta: la notizia calda del giorno (scadenze, date dei pagamenti, novità INPS); a inizio mese un riepilogo di bonus e scadenze del mese.
- Ritmo: 3-4 post a settimana su Facebook e Instagram.

## 2. Scrivere
- Solo dati già verificati e pubblicati nell'articolo o nella pagina del sito, con lo stesso anno e la stessa fonte; nessun dato nuovo.
- "tu", frasi corte, una domanda per invitare ai commenti; niente toni allarmistici, niente urgenze finte, niente promesse di risultato, niente concorrenti.
- Prezzi solo quelli di `sito/src/pages/prezzi.astro`; contatti e orari solo da `sito/src/consts.ts`.
- Per canale:
  | Canale | Testo | Link |
  |---|---|---|
  | Facebook | il contenuto sta nel post (utile anche senza aprire il link) | nel **primo commento** |
  | Instagram | breve; caroselli quando servono più passaggi | non cliccabile: "praticheflaiano.it, sezione Blog" |
  | Scheda Google | professionale, senza riempitivi; **niente numero di telefono** (il post può essere rifiutato) | pulsante "Scopri di più" verso l'articolo |
- Indirizzo dell'articolo: `https://praticheflaiano.it/blog/<slug>` (mai `info.praticheflaiano.it`).

## 3. Immagine
- Quadrata o per Google, stile delle copertine del sito: `python3 sito/scripts/genera-og-card.py content/<categoria>/<file>.md --formato quadrato --testo "<testo breve>"` (o `--formato google`) → `social/immagini/<slug>-<formato>.jpg`.
- Verticale 1080x1350: `node scripts/social-img.js <dati.json>` (Playwright del sistema; esempio di dati `social/2026-11-10-bonus-mamme-immagine.json`; i font Bricolage Grotesque e Inter vanno nella cartella fonts accanto allo script, ignorata da git).
- Per avere un URL pubblico copia l'immagine in `sito/public/social/` e pubblica il sito (skill `pubblica-sito`), oppure caricala nella libreria media di GHL (`ghl.md`).
- Le grafiche sono originali (Instagram premia i contenuti originali): mai immagini prese da altri.

## 4. Far approvare (Facebook e Instagram)
Manda ad Antonio, in un unico messaggio o nel documento del piano settimanale del progetto claude.ai: giorno e ora, canale, testo completo, immagine, link. Aspetta l'ok esplicito; se chiede modifiche, rimanda la versione nuova.

## 5. Programmare e pubblicare (GHL)
- Orari (feriali): Facebook 9:00-11:00; Instagram 18:00-21:00; scheda Google appena pronto.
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
