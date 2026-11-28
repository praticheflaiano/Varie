# Brief: articoli nuovi per praticheflaiano.it ({{DATA}})

<!-- Modo A. In testa: _regole-comuni.md con {{FILE_TUOI}} = i file .md nuovi in content/<categoria>/ e le loro copertine in sito/public/og/. -->

## Il tuo incarico
Scrivi questi articoli (uno per riga: tema, categoria, ricerca principale e varianti da Search Console se ci sono):
{{ARGOMENTI}}

## Come
- Segui la skill `scrivi-articolo` (`.claude/skills/scrivi-articolo/SKILL.md`), passi da 1 a 5, e la rule `.claude/rules/articoli.md` (frontmatter, struttura, pulsanti).
- Modello da copiare: `content/naspi-disoccupazione/2026-11-26-dimissioni-online-senza-spid-come-fare.md`.
- Se l'inventario mostra che il tema c'è già (articolo o pagina), NON scrivere un doppione: dillo nel resoconto e indica il file da rafforzare.
- File `content/<categoria>/{{DATA_ISO}}-<slug>.md`; `date` e `last_updated` = {{DATA_ISO}}; sotto il titolo "**Ultimo aggiornamento: {{DATA_TESTO}}**".
- `status: draft`: diventa `published` solo dopo la revisione indipendente dei fatti, che fa chi coordina con l'agente `revisore-fatti`.
- Copertina: `python3 sito/scripts/genera-og-card.py content/<categoria>/<file>.md` dalla radice del repo; controlla che esista `sito/public/og/<slug>.jpg`.
- Articoli correlati e link nel testo: solo indirizzi che esistono (`node sito/scripts/inventario.mjs <parola>`).

## Resoconto, per ogni articolo
- Percorso del file, slug, seo_title, numero di parole.
- Le 3-5 fonti principali (atto, data, URL) e i dati lasciati fuori.
- Voce proposta per `sito/src/data/ricerca-sinonimi.ts` (parole comuni → `/blog/<slug>`).
- Righe proposte per `docs/aggiornamenti-programmati.md` (quando controllare, cosa cambia, file, fonte) se l'articolo ha scadenze o importi annuali.
- Argomenti non pubblicabili (dati non verificabili o doppione) e perché.
