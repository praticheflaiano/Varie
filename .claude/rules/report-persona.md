---
paths:
  - "sito/api/_report/**"
  - "sito/api/report/**"
  - "sito/src/pages/riservata/**"
---
# Area riservata: documenti Openapi (Report persona)

Si carica quando lavori su: `/riservata/report-persona`, funzioni di `sito/api/report/`, logica di `sito/api/_report/`.

- Procedura e decisioni di Antonio (12/11/2026): `vault/procedure/07-report-persona.md`.
- Pagina a uso interno del titolare, non un servizio venduto: accesso solo con password, `noindex`, `data-pagefind-ignore`, fuori dalla sitemap.
- L'header `X-Robots-Tag` di `/riservata` sta solo in `sito/vercel.json` (anteprime): in produzione conta il `noindex` della pagina, non toglierlo.
- Funzioni nel progetto Vercel `praticheflaiano-sito`, come la stima pensione; il cron di `avviso.py` è in `sito/vercel.json`.
- Catalogo e prezzi dei documenti si leggono da Openapi (`GET /documents`): non scriverli nel codice.
- Report standard senza loghi; archivio Vercel 12 mesi, poi cancellazione automatica; contatto CRM cercato per codice fiscale e per nome.
- Prove: `python3 -m pytest sito/api/_report/test_report.py` (Openapi e GHL finti).
- Variabili (`OPENAPI_TOKEN`, `GHL_API_TOKEN`, `REPORT_PERSONA_PASSWORD`, `BLOB_READ_WRITE_TOKEN`): solo i nomi, mai i valori.
