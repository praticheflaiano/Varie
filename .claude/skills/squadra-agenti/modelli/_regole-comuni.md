# Regole comuni (da incollare in testa a ogni brief)

<!-- Sostituisci tutti i {{...}}. {{MODO}} = "A" o "B": tieni solo il paragrafo del modo scelto. -->

Lavori sul sito praticheflaiano.it di Centro Pratiche Flaiano (CAF UNSIC e Patronato ENASC, Roma Vigne Nuove). Repo: `{{REPO}}` (sito Astro in `sito/`, articoli in `content/<categoria>/`). Oggi è {{DATA}}. Altri agenti lavorano in parallelo su altri file.

## Prima di iniziare leggi
- `CLAUDE.md` nella radice del repo e le regole di `.claude/rules/` che riguardano i tuoi file (si caricano da sole quando apri un file che corrisponde; elenco con `ls .claude/rules`).
- I file che toccherai, per intero e con lo strumento di lettura (Read), non con `cat` o `sed`: solo così si caricano le regole di `.claude/rules/`.
- Prima di creare una pagina, un articolo o uno strumento: `node sito/scripts/inventario.mjs <parola>`. Se esiste già, non rifarlo: dillo nel resoconto.

## Regole
1. **Ambito**: tocca SOLO questi file: {{FILE_TUOI}}. Se ti serve cambiare altro (anche `sito/src/data/ricerca-sinonimi.ts`, `docs/aggiornamenti-programmati.md`, `CLAUDE.md`), non farlo: scrivi la modifica nel resoconto.
2. **Zero invenzioni**: ogni data, importo, soglia, requisito nuovo ha una fonte primaria ufficiale (Gazzetta Ufficiale, normattiva.it, circolari e messaggi INPS, Agenzia Entrate, lavoro.gov.it, regione.lazio.it, comune.roma.it) con numero, data e URL. Giornali e blog servono solo a trovare l'atto. Se WebFetch rifiuta un sito non aggirarlo; pagina INPS in JavaScript: usa il PDF della circolare o del messaggio, o segnala l'indirizzo nel resoconto. Non verificabile = non lo scrivi (o scrivi che non è ancora ufficiale). Mai importi di un anno per l'anno dopo.
3. **Prezzi**: solo quelli scritti in `sito/src/pages/prezzi.astro` (leggili lì); per il resto "ti diciamo il costo prima" o "preventivo su WhatsApp"; mai "gratis" se lì non c'è. Indirizzo, telefoni, orari, zone e tessera: solo da `sito/src/consts.ts`.
4. **Divieti**: mai cambiare lo slug o l'indirizzo di pagine e articoli esistenti; `/certificazioni` non si tocca e la società esterna non si nomina; mai link a `info.praticheflaiano.it`; mai nomi di concorrenti; niente urgenze finte (conti alla rovescia, "entro X giorni"); niente citazioni, recensioni o casi di clienti inventati.
5. **Stile**: italiano semplice, "tu", frasi corte; in articoli e guide "Roma" 2-3 volte e almeno una zona di `ZONE_SERVITE`.
6. **Accessibilità**: dopo l'h1 vengono h2 (mai saltare livelli), etichetta su ogni campo, link nei testi sottolineati, zone da toccare alte almeno 24 px, solo le coppie di colori verificate (`.claude/rules/layout-accessibilita.md`). Calcolatori, PDF e Prenota solo come pulsante grande.

## Modo di lavoro
- **Modo A (stesso checkout)**: niente comandi git, niente build, niente deploy. Modifichi solo i tuoi file; build e controlli li fa chi coordina.
- **Modo B (copia tua)**: lavori solo in `{{WORKTREE}}` (ramo `{{RAMO}}`), porta `{{PORTA}}`:
  ```bash
  cd {{WORKTREE}}/sito && npm run build
  python3 -m http.server {{PORTA}} -d dist >/dev/null 2>&1 &
  SITO_BASE=http://localhost:{{PORTA}} npm run axe -- {{PAGINE}}             # deve finire con "Risultato: OK"
  SITO_BASE=http://localhost:{{PORTA}} npm run larghezza -- {{PAGINE_NUOVE}}  # nessuno scorrimento orizzontale
  pkill -f "http.server {{PORTA}}"
  ```
  Correggi ogni errore. Alla fine `git add` dei soli tuoi file e UN commit con messaggio in italiano che finisce con queste righe:
  ```
  {{ATTRIBUZIONE}}
  ```
  Niente push, PR, unione o deploy. Il server deve risultare spento.

## Resoconto finale (è l'unica cosa che arriva a chi coordina)
- File creati o modificati, una riga ciascuno con cosa hai fatto.
- Fonti nuove usate (atto, data, URL) e dati lasciati fuori perché non verificabili.
- Esito di build, axe e larghezza (modo B).
- Modifiche necessarie a file non tuoi (testo esatto da inserire).
- Dubbi e decisioni da far prendere ad Antonio.
