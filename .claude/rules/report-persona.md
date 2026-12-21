---
paths:
  - "sito/api/_report/**"
  - "sito/api/report/**"
  - "sito/src/pages/riservata/**"
  - "sito/api/_documenti/**"
  - "sito/api/documenti/**"
  - "sito/src/pages/visure-catastali.astro"
  - "sito/src/pages/visure-catastali/**"
  - "sito/src/components/documenti/**"
  - "sito/src/pages/documenti-online/**"
  - "sito/src/data/documenti-online.ts"
---
# Area riservata: documenti Openapi (Report persona)

Si carica quando lavori su: `/riservata/report-persona`, funzioni di `sito/api/report/`, logica di `sito/api/_report/`, documenti online (`/visure-catastali`, `sito/api/_documenti/`, `sito/api/documenti/`).

- Procedura e decisioni di Antonio (12/11/2026): `vault/procedure/07-report-persona.md`.
- Pagina a uso interno del titolare, non un servizio venduto: accesso solo con password, `noindex`, `data-pagefind-ignore`, fuori dalla sitemap.
- L'header `X-Robots-Tag` di `/riservata` sta solo in `sito/vercel.json` (anteprime): in produzione conta il `noindex` della pagina, non toglierlo.
- Funzioni nel progetto Vercel `praticheflaiano-sito`, come la stima pensione; il cron di `avviso.py` è in `sito/vercel.json`.
- Catalogo e prezzi dei documenti si leggono da Openapi (`GET /documents`): non scriverli nel codice.
- Report standard senza loghi; archivio Vercel 12 mesi, poi cancellazione automatica; contatto CRM cercato per codice fiscale e per nome.
- Prove: `python3 -m pytest sito/api/_report/test_report.py` (Openapi e GHL finti).
- Documenti online venduti dal sito (`/visure-catastali` 19/12/2026, catalogo `/documenti-online` con una pagina per documento 20/12/2026, richieste di Antonio; testi in `sito/src/data/documenti-online.ts`): `vault/procedure/09-documenti-online.md`. IN PROVA: niente ordini in produzione senza `DOCUMENTI_ATTIVO=1` (progetto `praticheflaiano-sito`) e pagina noindex senza `PUBLIC_DOCUMENTI_ATTIVO=1` (progetto `info-praticheflaiano`); si accendono dopo l'ok di Antonio su condizioni e privacy (per Openapi non servono altre autorizzazioni, Antonio 21/12/2026); menu e piè di pagina seguono la stessa variabile (`VOCI_DOCUMENTI_ONLINE` in `sito/src/consts.ts`). Prezzi: `PREZZI`, `NOMI` e `UFFICIO` (prezzi in ufficio, con e senza tessera; Antonio 21/12/2026) di `sito/api/_documenti/ordini.py`, fonte unica anche per le pagine e per /prezzi (letti da `sito/src/data/prezzi-documenti.ts`) e uguali ai prezzi GHL (`controllo_prezzi_ghl`); non scriverli a mano altrove. Prove: `python3 -m pytest sito/api/_documenti/test_ordini.py`.
- Variabili (`OPENAPI_TOKEN`, `GHL_API_TOKEN`, `REPORT_PERSONA_PASSWORD`, `BLOB_READ_WRITE_TOKEN`): solo i nomi, mai i valori.
