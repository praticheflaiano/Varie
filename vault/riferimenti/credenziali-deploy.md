---
title: "Riferimento: credenziali e variabili (solo nomi, nessun segreto)"
type: riferimento
tags: [deploy, vercel, credenziali, variabili]
created: 2026-04-28
updated: 2026-11-28
---

# Credenziali e variabili d'ambiente (solo nomi)

Riscritto il 28/11/2026. Regole: nessun token, password o chiave in chat, nel repo (è pubblico) o nei documenti; qui solo i NOMI delle variabili e dove si impostano. Antonio non scrive token in chat: il posto sicuro da cui Claude potrà leggerli lo decide lui; finché non c'è, si lavora senza token (Vercel e GitHub tramite i loro collegamenti, GHL con il caricamento CSV dal browser).

## Accessi che non richiedono token in chat
- GitHub: `gh` già configurato nella sessione (repo `praticheflaiano/Varie`; il portale `praticheflaiano/domande-disoccupazione-web` si aggiunge alla sessione, non con un token personale).
- Vercel: collegamento Vercel della sessione (team `team_3d3wtSuFBvCDAPeG2qcEO8sx`). Deploy di produzione: skill `pubblica-sito`.
- Search Console, Bing, GHL dal browser integrato, dove Antonio è già collegato: mai inserire password.

## Dove si impostano le variabili (Vercel → progetto → Settings → Environment Variables)
- Progetto `praticheflaiano-sito` (funzioni di `sito/api`): i segreti delle funzioni.
- Progetto `info-praticheflaiano` (sito statico di produzione): solo variabili lette in build (`PUBLIC_*`, `SHOW_DRAFTS`).
- Elenco dei nomi già impostati: Vercel MCP `filter_project_envs` (mostra i nomi, non serve leggere i valori). Esempio con i nomi in locale: `sito/.env.example`.

## Nomi delle variabili lette dal codice
| Uso | Variabili |
|---|---|
| Build del sito | `PUBLIC_SITE_URL`, `SHOW_DRAFTS` (in produzione `false`), `PUBLIC_STIMA_PENSIONE_API` (indirizzo delle funzioni della stima pensione) |
| Stima pensione (`sito/api/stima/`) | `STIMA_PENSIONE_TOKEN`, `ANTHROPIC_API_KEY`, `OPENROUTER_API_KEY`, `STIMA_PENSIONE_ATTIVA`, `STIMA_LINK_PAGAMENTO`, `STIMA_LINK_CONSULENZA`; facoltative `STIMA_PENSIONE_MODELLO`, `STIMA_PENSIONE_MODEL`, `STIMA_PENSIONE_PDF_ENGINE` |
| Archivio (Vercel Blob privato) | `BLOB_STORE_ID`, `BLOB_READ_WRITE_TOKEN` (le aggiunge Vercel collegando lo store) |
| GHL (contatti, pipeline, allegati) | `GHL_API_TOKEN`, `GHL_LOCATION_ID`, `GHL_PIPELINE`, `GHL_API_BASE` |
| Report persona (`sito/api/report/`) | `REPORT_PERSONA_PASSWORD`, `OPENAPI_TOKEN`, `OPENAPI_RISK_TOKEN`, `OPENAPI_PROVA` e gli indirizzi `OPENAPI_*_BASE` |

Procedure dei due servizi: `vault/procedure/06-stima-pensione.md`, `vault/procedure/07-report-persona.md`. Le variabili `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL` dell'esempio non sono usate (il modulo contatti non esiste).
Un token finito per errore in un file o in chat: avvisa Antonio subito perché lo revochi e lo rigeneri.
