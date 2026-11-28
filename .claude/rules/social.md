---
paths:
  - "social/**"
  - "scripts/social-img.js"
---
# Post social

Si carica quando lavori su: testi e immagini dei post in `social/`, `scripts/social-img.js`.

- Procedura: skill `post-social`. Dati e scelte di fondo: `vault/riferimenti/strategia-social.md` (da rivedere ogni 2-3 mesi).
- Post Facebook e Instagram: mai pubblicati né programmati senza l'ok esplicito di Antonio su testo e immagine. Post della scheda Google: si pubblicano appena pronti, senza ok (decisione di Antonio, 14/11/2026).
- Canali: pagina Facebook, Instagram, scheda Google, pubblicati tramite GHL (API o caricamento CSV). Un solo argomento al giorno: prima controlla i giorni già occupati nell'agenda social.
- Testo: solo dati già verificati in un articolo pubblicato; "tu"; prezzi solo quelli di `sito/src/pages/prezzi.astro`.
- Google: niente numero di telefono nel testo. Instagram: il link non è cliccabile, scrivi "praticheflaiano.it, sezione Blog". Facebook: il link va nel primo commento.
- Immagini: `python3 sito/scripts/genera-og-card.py <articolo.md> --formato quadrato|google --testo "..."` (scrive in `social/immagini/`) oppure `node scripts/social-img.js <dati.json>` (1080x1350, Playwright; i font stanno in una cartella ignorata da git). Per avere un URL pubblico copiale in `sito/public/social/` e pubblica il sito.
- I file di `social/` sono un archivio: il sito non li legge. I post di aprile (Facebook e WhatsApp, in "Lei") sono superati.
- Il token GHL non va mai nel repo né in chat.
