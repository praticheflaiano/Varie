---
paths:
  - "social/**"
  - "scripts/social-img.js"
---
# Post social

Si carica quando lavori su: testi e immagini dei post in `social/`, `scripts/social-img.js`.

- Procedura: skill `post-social`. Dati e scelte di fondo: `vault/riferimenti/strategia-social.md` (da rivedere ogni 2-3 mesi).
- Regole di Antonio del 31/12/2026 (argomento locale con cifra, struttura fissa, link nel primo commento, niente prezzi né telefono, viola e bianco, nessun post senza ok sul testo esatto, Instagram lo pubblica lui): stanno nella skill `post-social`, leggila prima di scrivere.
- Canali: pagina Facebook, Instagram, scheda Google, pubblicati tramite GHL (API o caricamento CSV). Un solo argomento al giorno: prima controlla i giorni già occupati nell'agenda social.
- Testo: solo dati già verificati in un articolo pubblicato o in fonti ufficiali; "tu".
- Google: pulsante verso l'articolo. Modello dei testi: `social/2027-01/testi.md`.
- Immagini Facebook e Instagram: `node scripts/social-img.js <dati.json>` (1080x1350, solo viola e bianco, Playwright; i font stanno in una cartella ignorata da git). Per avere un URL pubblico copiale in `sito/public/social/` e pubblica il sito.
- I file di `social/` sono un archivio: il sito non li legge. I post di aprile (Facebook e WhatsApp, in "Lei") sono superati.
- Il token GHL non va mai nel repo né in chat.
