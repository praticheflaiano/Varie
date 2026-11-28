---
paths:
  - "sito/api/_pensione/**"
  - "sito/api/stima/**"
  - "sito/api/_lib/**"
  - "sito/src/pages/stima-pensione.astro"
  - "sito/src/pages/stima-pensione/**"
  - "sito/src/components/pensione/**"
  - "sito/src/utils/estrattoInps.ts"
---
# Servizio Stima e Calcolo della pensione

Si carica quando lavori su: `/stima-pensione` (pagina, pratica, recupera, ufficio), funzioni di `sito/api/stima/`, motore di `sito/api/_pensione/`, `StimaPensioneForm.svelte`.

- Prima leggi `vault/riferimenti/stima-pensione-registro.md` (registro, il più recente in alto: ogni modifica aggiunge una riga) e `vault/procedure/06-stima-pensione.md` (come funziona, dove sta il codice).
- Prima di ogni modifica al calcolo e prima del deploy, tutte e 4 le prove: `cd sito/api/_pensione && for t in test_regole.py test_regressione.py test_pratiche.py test_estratto.py; do python3 $t || break; done`.
- Ogni errore trovato su un caso reale diventa un caso in `test_regole.py`, con dati inventati (mai quelli del cliente).
- Il motore vive in 3 posti da tenere uguali: `sito/api/_pensione/conteggi_pensione.py`, il calcolatore d'ufficio (artefatto) e la skill `conteggi-pensionistici`. Nel registro scrivi se gli altri due sono allineati.
- Le funzioni girano solo nel progetto Vercel `praticheflaiano-sito`; il sito statico le chiama all'indirizzo di `PUBLIC_STIMA_PENSIONE_API` (vuota = pagina noindex, fuori da sitemap e ricerca, invio spento).
- Variabili: solo i nomi (`sito/.env.example`), mai i valori; il segreto dell'ufficio lo ha solo Antonio.
- `sito/api/_lib/estrattoModel.ts` è usato anche dal browser (`sito/src/utils/estrattoInps.ts`): le due letture dell'estratto hanno le stesse regole, se ne cambi una cambia l'altra.
- `StimaPensioneForm.svelte` importa `test_regressione.input.json` e `test_regressione.atteso.json` (modalità prova): finiscono nel bundle pubblico, quindi solo dati inventati.
- Il prezzo scritto in `/stima-pensione` deve essere uguale a quello di `sito/src/pages/prezzi.astro`.
- Log delle funzioni su Vercel: il piano tiene solo l'ultima ora, guardali subito. GHL dietro Cloudflare: `vault/lessons/2026-11-ghl-cloudflare-user-agent.md`; cache del Blob: `vault/lessons/2026-11-vercel-blob-cache-lettura.md`.
