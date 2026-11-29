# Calcolo della percentuale di invalidità guidato, con chat: design

Data: 29/11/2026. Pagina: `/calcolo-percentuale-invalidita` (online dal 29/11/2026, PR #128).

## Perché
Antonio, 29/11/2026 alle 21:04: il calcolatore non guida abbastanza. Lo usano persone normali, che devono capire facilmente cosa scegliere. Servono una spiegazione semplice e una spiegazione medica con le indicazioni utili. Vuole anche una chat: la persona racconta i suoi problemi di salute con parole sue e l'AI trova le voci giuste dell'elenco.

## Obiettivi
- Chi non conosce i nomi medici arriva alle voci giuste della tabella in pochi passi: raccontando, scegliendo la parte del corpo o cercando una parola.
- Ogni parte del corpo, e ogni malattia con più livelli di gravità, ha tre spiegazioni: "In parole semplici", "Cosa guarda la commissione" e "Cosa portare alla visita".
- La gravità si sceglie rispondendo a domande facili ("Ti manca il fiato: a riposo / camminando piano / solo con gli sforzi"), non con i numeri.
- Il risultato porta a WhatsApp o a Prenota, con il riepilogo e la lista di cosa portare.

## Cosa non si fa
- Non cambiano i numeri. Le percentuali vengono solo dal DM 1992, cioè da `sito/src/data/invalidita-dm-1992.json`, e il calcolo resta `stima()` di `sito/src/lib/invalidita.ts`.
- L'AI non calcola la percentuale, non fa diagnosi e non consiglia cure.
- Niente account e nessun testo della chat salvato.

## Sarebbe un fallimento, anche se funziona
- Voci o spiegazioni inventate.
- Percentuali prese dalle tabelle delle linee guida INPS 2012. Il documento ha tabelle sue, diverse dal DM 1992; le percentuali di legge restano quelle del DM 1992, come scrive l'INPS nel 2026.
- Una chat che dice "ti spetta il 75%".
- Costi dell'AI senza un tetto, o la chat usata per altro.
- Una pagina peggiore per chi arriva da Google cercando la tabella: i testi, le FAQ e la tabella completa restano.

## Decisioni di Antonio (29/11/2026)
- Percorso guidato e chat insieme.
- AI: OpenRouter, con la stessa chiave del calcolo NASpI e un modello economico ma capace. Per Antonio i testi non contengono dati personali dell'utente. Nella chat si avvisa comunque di non scrivere nome, cognome e codice fiscale.
- Spiegazioni mediche senza la rilettura del medico in sede: basta il controllo indipendente (agente `revisore-fatti`) sulle fonti.

## Fonti
- DM Sanità 5/2/1992 (testo in `vault/riferimenti/dm-5-2-1992/`). La sezione "Indicazioni per la valutazione dei deficit funzionali" della Prima parte descrive i criteri di gravità:
  - cuore: classi NYHA;
  - respiro: lieve, media e grave, con i valori delle prove di funzionalità respiratoria;
  - apparato digerente: classi I-IV;
  - apparato urinario ed endocrino, con le classi del diabete;
  - apparato locomotore;
  - sistema nervoso e psichico;
  - udito, apparato vestibolare e vista;
  - malattie immunitarie e sistemiche.
- INPS, "Linee guida I.N.P.S. per l'accertamento degli stati invalidanti". È il PDF del Coordinamento generale medico legale: 147 pagine, creato il 30/07/2012, URL `https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1444KEY-linee_guida_accertamento_degli_stati_invalidanti.pdf`, SHA-256 `d6987a9b…`. Ha i criteri per ogni apparato e, per diverse malattie, la "Documentazione clinica idonea": diabete, tiroide, disturbi psichici, malattie reumatologiche e altre. Si usa solo per spiegare i criteri e per la lista di cosa portare, mai per le percentuali. Va copiato in `vault/riferimenti/linee-guida-inps-invalidita/`, con l'impronta e un LEGGIMI, come il DM.

## Approcci considerati
1. **Percorso guidato e chat.** Scelto da Antonio. Chi sa cosa ha lo sceglie da solo; chi non sa come si chiama lo racconta.
2. **Solo percorso guidato.** Niente AI, niente costi. Chi non conosce il nome della malattia resta bloccato più spesso.
3. **Solo chat, che fa tutto compresa la percentuale.** Scartato: numeri non ripetibili e rischio di voci inventate.

## Come lo vede la persona
```
1. [ Raccontalo con parole tue ]   [ Scegli la parte del corpo ]   [ Cerca una parola ]
2a. Chat: "ho il diabete con l'insulina e mi hanno messo una protesi al ginocchio"
    L'AI: "Ho trovato queste voci. Sono giuste?"
    ✓ Diabete che si cura con l'insulina, ...   [Aggiungi] [Non è questa] [Cos'è?]
2b. Parte del corpo → condizione → domanda facile sulla gravità → voce
3. Le tue malattie (si tolgono e si cambiano)
4. Risultato: percentuale stimata (o la forchetta), cosa spetta, cosa portare alla visita,
   pulsanti WhatsApp (con il riepilogo) e Prenota
```
"Cos'è?" è un `<details>` con i tre testi, che restano nell'HTML e quindi si leggono anche senza JavaScript e da Google.

## Le parti

### 1. Dati del percorso guidato (repo Varie)
- File nuovo `sito/src/data/invalidita-guida.json`, scritto a mano e controllato da uno script. Contiene tre cose.
  - `aree`: circa 14 parti del corpo con nomi semplici (cuore e circolazione; respiro; stomaco, intestino e fegato; reni; diabete, tiroide e ormoni; ossa e articolazioni di braccia, gambe e schiena; cervello e nervi; mente e umore; vista; udito ed equilibrio; tumori; sangue e difese immunitarie; bocca, voce e aspetto; malattie dalla nascita). Ogni area ha i gruppi del DM che copre, i tre testi e le fonti.
  - `condizioni`: le voci dello stesso tipo con più livelli di gravità diventano una condizione. Esempio: lo scompenso cardiaco con le classi NYHA. Ogni condizione ha un nome semplice, le parole comuni (infarto, ictus, ernia del disco, protesi d'anca...), una domanda facile, le opzioni che portano ciascuna a un codice, i tre testi e le fonti.
  - `nomi`: un nome semplice per ciascuna delle 428 voci (codice → testo). Il nome ufficiale resta visibile sotto.
- Dentro una fascia, la domanda sceglie la voce, cioè la classe, non il numero. Il DM non dà un criterio per il numero dentro la fascia, quindi il risultato mostra la forchetta, come oggi. Resta la scelta del valore per chi vuole provarla.
- Script di controllo nuovo, `sito/scripts/controlli/invalidita-guida.mjs`, collegato alla build. Controlla che:
  - ogni codice esista nel JSON del DM;
  - ognuna delle 428 voci abbia un nome semplice;
  - ogni gruppo del DM stia in un'area;
  - le opzioni di una condizione siano tutte dello stesso gruppo;
  - ogni testo abbia una fonte.

### 2. La pagina (repo Varie)
- Strumento rifatto con:
  - tre ingressi: chat, parti del corpo, ricerca;
  - la ricerca cerca anche nei nomi semplici e nelle parole comuni;
  - "Le tue malattie";
  - il risultato, con "Cosa portare alla visita" messo insieme dalle condizioni scelte, e i pulsanti WhatsApp e Prenota.
- Restano invariati: i testi della pagina, le soglie, la riforma, la 104, la tabella completa e il paragrafo del servizio. Si aggiunge una FAQ: "Posso descrivere i miei problemi con parole mie?".
- File pubblico per la chat, `/data/invalidita-voci.json`, generato nella build dagli stessi dati: codice, testo ufficiale, nome semplice, parole comuni, gruppo.
- La chat si vede solo quando la funzione risponde: interruttore nella pagina, spento fino alla prova. Se la funzione non risponde, la chat propone WhatsApp.
- Sotto la casella della chat: "Non scrivere nome, cognome o codice fiscale. Quello che scrivi lo legge un servizio di intelligenza artificiale solo per trovare le voci della tabella; non lo salviamo."

### 3. La funzione della chat (repo `domande-disoccupazione-web`, dove c'è già la chiave OpenRouter)
- File `api/trova-invalidita.ts`, sullo schema di `api/analyze-document.ts` e `api/_lib/openrouter.ts`.
- Entrata: i messaggi della conversazione, al massimo 6, ognuno di 600 caratteri al massimo.
- Legge l'elenco da `https://praticheflaiano.it/data/invalidita-voci.json` e lo tiene in memoria. La fonte resta una sola.
- Modello: `anthropic/claude-haiku-5.5`, con la variabile `INVALIDITA_MODEL` per cambiarlo. Prezzo su OpenRouter al 29/11/2026: 0,10 $ per milione di token in entrata e 0,50 $ in uscita; va ricontrollato quando si accende la chat.
- Uscita in JSON (structured output): `{ risposta, domanda?, voci: [{ codice, perche }], fuori_tabella? }`. La funzione tiene solo i codici che esistono, al massimo 8.
- Regole per il modello:
  - solo voci dell'elenco;
  - al massimo una domanda alla volta, quando serve;
  - mai percentuali, diagnosi o consigli di cura;
  - per l'udito, che non è stimabile perché la tabella è un'immagine, e per autismo, diabete di tipo 2 e sclerosi multipla nelle province della riforma (DM 94/2025), dirlo e proporre il contatto;
  - italiano semplice, dando del "tu".
- Registro: solo numeri (token, costo, quante voci trovate), mai il testo.
- Limiti:
  - un numero massimo di chiamate per indirizzo all'ora, in memoria, quindi solo indicativo;
  - richieste accettate solo da praticheflaiano.it;
  - tetto di spesa sulla chiave OpenRouter, che Antonio imposta dal pannello OpenRouter se non c'è già.
- Fornitori: chiedere a OpenRouter di non usare fornitori che conservano i dati, se l'opzione esiste. Da verificare nella documentazione OpenRouter.
- Rimando nel `vercel.json` di produzione (`vault/riferimenti/vercel-produzione/`): `/api/invalidita/trova` → `https://domandedisoccupazione.it/api/trova-invalidita`, come per il NASpI. Serve poi un deploy con il file nuovo.

### 4. Controlli
- Lo script dei dati (parte 1) nella build.
- Prova della chat prima di accenderla:
  - 25 descrizioni scritte come le scriverebbe una persona normale, con le voci attese;
  - si misurano quante voci giuste trova e il costo medio di una conversazione;
  - risultati in `reviews/`.
- Agente `revisore-fatti` su tutti i testi, confrontati con il DM e con le linee guida INPS; report in `reviews/`.
- `npm run axe` e `npm run larghezza` sulla pagina. Prova del percorso con Playwright a 390 e 1366 px.
- Nel repo del portale: `npm run typecheck`, `lint`, `test -- --run` e `build`, come chiede il suo CLAUDE.md.

### 5. Consegna
1. PR A (Varie): dati, pagina guidata, file pubblico delle voci, chat già pronta ma spenta.
2. PR B (`domande-disoccupazione-web`): la funzione e i suoi test.
3. Dopo le due unioni: rimando nel `vercel.json` di produzione e deploy; prova della chat con le 25 descrizioni; piccola PR per accenderla.

## Da sapere
- La pagina privacy dice "Non trasferiamo dati al di fuori dell'UE/SEE". OpenRouter e i fornitori del modello sono negli Stati Uniti. Antonio ha deciso così il 29/11/2026, considerando che i testi non hanno dati personali; nella chat c'è l'avviso.

## Lasciato a chi costruisce
- Icone, testi esatti delle domande, ordine delle aree.
- Quali voci diventano condizioni: tutte quelle dello stesso tipo con più classi o gradi. Le altre restano voci singole con il loro nome semplice.
- Il limite di chiamate per indirizzo (proposta: 20 all'ora).
