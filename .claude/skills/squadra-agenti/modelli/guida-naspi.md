# Brief: trasferire la guida "{{VECCHIA_GUIDA}}" dal portale a praticheflaiano.it ({{DATA}})

<!-- Modo A. In testa: _regole-comuni.md con {{FILE_TUOI}} = sito/src/pages/naspi/{{SLUG}}.astro e sito/public/og/naspi-{{SLUG}}.jpg. -->

Dal 25/11/2026 le guide NASpI si spostano dal vecchio portale domandedisoccupazione.it su praticheflaiano.it, una alla volta, **solo dopo la verifica sulle fonti ufficiali**. Il testo vecchio è una traccia degli argomenti, non una fonte: la guida al ricorso aveva errori gravi.

## Da leggere
- La vecchia guida, solo lettura: `{{PORTALE}}/src/pages/guida/{{VECCHIA_GUIDA}}.astro` (copia del repo `praticheflaiano/domande-disoccupazione-web`).
- La rule `.claude/rules/naspi.md` (si carica quando apri i file NASpI).
- Modello da copiare: `sito/src/pages/naspi/ricorso.astro` (commento in testa con le fonti verificate, `faq`, `sources` con URL, slot `intro` per "In breve", h2, sezione servizio, pulsanti `cta-tool`); vedi anche `sito/src/pages/naspi/domanda.astro` e le props di `sito/src/layouts/NaspiGuideLayout.astro`.

## Cosa fare
1. Elenca gli argomenti e le ricerche a cui risponde la vecchia guida.
2. Verifica OGNI dato (giorni, importi, percentuali, obblighi, moduli, sanzioni) su fonti ufficiali; norme di partenza nella rule NASpI. Dato non verificabile: toglilo o scrivi che l'INPS non lo indica.
3. Scrivi `sito/src/pages/naspi/{{SLUG}}.astro` con `NaspiGuideLayout`: title ≤65 caratteri che inizia con la ricerca principale; description 120-155 con "Roma" e la risposta chiave; `updated` e `published` = {{DATA_ISO}}; `image` = `/og/naspi-{{SLUG}}.jpg`; `related` solo con slug esistenti in `content/naspi-disoccupazione/`; `sources` con URL; `faq` 5-7 domande reali con risposta di 1-2 frasi.
4. "In breve" con 4-5 punti; h2 scritti come domande; prima frase di ogni h2 = risposta diretta; sezione "Come ti aiuta il Centro Pratiche Flaiano a Roma"; link alle altre guide (`/naspi/domanda`, `/naspi/ricorso`, `/calcolo-naspi`, `/anticipo-naspi`, `/siisl`, `/dimissioni-online`) quando servono; calcolatori solo come pulsante `cta-tool` (markup come in `ricorso.astro`).
5. Copertina: file temporaneo nella cartella di lavoro temporanea (fuori dal repo) con frontmatter `slug: naspi-{{SLUG}}`, `title: <h1>`, `category: naspi-disoccupazione`, `type: guida`; dalla radice del repo `python3 sito/scripts/genera-og-card.py <quel file>`; controlla `sito/public/og/naspi-{{SLUG}}.jpg`.
6. NON toccare `sito/src/components/blog/PortaleNaspi.astro` né i `vercel.json` (rimandi): li aggiorna chi coordina.

## Resoconto
File creati, fonti verificate (atto, data, URL), dati della vecchia guida sbagliati o non verificabili (tolti o corretti, con il motivo), indirizzo vecchio → nuovo per il rimando 308, dubbi per Antonio.
