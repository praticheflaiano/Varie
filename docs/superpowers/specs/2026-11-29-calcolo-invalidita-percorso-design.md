# Calcolo invalidità: percorso a 4 passi (progetto, 29/11/2026)

## Perché
Antonio, 29/11/2026, 22:10, sul calcolatore `/calcolo-percentuale-invalidita` dopo la PR #129:
- "troppo difficile da navigare con troppe voci";
- "quando aggiungi qualche patologia non c'è feedback";
- "stile wizard, io inizierei proprio con il metodo della chat e migliori spiegazioni e grafica interattiva".

Misure sul sito del 29/11, a 390 px:
- la pagina è alta 21.794 px;
- ci sono 18 parti del corpo e 99 domande aperte una sotto l'altra;
- dopo "Aggiungi" la conferma compare 3.295 px più in basso, fuori dallo schermo.

Il prototipo cliccabile è l'artifact Design "Prototipo calcolo invalidità a passi". È stato provato su 4 percorsi: errori e correzioni sono nel documento di progetto claude.ai "prototipo-calcolo-invalidita-2026-11-29". Antonio lo ha approvato il 29/11 alle 22:32.

Nello stesso percorso entrano i risultati della ricerca del 29/11 su quando c'è o non c'è invalidità, cecità, sordità e 104 (documento claude.ai "ricerca-casi-invalidita-104-2026-11-29"). Antonio ha scelto di includere:
- cecità e sordità civile;
- il decreto 94/2025 per Roma;
- la 104 e i casi esclusi;
- 4 guide nuove, in una PR separata.

## Obiettivi
1. Il calcolatore diventa un percorso a 4 passi: **Per chi è → Malattie → Gravità → Risultato**. Il primo modo di inserire le malattie è la chat.
2. Ogni aggiunta si vede subito:
   - la scheda diventa verde con ✓;
   - compare un avviso in basso;
   - il contatore nella barra fissa sale e si apre per togliere una malattia.
3. Una domanda alla volta, con "Cosa vuol dire" (semplice) e "Cosa guarda la commissione" (medico).
4. Il risultato si capisce a colpo d'occhio:
   - barra 0-100 con le soglie;
   - scala delle soglie da toccare, con "Ci arrivi", "Solo con il valore più alto" o "Mancano N punti";
   - conto spiegato con una barra a colori.
5. Il percorso dice anche quello che la percentuale non dice:
   - minori e persone oltre i 67 anni;
   - cecità civile e sordità civile;
   - il decreto 94 a Roma;
   - la 104 e quando l'invalidità non c'è.

## Non obiettivi
- Nessuna stima per la 104: la legge non dà numeri.
- Nessuna percentuale per l'udito, perché la tabella della Gazzetta è un'immagine. Si dice solo se può esserci la sordità civile.
- Nessun salvataggio dei dati della persona.
- La funzione della chat sul portale non cambia: la pagina riusa quella di adesso.

## Cosa non deve succedere
- **Indirizzo e posizioni su Google:** l'indirizzo, il titolo e la guida sotto il calcolatore restano. In particolare resta la "Tabella delle percentuali di invalidità per apparato" con tutte le voci.
- **Zero invenzioni:** soglie, importi e criteri solo da fonti verificate. Cecità, sordità e decreto 94 vanno verificati sul testo prima di andare online (compito 1).
- **Nessun numero dalla chat:** l'AI non dà percentuali, come oggi.

## Vincoli
- Astro 5 + Svelte 5 (`client:load`) nello slot `tool` di `ToolGuideLayout`. Stile del sito: viola `#5B3DF5`, blu notte `#14142B`, lime `#D4FF4F`, Inter, titoli in Bricolage Grotesque.
- Accessibilità come in `CLAUDE.md`:
  - `npm run axe` con 0 errori a 390 e 1366 px;
  - tasti di almeno 44 px;
  - radio veri per le risposte;
  - `aria-live` per gli avvisi;
  - fuoco sul titolo del passo quando il passo cambia.
- Dati e regole già verificati, da riusare senza copiarli:
  - `sito/src/lib/invalidita.ts`: `stima`, `VOCI`, `VISUS_*`;
  - `sito/src/lib/invalidita-guida.ts` e `sito/src/data/invalidita-guida-dati.ts`: aree, condizioni, nomi semplici, spiegazioni, cosa portare, ricerca;
  - `sito/src/lib/invalidita-benefici.ts`: soglie e importi 2026;
  - `sito/src/lib/invalidita-chat.ts`: chat.
- Prezzi solo da `/prezzi`. Contatti da `sito/src/consts.ts`.

