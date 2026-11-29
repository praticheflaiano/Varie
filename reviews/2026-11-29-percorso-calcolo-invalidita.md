# Report: percorso a passi del calcolo della percentuale di invalidità

- **Ramo:** `claude/percorso-invalidita-2026-11-29` → PR verso `nuova-grafica-info`. Pagina: `/calcolo-percentuale-invalidita` (indirizzo, titolo, h1, guida e tabella completa invariati).
- **Progetto e piano:** `docs/superpowers/specs/2026-11-29-calcolo-invalidita-percorso-design.md`, `docs/superpowers/plans/2026-11-29-calcolo-invalidita-percorso.md`.
- **Date:** lavoro del 29/11/2026, revisioni e correzioni del 30/11/2026.

## Cosa cambia
- **Il calcolo ha 4 passi:**
  1. per chi è: età, e se vivi a Roma o in provincia;
  2. le malattie: chat, ricerca o parti del corpo; ogni aggiunta ha un avviso e un contatore;
  3. la gravità: domande su udito, vista, diabete e fasce del DM 94/2025 a Roma;
  4. il risultato: stima, scala delle soglie, schede per la tua situazione e riepilogo per WhatsApp.
- **I file:**
  - `sito/src/data/invalidita-stati.ts`: fatti con fonte (cecità, sordità, minori, over 67, DM 94, legge 104, riforma);
  - `sito/src/lib/invalidita-percorso.ts`: la logica;
  - `sito/src/components/tools/InvaliditaPercorso.svelte`: l'interfaccia.
- **Cosa è stato tolto:** il vecchio modulo, il suo script e `InvaliditaSpiegazione.astro`.

## Prove (30/11/2026, sull'ultimo commit)
- `npm run build`: verde, con `controllaStati()` e `controllaPercorso()` all'import.
- `npm run axe -- /calcolo-percentuale-invalidita`: OK a 390 e 1366 px (wcag2a, 2aa, 21aa, 22aa, best-practice).
- `npm run larghezza`: nessuno scorrimento orizzontale a 1920 px.
- **Playwright**, 3 giri a 390 e 1366 px, axe con wcag22aa a ogni passo: 0 violazioni e nessun errore JavaScript. Percorsi:
  - A: adulto di Roma con infarto, diabete di tipo 2 e protesi;
  - B: minore sordo e cieco da un occhio;
  - C: over 67 con tumore al seno;
  - D: adulto fuori Roma, la stessa voce aggiunta da "Sfoglia" e dalla ricerca, senza doppioni;
  - E: chat in errore 502, con messaggio chiaro e "Sfoglia" che funziona ancora;
  - X: testo di 600 caratteri con emoji e HTML, tagliato a 600 e mai interpretato come HTML.
  - La chat ha usato la funzione di produzione.
- **Banner dei cookie:** alla prima visita l'avviso "Aggiunta/Tolta" e la barra restano sopra il banner, e anche dopo "Rifiuta".
- **Prova della logica** (bundle esbuild fuori dal repo):
  - la cecità civile esce dal conto;
  - avvertenza per lo stesso apparato;
  - voci fino al 10% a larghezza 0;
  - minore sordo con 60 dB;
  - WhatsApp senza dati personali e senza percentuale per minori e over 67.

## Revisioni
- **Revisione del codice di tutto il ramo:** "pronto con correzioni", con 4 punti importanti, tutti corretti:
  1. la percentuale della vista accanto allo stato di cecità: ora la cecità civile si valuta a parte, come dice la L. 118/1971 art. 2;
  2. l'avvertenza sulle malattie dello stesso apparato, che era sparita;
  3. due indirizzi Normattiva con il mese sbagliato;
  4. axe con le regole WCAG 2.2.
  - Corretti anche quasi tutti i punti minori: testi della pagina, tasti spenti mentre la chat risponde, fuoco al passo 3, `noscript`, WhatsApp e altri. Quelli lasciati per dopo sono in fondo.
- **Revisione indipendente dei fatti:** `reviews/2026-11-30-fatti-percorso-calcolo-invalidita.md`. Ha trovato 3 errori e 15 testi da rendere più precisi, tutti corretti.
- **Ri-revisione delle correzioni:** tutti i punti risolti, nessun problema nuovo.

