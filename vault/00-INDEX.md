---
title: "Indice della conoscenza - Centro Pratiche Flaiano"
type: moc
tags: [index, moc]
created: 2026-04-28
updated: 2026-11-28
---

# Indice della conoscenza (struttura dal 28/11/2026)

Il vault non si legge più per primo: le regole arrivano da sole. Dove sta cosa:

| Livello | Dove | Quando si carica |
|---|---|---|
| Regole d'oro, comandi, mappa | `CLAUDE.md` | sempre |
| Regole per cartella | `.claude/rules/*.md` (elenco: `ls .claude/rules`) | da sole, quando si apre un file dei loro `paths` |
| Procedure lunghe | skill in `.claude/skills/` | su richiesta o quando il compito corrisponde alla `description` |
| Agenti | `.claude/agents/revisore-fatti.md` | revisione indipendente dei fatti (sola lettura) |
| Elenchi generati | `docs/inventario-sito.md` (pagine, calcolatori, articoli), `docs/mappa-codice.md` (a cosa serve ogni file) | si cercano con `node sito/scripts/inventario.mjs <parola>` e `node sito/scripts/mappa-codice.mjs <parola>` |
| Dati che scadono | `docs/aggiornamenti-programmati.md` | controllo di inizio mese |
| Parole interne | `docs/glossario.md` | quando un termine non è chiaro |
| Riferimento lungo per gli articoli | `docs/regole-contenuto.md` (sezioni 4-bis e 4-ter) | dalla skill `scrivi-articolo` |
| Stato dei lavori e decisioni con data | documenti del progetto claude.ai (`claude/stato-attuale.md`, `claude/decisioni-antonio.md`…) | sessioni di claude.ai e attività programmate |

## Skill
| Skill | Per cosa |
|---|---|
| `scrivi-articolo` | scrivere o aggiornare un articolo, revisione dei fatti |
| `pubblica-sito` | controlli, PR, deploy di produzione, IndexNow, Search Console |
| `domande-persone` | dati di Search Console → risposte sul sito, "Le domande del momento" |
| `squadra-agenti` | lavoro in parallelo con più agenti, modelli dei brief |
| `post-social` | post Facebook, Instagram, scheda Google tramite GHL |
| `aggiorna-conoscenza` | dove e come scrivere regole, procedure, lessons, dati |

## Cosa resta nel vault
- **Procedure di servizi** (riferimento lungo): `vault/procedure/06-stima-pensione.md` con il registro `vault/riferimenti/stima-pensione-registro.md` (leggere per primo); `vault/procedure/07-report-persona.md`; `vault/procedure/03-redesign-frontend.md` (cambiare colori, font, componenti).
- **Procedure spostate in skill** (file di 3-5 righe con il rimando): 01, 02, 04, 05, 06-post-social, 08.
- **Riferimenti**: `vault/riferimenti/vercel-produzione/` (file di produzione e LEGGIMI), `vault/riferimenti/credenziali-deploy.md` (solo nomi delle variabili), `vault/riferimenti/strategia-social.md`, `vault/riferimenti/naspi-mappa-codici-importi.md` (codici UNILAV da riverificare).
- **Lessons** (`vault/lessons/`): controllare l'inventario prima di creare; le regole per cartella si caricano solo con Read; Vercel Blob letto dalla cache; user-agent bloccato da Cloudflare su GHL; artefatti senza download esterni; due agenti sullo stesso file; agente in timeout; licenze delle skill di terzi; Vercel rootDirectory e protezione SSO (solo `praticheflaiano-sito`); pacchetto di Claude Design.
- **Modello di lesson**: `vault/template/lesson-template.md`.
- **Archivio** (`vault/archivio/`): file superati, da non usare (vedi il suo LEGGIMI).

## Convenzioni
- Nomi: `procedure/NN-titolo.md`, `lessons/AAAA-MM-titolo.md`, `riferimenti/titolo.md`.
- Nei file nuovi percorsi tra backtick relativi alla radice del repo (non wikilink `[[...]]`): li controlla `node sito/scripts/controllo-conoscenza.mjs`.
- Niente segreti né dati di clienti: il repo è pubblico.