## Approcci considerati
- **A. Percorso a passi nella stessa pagina, come componente Svelte (scelto).** Tiene indirizzo e guida, riusa la logica esistente, ha uno stato chiaro tra i passi.
- **B. Pagina nuova solo per il percorso.** Scartata: divide le posizioni su Google e duplica i contenuti.
- **C. Correggere solo la conferma e accorciare la lista.** Scartata: non risolve "troppe voci" e non è il percorso a passi chiesto.

## Come funziona

### Passo 1, per chi è
- Età: meno di 18, da 18 a 67, più di 67.
- "Vive a Roma o in provincia?": sì o no.
- "Inizia" si accende solo con le due risposte.

### Passo 2, malattie
**Chat in cima.** Ha 6 esempi da toccare. Usa `chiediVoci`, con `CHAT_AVVISO` e il contatore dei caratteri.

**Dalla risposta della chat alle schede.**
- Per ogni codice proposto, `condizioneDi(codice)` dà la condizione: la scheda è quella della condizione e la risposta del passo 3 parte già scelta con quel codice.
- Un codice senza condizione diventa una scheda della voce singola.
- Due proposte della stessa parte del corpo mostrano la nota "di solito ne basta una".

**Udito.** La chat non ha voci per l'udito. La scheda "Perdita dell'udito" si aggiunge quando il testo della persona contiene parole sull'udito: sord*, udito, orecch*, apparecchio acustico.

**"Preferisci scegliere da solo?"**
- Ricerca per nome con `cercaGuidata`.
- Le 18 parti del corpo: tocchi una parte e si aprono solo le sue condizioni e voci singole, ognuna con "Aggiungi".

**Aggiunta.**
- Scheda verde con ✓ e "Aggiunta (tocca per togliere)".
- Avviso in basso per circa 2,6 secondi, con il testo anche in una zona `aria-live`.
- Barra fissa con il contatore. Toccandolo si apre l'elenco con "Togli".

### Passo 3, gravità
- Una domanda per ogni condizione scelta che ha opzioni, con "Domanda X di Y" nella barra. Ogni opzione mostra la sua fascia percentuale o "Senza percentuale in tabella" con la nota.
- **Udito**: due domande, "da quando" (prima o dopo i 12 anni) e "decibel nell'orecchio migliore" (meno di 60 / 60-74 / 75 o più / non so).
- **Vista**:
  - la condizione "calo della vista" usa le due tendine dei decimi (`VISUS_TABELLA`);
  - più una domanda "L'occhio che vede meglio vede solo luce e ombra o niente?", per la cecità assoluta.
- **Roma con 18-67 anni, per diabete, autismo e sclerosi multipla**: si chiede se rientra nel decreto 94 (per il diabete: tipo 2?). Se sì, le opzioni sono le fasce del decreto 94/2025 (compito 1). Se no, restano le opzioni del 1992.
- Una risposta già scelta dalla chat mostra "l'ha scelta la chat: controlla".

### Passo 4, risultato
**Riquadro della stima.**
- Fascia, calcolata con `stima`, che già applica il 10% e le malattie dello stesso organo.
- Barra 0-100 con le linee delle soglie.
- "Soglia più alta: X% · titolo".
- La frase "la decide la commissione, ±5 punti".

**Scala delle soglie (adulti).** Viene da `BENEFICI`: una riga per ogni soglia, da toccare. Dentro c'è il testo di `invalidita-benefici.ts`.

**Minori e più di 67 anni.**
- Il titolo non è una percentuale.
- Minori: schede su frequenza e accompagnamento.
- Più di 67 anni: schede su accompagnamento e assegno sociale.
- Le malattie si mostrano come "peso" dentro il testo.

**Schede di stato, se servono.**
- Cieco civile parziale: l'occhio migliore vede fino a 1/20.
- Cieco assoluto: l'occhio migliore vede solo luce e ombra o niente.
- Sordo civile: sordità prima dei 12 anni e 75 dB o più.
- "Non è sordità civile" oppure "serve l'audiometria".
- Fascia del decreto 94.

**"Come abbiamo fatto il conto".** Una barra a segmenti, con il valore minimo di ogni malattia e i punti che aggiunge. Le malattie senza percentuale sono spiegate a parte.

**Schede apribili.**
- Cosa portare: `portarePer`, più documento e certificato, con le caselle da spuntare.
- Come si fa la domanda: a Roma basta il certificato del medico; eccezione per chi ha 70 anni o più; fuori Roma.
- La legge 104.
- Quando l'invalidità non c'è.

**Barra fissa.**
- "Riepilogo su WhatsApp": link `wa.me` del sito con un testo che contiene solo età, malattie scelte e stima, nessun dato personale.
- "Prenota": `/prenota` con utm.
- In fondo, "Ricomincia".

### Senza JavaScript
Un messaggio `noscript` spiega che il calcolo ha bisogno di JavaScript. La tabella completa per apparato resta sotto, come adesso.