## Decisioni prese durante il lavoro
- **Cecità civile:** la voce della vista che porta alla cecità non entra nella percentuale. Le altre malattie restano nel conto, e la scala avvisa che per la cecità valgono le prestazioni della sua scheda.
- **Domande del DM 94** (diabete, autismo, sclerosi multipla): solo per gli adulti di Roma. Sotto la domanda su Roma c'è una frase per chi vive in un'altra provincia dove la riforma è già partita.
- **Guida:** è cambiata una sola frase, quella sull'udito "non nel calcolatore", che era diventata falsa.
- **Fonti:** una per atto. Fanno eccezione il D.Lgs. 509/1988 (atto intero più l'art. 5) e il msg INPS 1750 (notizia più PDF).

## Punti aperti
- **Regolamento dell'art. 12, c. 1, del D.Lgs. 62/2024:** il termine per adottarlo era il 30/11/2026, ma il 30/11 non risultava uscito. Quando esce, il DM 94 non vale più e vanno rifatte le schede DM 94 e le domande del passo 3. Il controllo è già programmato per il 2/12/2026 (`docs/aggiornamenti-programmati.md`).
- **Associazioni nominate nella scheda over 70** (ANMIC, ENS, UIC, ANFFAS): sono lì perché le cita il msg INPS 1750. Decide Antonio se tenerle.
- **Errore axe "target-size":** in un test fatto a mano è comparso una volta, con la pagina scrollata in modo che la barra fissa copra in parte una card di "Parti del corpo". Non compare nei controlli né nei percorsi; da tenere d'occhio.
- **Ritocchi lasciati per dopo:**
  - un esempio della chat finito in errore sparisce invece di restare da riprovare;
  - il testo "Aggiunta" nelle righe di ricerca non dice "tocca per togliere";
  - nessuna animazione quando sale il pulsante WhatsApp.

## Appendice: tutte le decisioni prese durante il lavoro (dal registro)
Ogni riga dice la decisione, il perché e cosa costa se è sbagliata.

- `diabete-tipo` (e le domande dm94:*) si chiedono solo se DM94 contiene la malattia; il test T2 diventa condizionale su DM94 — perché lo spec dice che i dati non verificati non vanno online — costo se sbagliato: una domanda in meno a Roma.
- nel test T2 il caso "ginocchio" diventa `proposteDaChat(vuota, "mi fa male l'orecchio")` → contiene udito, e `"ginocchio"` → nessuna — perché il test originale non verifica niente — costo: nessuno.
- T6 (guide) in un worktree separato, in parallelo a T3 dopo che T1 è chiuso — perché è un altro ramo e un'altra PR, niente conflitti — costo: nessuno.
- implementatori del ramo principale in sequenza (regola della skill), nonostante la preferenza di Antonio per squadre parallele: il parallelo resta su T6.
- mappa codici chat → `c:<condizione>` se condizioneDi esiste (anche cecita-mono 5005-5008); 5031 → "vista"; altri → `v:<codice>`. Stati cecità: da "vista" (occhio migliore ≤1/20 → parziale; vista-luce=si → assoluto), da c:cecita-mono=5008 → parziale, da v:5004 (cecità binoculare) → assoluto — perché il piano diceva "5001-5008 → vista" ma 5005-5008 hanno già una condizione e 5001-5003 non sono cecità — costo se sbagliato: scheda cecità mostrata/omessa in casi limite.
- autismo DM94 = una domanda con le combinazioni DSM×Vineland come opzioni (fasce del file) — perché il file ha già le combinazioni — costo: domanda lunga.
- entrano nel giro di correzione anche (a) testo della domanda vista che mostra gli id interni "vista-dx e vista-sx" — testo per l'utente, il compito 3 lo mostra tale e quale; (b) gradino 74 (assegno, a=99) "raggiunta" quando min=100 — fuorviante: serve stato "superata" (StatoSoglia + "superata") quando min > a di tutte le voci del gradino — perché lo spec chiede soglie chiare e niente informazioni sbagliate — costo: un valore in più nel tipo per il compito 3.
- il compito 3 monta anche il componente nella pagina (slot tool + rimozione del vecchio blocco e dello script) per poterlo provare; il compito 4 resta per testi della pagina, FAQ, fonti, conoscenza e inventario — perché il componente non si prova senza montarlo — costo: compito 4 più piccolo.
- nel giro di correzione del compito 3: prop `chatAttiva` (da CHAT_ATTIVA della pagina) che nasconde la chat e lascia ricerca e parti del corpo — perché l'interruttore è documentato e serve a spegnere i costi — costo: poco codice. Riga DM94 del conto: correggere il testo nel modulo logico (file del compito 2) nello stesso giro.
- nel giro 1 anche chatAttiva, testo riga DM94 e righe casella ≥44 px (vincolo globale).
- il compito 4 applica anche i minori parcheggiati del compito 1 (F.msg1750 → notizia INPS ufficiale in invalidita-stati.ts e in verifica-2026-11-29.md; INFO.legge104 "sostegno intensivo" nelle province della riforma e in tutta Italia dal 1/1/2027; ETA_OLTRE67[0] spiega il 65) — perché toccano testi che vanno online con questa PR — costo: compito 4 un po' più grande.
- compito 5 diviso in tre posti in parallelo (tester sonnet per passi 1-2, revisore-fatti opus per passo 3, revisione finale opus per passo 4), tutti in sola lettura; un solo giro di correzioni dopo, con tutti i risultati insieme — perché sono indipendenti e Antonio preferisce squadre parallele — costo: la revisione finale non vede le correzioni dei fatti (le vede la ri-revisione del giro).
- cecità civile fuori dal conto della percentuale (I1) — perché L. 118/1971 art. 2 esclude i ciechi dagli invalidi civili e lo dicono sia la revisione del codice sia quella dei fatti — costo se sbagliato: chi ha cecità e altre malattie vede una stima più bassa.
- cambia una frase della guida (:109, udito "non è nel calcolatore") nonostante il vincolo "guida uguale" — perché oggi è falsa — costo: nessuno per la SEO.
- M4 con una frase sotto la domanda su Roma ("altre province della riforma: stesse regole, rispondi Sì") — perché la scheda domanda-fuori è già condizionale e le regole della sperimentazione sono le stesse — costo: nel riepilogo WhatsApp uno di Milano risulta "Roma".
- si lasciano M10, M11, bug 2 del tester (testo "Aggiunta" nelle righe), controllaStati debole, oggetti condivisi, animazione WhatsApp — perché sono ritocchi senza effetto sui risultati — costo: piccola incoerenza di testo tra scheda della chat e righe.
- rimesso tra le fonti della pagina il D.Lgs. 509/1988 artt. 5 e 6 (atto intero, data giusta) — perché la guida lo cita e il doppione vero era l'URN sbagliato, ora corretto — commit b420998 del controllore, coperto dalla ri-revisione — costo: due righe per lo stesso atto (atto intero + art. 5).
- attribuzione "Sonnet 5.5" nei commit a5def54 e ae53cf7 lasciata — è il modello che li ha scritti; niente force push sul ramo — costo: nessuno.