## Fonti da verificare prima della pubblicazione (compito 1)
- **Cecità**:
  - L. 138/2001 artt. 2-3: assoluti e parziali, visus e campo visivo;
  - L. 382/1970 e L. 508/1988 art. 3: ventesimisti, indennità speciale;
  - importi 2026 dal messaggio INPS 628/2026: 368,46 €, 340,71 €, 1.064,98 €, 237,14 €.
- **Sordità**:
  - L. 381/1970 art. 1, come cambiato dalla L. 95/2006;
  - soglie 75/60 dB dalle schede INPS;
  - importi 272,13 € e 340,71 €.
- **Decreto 94/2025**: fasce di diabete tipo 2, autismo e sclerosi multipla dagli allegati in Gazzetta (GU n. 147 del 27/6/2025).
- **Minori**:
  - indennità di frequenza, L. 289/1990 e scheda INPS: 340,71 € per 12 mesi, reddito fino a 5.852,21 €;
  - accompagnamento 551,53 €.

Le fonti vanno in un file dati con le date (`sito/src/data/invalidita-stati.ts`), come `invalidita-benefici.ts`, e nell'elenco `sources` della pagina.

## Scelte fatte dopo il controllo di un costruttore indipendente (29/11/2026)
1. **Fonti.** Le tre ricerche del 29/11 stanno in `vault/riferimenti/invalidita-casi/`. Le voci segnate DA VERIFICARE non vanno online. Il compito 1 legge i testi di legge e scrive `sito/src/data/invalidita-stati.ts`. Le schede di cecità, sordità, decreto 94, minori e più di 67 anni escono solo con dati verificati: se un dato non si verifica, la scheda lo dice ("in corso di verifica") oppure non compare.
2. **Decreto 94.**
   - Le fasce sono percentuali senza codice del 1992. Entrano in `stima` come voci sintetiche (`Voce` con `c` "DM94-…", `g` del gruppo dell'apparato, `lo`/`hi` della fascia): `stima` non cambia.
   - Diabete: la condizione `diabete` che c'è già.
   - Autismo e sclerosi multipla: due condizioni nuove del percorso. Fuori Roma, o per minori e per chi ha più di 67 anni, dicono "nessuna voce propria nella tabella del 1992: la commissione valuta per analogia", senza percentuale.
   - "Roma o provincia" è l'ambito che ci riguarda. Le altre province della riforma sono spiegate in una nota.
3. **Minori e più di 67 anni.** Fanno anche il passo 3 e `stima`. Il risultato mostra le schede per l'età. La fascia compare solo nel testo come "peso delle malattie", non come titolo. Il riepilogo WhatsApp dice la fascia di età e le malattie, senza percentuale.
4. **Udito e vista.**
   - L'udito usa la condizione `sordita` che c'è già. Conta nel contatore e nel riepilogo, senza percentuale.
   - La cecità si deduce dai decimi più la domanda "solo luce e ombra o niente". La scheda aggiunge: "con il campo visivo molto ristretto la commissione può riconoscerla anche con una vista migliore".
5. **Chat.** Le parole sull'udito si cercano nel testo della persona, dentro il componente. Se la chat non propone voci, la pagina mostra il testo dell'AI e invita a usare la ricerca o le parti del corpo.
6. **SEO.**
   - Restano la guida, le FAQ e la "Tabella delle percentuali per apparato" con tutte le voci.
   - Il vecchio blocco con le 18 parti del corpo e lo script si tolgono. Erano online dal 29/11 e non hanno ancora posizioni.
7. **Età.** "Da 18 a 67" comprende i 67 anni (schede INPS: 18-67). Per chi ha più di 67 anni non si scrivono importi dell'assegno sociale: solo "diventano assegno sociale", dalla scheda INPS della pensione di inabilità.
8. **Prove.**
   - Nel sito non c'è un sistema di test. La logica di `invalidita-percorso.ts` si prova con un bundle esbuild, come per `invalidita-guida.ts`.
   - Come `controllaGuida`, una funzione `controllaPercorso()` ferma la build se i dati sono incoerenti: codici inesistenti, fasce non ordinate, importi senza fonte.
   - Il percorso completo si prova con Playwright e axe, a 390 e 1366 px.

## Lasciato a chi costruisce
- Nomi dei file e struttura interna del componente. Logica pura in `sito/src/lib/invalidita-percorso.ts`, provata con bundle esbuild come gli altri `lib`.
- Animazioni leggere (comparsa delle schede, avviso).
- Testi degli esempi della chat, presi dalla prova del 29/11.

## Dopo, PR separata
- 4 guide nuove: indennità di accompagnamento; ciechi e sordi civili; indennità di frequenza; collocamento mirato.
- Nella guida sulla riforma a Roma, l'eccezione per chi ha 70 anni o più (messaggio INPS 1750/2026).
