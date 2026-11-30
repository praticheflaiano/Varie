# Calcolo invalidità a 4 passi: piano di lavoro

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** sostituire il blocco del calcolatore di `/calcolo-percentuale-invalidita` con un percorso a 4 passi (Per chi è → Malattie con la chat → Gravità → Risultato), con cecità, sordità, decreto 94, 104 e casi esclusi verificati sulle fonti.

**Architecture:** la logica pura sta in `sito/src/lib/invalidita-percorso.ts` e riusa `stima` (`invalidita.ts`), dati e ricerca (`invalidita-guida.ts`), soglie (`invalidita-benefici.ts`) e chat (`invalidita-chat.ts`). I fatti nuovi, verificati e con fonte, stanno in `sito/src/data/invalidita-stati.ts`. L'interfaccia è un'isola Svelte 5, `sito/src/components/tools/InvaliditaPercorso.svelte`, montata con `client:load` nello slot `tool` della pagina. Guida, FAQ e tabella completa restano HTML statico.

**Tech Stack:** Astro 5, Svelte 5 (runes), TypeScript; prove con bundle esbuild + node, Playwright e axe-core (già in `sito/node_modules`).

**Spec:** `docs/superpowers/specs/2026-11-29-calcolo-invalidita-percorso-design.md`. Il prototipo approvato da Antonio è descritto nel documento claude.ai "prototipo-calcolo-invalidita-2026-11-29". Ricerche in `vault/riferimenti/invalidita-casi/`.

## Global Constraints
- Ramo `claude/percorso-invalidita-2026-11-29` da `origin/nuova-grafica-info`. PR verso `nuova-grafica-info`, la unisce Antonio. Attribuzione dal promemoria della sessione.
- Zero invenzioni:
  - ogni importo, soglia o criterio nuovo ha una fonte ufficiale letta;
  - gli importi 2026 vengono dal messaggio INPS 628 del 23/2/2026 (mai dalle tabelle provvisorie della circolare 153/2025);
  - un fatto non verificato non va sul sito.
- L'AI della chat non dà percentuali. La percentuale la calcola solo `stima`.
- Restano uguali l'indirizzo, il titolo, `h1`, la guida, le FAQ e la "Tabella delle percentuali di invalidità per apparato".
- Testi in italiano semplice, con il "tu". Prezzi solo da `/prezzi`. Contatti (WhatsApp `https://wa.me/393716230690`) da `sito/src/consts.ts`.
- Colori e caratteri: `#5B3DF5`, `#14142B`, `#D4FF4F`, verde aggiunta `#1A7F45` su `#EAF7EF`. Inter, titoli in Bricolage Grotesque.
- Accessibilità:
  - axe 0 errori (wcag2a, wcag2aa, wcag21aa, best-practice) a 390 e 1366 px;
  - tasti di almeno 44 px;
  - risposte come radio veri;
  - avvisi in `aria-live`;
  - fuoco sul titolo del passo quando il passo cambia.
- Il riepilogo WhatsApp contiene solo fascia di età, Roma sì/no, nomi delle malattie e stima. Nessun dato personale.
- Nessun salvataggio sul server. Nessun `localStorage`.

## Review Focus
1. **Chat che non risponde** (timeout di 25 s, errore HTTP, 6 messaggi finiti). Il passo 2 mostra un messaggio chiaro e la ricerca e le parti del corpo restano usabili. → Prova Playwright nel compito 5 (rotta `/api/invalidita/trova` che risponde 502).
2. **La stessa malattia arriva due volte** (chat e poi "Sfoglia"), oppure una malattia viene tolta dopo aver risposto. Non ci sono doppioni. Le domande e il risultato non usano risposte di malattie tolte. → Test di `aggiungi`, `togli` e `risultato` nel compito 2.
3. **Profilo cambiato dopo le risposte** (torno al passo 1 e cambio età o Roma). Le domande del decreto 94 compaiono o spariscono e le risposte vecchie non contano più. → Test di `domandeDi` e `risultato` con profilo cambiato nel compito 2.
4. **Nessuna voce con percentuale**: solo udito, oppure diabete di classe I o II, oppure una sola voce sotto il 10%. Il risultato dice "Nessuna stima" o la spiega e la scala segna tutto come "manca", senza errori. → Test nel compito 2.
5. **Testo della chat lungo o con caratteri speciali** (600 caratteri, a capo, emoji). Viene tagliato a 600, la cronologia `ruolo`/`testo` resta corretta e niente HTML viene inserito. → Test di `messaggiPerChat` nel compito 2 e prova Playwright nel compito 5.

---

### Task 1: Fatti verificati in `invalidita-stati.ts`

**Files:**
- Create: `sito/src/data/invalidita-stati.ts`
- Create: `vault/riferimenti/invalidita-casi/verifica-2026-11-29.md` (cosa è stato letto, dove, con citazioni brevi)

**Interfaces:**
- Produces (lo scheletro dei tipi lo scrive il coordinatore prima di avviare i compiti 1 e 2; il compito 1 riempie i dati):
```ts
export const STATI_AGGIORNATO: string;            // "29 novembre 2026"
export interface Fonte { t: string; url: string }
export type IdStato = "cieco-assoluto" | "cieco-parziale" | "sordo" | "non-sordo" | "udito-da-misurare";
export interface Scheda { titolo: string; testo: string; fonti: Fonte[] }
export const STATI: Record<IdStato, Scheda>;
export const ETA_MINORI: Scheda[];                 // frequenza, accompagnamento
export const ETA_OLTRE67: Scheda[];                // accompagnamento, assegno sociale (senza importo)
export interface FasciaDm94 { id: string; testo: string; lo: number; hi: number }
export type IdDm94 = "diabete2" | "autismo" | "sclerosi";
export interface MalattiaDm94 { id: IdDm94; nome: string; domanda: string; fasce: FasciaDm94[]; sostegno: string; fonti: Fonte[] }
export const DM94: MalattiaDm94[];
export type IdInfo = "domanda-roma" | "domanda-fuori" | "over70" | "legge104" | "esclusi";
export const INFO: Record<IdInfo, Scheda & { paragrafi: string[] }>;
export const FONTI_STATI: Fonte[];                 // tutte, senza doppioni, per `sources` della pagina
export function controllaStati(): string[];        // errori: importo senza fonte, fasce non ordinate o sovrapposte, lo>hi, testo vuoto
```

- [ ] **Step 1:** leggi sulle fonti primarie le cose qui sotto. Testi di legge da normattiva.it o gazzettaufficiale.it (con `curl` se WebFetch non li legge; non aggirare un rifiuto del sito). Importi dal PDF del messaggio INPS 628/2026. Allegati del DM 94/2025 dal PDF della GU n. 147 del 27/6/2025: sono immagini, leggi con OCR e ricontrolla a vista ogni numero.
  - L. 138/2001 artt. 2-3: cieco assoluto e parziale, visus e campo visivo.
  - L. 508/1988 art. 3 e L. 131/2001: ventesimisti, "non superiore a 1/20", indennità speciale.
  - L. 381/1970 art. 1 come cambiato dalla L. 95/2006, più le soglie 75/60 dB delle schede INPS "Pensione ai sordi" e "Indennità di comunicazione".
  - Importi: pensione ciechi assoluti 368,46 € (340,71 € se ricoverati), ciechi parziali 340,71 €, accompagnamento ciechi 1.064,98 €, indennità speciale 237,14 €, comunicazione 272,13 €, pensione sordi 340,71 €, limite 20.029,55 €.
  - Indennità di frequenza: 340,71 € per 12 mesi, reddito 5.852,21 €, ipoacusia oltre 60 dB. Accompagnamento invalidi 551,53 €.
  - Fasce del DM 94 per diabete tipo 2, autismo e sclerosi multipla, con le soglie del sostegno intensivo (WHODAS ≥ 40; EDSS ≥ 5 per la sclerosi).
  - Messaggio INPS 1750/2026 per gli over 70, e art. 3 L. 104 nel testo vigente.
- [ ] **Step 2:** scrivi `verifica-2026-11-29.md`. Per ogni fatto: fonte, URL, data di lettura, citazione corta (al massimo 2 righe). Segna NON VERIFICATO quello che non riesci a leggere.
- [ ] **Step 3:** riempi `invalidita-stati.ts` solo con fatti verificati. Testi semplici, con il "tu", come nel prototipo. Un fatto NON VERIFICATO non entra: per esempio, se le fasce del DM 94 non si leggono con certezza, `DM94` resta `[]` e il percorso userà il 1992 con l'avviso di oggi. In testa al file metti fonti e date, come in `invalidita-benefici.ts`.
- [ ] **Step 4:** prova `controllaStati()` con un bundle esbuild (`node_modules/.bin/esbuild <file> --bundle --platform=node --format=esm --alias:~=./src`). Risultato atteso: `[]`.
- [ ] **Step 5:** commit `Calcolo invalidità: fatti verificati su cecità, sordità, DM 94, minori e over 67`.

### Task 2: Logica del percorso, `invalidita-percorso.ts`

**Files:**
- Create: `sito/src/lib/invalidita-percorso.ts`
- Test: `/tmp/.../prova-percorso.ts`, bundle esbuild fuori dal repo, come per `invalidita-guida.ts`

**Interfaces:**
- Consumes:
  - `stima`, `VOCI`, `VISUS_TABELLA`, `VISUS_ETICHETTE`, `percentuale`, `type Voce` da `~/lib/invalidita`;
  - `AREE`, `CONDIZIONI`, `condizioneDi`, `condizioniDi`, `vociSingoleDi`, `nomeSemplice`, `spiegazioneDi`, `portarePer`, `cercaGuidata`, `senzaVoceTrovate` da `~/lib/invalidita-guida`;
  - `BENEFICI` da `~/lib/invalidita-benefici`;
  - `type RispostaChat`, `type MessaggioChat`, `CHAT_MAX_CARATTERI` da `~/lib/invalidita-chat`;
  - tutto da `~/data/invalidita-stati`.
- Produces:
```ts
export type Eta = "minore" | "adulto" | "oltre67";
export interface Profilo { eta: Eta; roma: boolean }
export type Chiave = string;   // "c:<idCondizione>" | "v:<codice>" | "udito" | "vista" | "dm94:<IdDm94>"
export interface Proposta { chiave: Chiave; nome: string; fascia: string; nota: string; pre?: string }
export function propostaDi(chiave: Chiave): Proposta;
export function proposteDaChat(r: RispostaChat, testoPersona: string): Proposta[];
export function proposteDaArea(idArea: string): Proposta[];
export function proposteDaRicerca(q: string): Proposta[];
export interface Opz { id: string; testo: string; fascia: string; nota?: string }
export interface Domanda { id: string; chiave: Chiave; malattia: string; testo: string; opzioni: Opz[]; tipo: "scelta" | "visus"; avviso?: string; semplice: string; commissione: string }
export function domandeDi(scelte: Chiave[], p: Profilo, risposte: Record<string, string>): Domanda[];
export type StatoSoglia = "raggiunta" | "forse" | "manca";
export interface Gradino { n: number; titoli: string[]; testi: string[]; stato: StatoSoglia; mancano: number }
export interface Riga { nome: string; valore: string; da: number; largo: number; spiega: string }
export interface Risultato {
  min: number | null; max: number | null;  // null = nessuna voce con percentuale
  scala: Gradino[]; righe: Riga[]; stati: Scheda[]; etaSchede: Scheda[]; dm94: { nome: string; lo: number; hi: number }[];
  portare: string[]; info: (Scheda & { paragrafi: string[] })[]; sogliaPiuAlta: Gradino | null;
}
export function risultato(scelte: Chiave[], p: Profilo, risposte: Record<string, string>): Risultato;
export function testoWhatsApp(scelte: Chiave[], p: Profilo, r: Risultato): string;
export function messaggiPerChat(storia: MessaggioChat[], nuovo: string): MessaggioChat[];
export const PAROLE_UDITO: RegExp;
export function controllaPercorso(): string[];
```

- [ ] **Step 1: scrivi i test che falliscono.** In un file che importa il modulo e usa `node:assert`:
```ts
// proposte dalla chat: codici → condizioni, voce singola, udito dal testo, niente doppioni
const r = { risposta: "x", voci: [{ codice: "6446", perche: "" }, { codice: "6442", perche: "" }, { codice: "8006", perche: "" }, { codice: "6446", perche: "" }] };
const p = proposteDaChat(r, "ho avuto un infarto e sento poco con l'apparecchio acustico");
assert.deepEqual(p.map((x) => x.chiave), ["c:coronarie", "c:scompenso", "v:8006", "udito"]);
assert.equal(p[0].pre, "6446");
assert.match(p[0].nota, /di solito ne basta una/);        // stessa parte del corpo
assert.equal(proposteDaChat({ risposta: "x", voci: [] }, "ginocchio").length, 0); // "ginocchio" non è udito/vista
// domande: DM 94 solo per adulti a Roma
const s = ["c:diabete", "udito"];
assert.ok(domandeDi(s, { eta: "adulto", roma: true }, {}).some((d) => d.id === "diabete-tipo"));
assert.ok(!domandeDi(s, { eta: "adulto", roma: false }, {}).some((d) => d.id === "diabete-tipo"));
assert.deepEqual(domandeDi(["udito"], { eta: "adulto", roma: false }, {}).map((d) => d.id), ["udito-quando", "udito-db"]);
// risultato: stima uguale a stima() della tabella
const ad = { eta: "adulto", roma: false } as const;
const ris = risultato(["c:coronarie", "c:protesi-gamba"], ad, { "c:coronarie": "6446", "c:protesi-gamba": "7223" });
assert.deepEqual([ris.min, ris.max], [59, 70]);            // 41+31 e 50+40 in modo riduzionistico, arrotondati
assert.equal(ris.scala.find((g) => g.n === 74)!.stato, "manca");
assert.equal(ris.scala.find((g) => g.n === 46)!.stato, "raggiunta");
// risposte di malattie tolte e profilo cambiato non contano
const r2 = risultato(["c:protesi-gamba"], ad, { "c:coronarie": "6448", "c:protesi-gamba": "7223" });
assert.deepEqual([r2.min, r2.max], [31, 40]);
// nessuna voce con percentuale
const r3 = risultato(["udito"], ad, { "udito-quando": "dopo", "udito-db": "75" });
assert.equal(r3.min, null); assert.ok(r3.scala.every((g) => g.stato === "manca"));
assert.ok(r3.stati.some((x) => x === STATI["non-sordo"]));
assert.ok(risultato(["udito"], ad, { "udito-quando": "prima", "udito-db": "75" }).stati.includes(STATI["sordo"]));
// minori: schede dell'età
assert.equal(risultato(["c:protesi-gamba"], { eta: "minore", roma: false }, { "c:protesi-gamba": "7223" }).etaSchede, ETA_MINORI);
// vista: migliore ≤ 1/20 → cieco parziale; "solo luce" → assoluto
assert.ok(risultato(["vista"], ad, { "vista-dx": "6", "vista-sx": "7", "vista-luce": "no" }).stati.includes(STATI["cieco-parziale"]));
assert.ok(risultato(["vista"], ad, { "vista-dx": "7", "vista-sx": "7", "vista-luce": "si" }).stati.includes(STATI["cieco-assoluto"]));
// chat: taglio a 600 e storia
const m = messaggiPerChat([{ ruolo: "utente", testo: "a" }, { ruolo: "ai", testo: "b" }], "x".repeat(700));
assert.equal(m.length, 3); assert.equal(m[2].testo.length, 600);
assert.match(testoWhatsApp(["c:protesi-gamba"], ad, risultato(["c:protesi-gamba"], ad, { "c:protesi-gamba": "7223" })), /Protesi/);
assert.deepEqual(controllaPercorso(), []);
```
- [ ] **Step 2:** bundle e `node`. Risultato atteso: FAIL, modulo mancante.
- [ ] **Step 3:** scrivi `invalidita-percorso.ts`. Scelte già decise:
  - **Codici e condizioni.** Un codice della chat diventa `c:<condizione>` (con `pre` uguale al codice) se `condizioneDi(codice)` esiste. `5031` e `vista`, oppure un codice di cecità (5001-5008), diventano la condizione della vista. Altrimenti il codice diventa `v:<codice>`.
  - **Udito.** Si aggiunge se `PAROLE_UDITO` (`/\b(sord\w*|udito|orecch\w*|apparecchi\w* acustic\w*|sento poco|sente poco)\b/i`) trova il testo della persona.
  - **"Di solito ne basta una"** se due proposte non fisse hanno la stessa area.
  - **Fascia di una proposta.** Voce fissa → "34%". Condizione con differenza tra massimo e minimo fino a 20 → "dal 30 al 40%". Altrimenti → "secondo la gravità". Udito → "con l'audiometria".
  - **Domande speciali.**
    - Udito: `udito-quando` (prima o dopo i 12 anni) e `udito-db` (meno di 60 / 60-74 / 75 o più / non so).
    - Vista: domanda di tipo `visus` con `vista-dx` e `vista-sx` (indici di `VISUS_ETICHETTE`), più `vista-luce`.
    - Diabete a Roma per adulti: `diabete-tipo`, poi `dm94:diabete2` se la risposta è "tipo 2".
    - Autismo e sclerosi: chiavi `dm94:*`, con domanda solo se `DM94` le contiene e il profilo è adulto a Roma.
  - **Percentuali.** Il risultato usa `stima` con le voci della tabella più le voci sintetiche del DM 94 (`{ c: "DM94-<id>", t: nome, g: <gruppo del diabete o dell'apparato>, lo, hi }`). Il calo della vista usa `VISUS_TABELLA[dx][sx]` come `valore` della voce `5031`.
  - **Scala.** `BENEFICI` raggruppati per `da`: le due voci al 100% diventano un gradino solo. Per ogni gradino: "raggiunta" se `min ≥ n`, "forse" se `max ≥ n`, altrimenti "manca" con `mancano = n - max`. Con `min` nullo tutto è "manca".
  - **Righe del conto.** Valore minimo di ogni voce, ordinate dalla più alta, con il segmento riduzionistico. Le voci senza percentuale stanno in fondo con il motivo.
  - **Info.** Nell'ordine: `domanda-roma` o `domanda-fuori`, poi `over70` solo per chi ha più di 67 anni a Roma, poi `legge104` ed `esclusi`.
  - **`controllaPercorso`.** Ogni area di `AREE` ha almeno una proposta. I codici `pre` esistono. `controllaStati()` restituisce `[]`. Lancia un errore all'import se qualcosa non va, come `controllaGuida`.
- [ ] **Step 4:** riesegui il bundle. Risultato atteso: tutti gli assert passano, nessun output di errore.
- [ ] **Step 5:** commit `Calcolo invalidità: logica del percorso a passi`.

### Task 3: Componente `InvaliditaPercorso.svelte`

**Files:**
- Create: `sito/src/components/tools/InvaliditaPercorso.svelte`

**Interfaces:**
- Consumes: tutto quello che esporta il compito 2; `chiediVoci`, `CHAT_AVVISO`, `CHAT_MAX_CARATTERI`, `CHAT_MAX_MESSAGGI` da `~/lib/invalidita-chat`; `AREE` da `~/lib/invalidita-guida`.
- Produces: componente senza props, montato con `<InvaliditaPercorso client:load />`.

- [ ] **Step 1:** costruisci i 4 passi come nel prototipo (descrizione completa nello spec, sezione "Come funziona"):
  - intestazione con i 4 segmenti e "Passo X di 4", e il tasto "Indietro" (nel passo 3 torna alla domanda precedente);
  - barra fissa in basso, con contatore ed elenco "Togli" nel passo 2, "Domanda X di Y" nel passo 3, WhatsApp e Prenota nel passo 4;
  - avviso "Aggiunta"/"Tolta" per circa 2,6 secondi, che si toglie quando cambi passo, con il testo anche in uno `<div role="status">` dentro il contenuto.

  Regole:
  - **Chat.** Messaggi con `messaggiPerChat`, poi `chiediVoci`. Durante l'attesa compare "Sto cercando nella tabella…". Se c'è un errore: "Il servizio non risponde: usa la ricerca o le parti del corpo qui sotto". Dopo `CHAT_MAX_MESSAGGI` il campo si spegne con una spiegazione. La risposta dell'AI si mostra come testo e non viene mai inserita come HTML.
  - **Esempi.** 6 frasi della prova del 29/11: infarto con fiato corto, diabete con insulina e glicata sopra 8, protesi all'anca, tumore al seno in chemio, cieco da un occhio, sordo con apparecchio.
  - **"Preferisci scegliere da solo?"** Campo di ricerca con `proposteDaRicerca` e le 18 aree come tasti. Un'area aperta mostra `proposteDaArea`.
  - **Proposta aggiunta.** Bordo e sfondo verdi, ✓ e "Aggiunta (tocca per togliere)", `aria-pressed`.
  - **Passo 3.** Risposte come `<input type="radio">` dentro `<fieldset>`/`<legend>`, con le tendine per la vista. "Cosa vuol dire" e "Cosa guarda la commissione" sono `<details>`. Se la risposta l'ha scelta la chat (`pre`) compare la nota "l'ha scelta la chat: controlla".
  - **Passo 4.**
    - Riquadro scuro con `h2` del risultato (la pagina ha già il suo `h1`): titolo, barra 0-100 con la fascia lime, linee delle soglie e "Soglia più alta".
    - Per gli adulti la scala: tasti `aria-expanded`, con aperto il gradino più alto raggiunto.
    - Per minori e per chi ha più di 67 anni il titolo è "Si guarda l'età/l'autonomia, non una percentuale", con le schede dell'età.
    - Schede di stato, conto a segmenti con legenda, schede info come `<details>` (cosa portare con le caselle da spuntare, prima), "Ricomincia".
  - **Link WhatsApp.** `https://wa.me/393716230690?text=` + `encodeURIComponent(testoWhatsApp(...))`. Prenota: `/prenota?utm_source=calcolatore&utm_medium=sito&utm_campaign=invalidita`. Controlla in `sito/src/consts.ts` e nei componenti esistenti se c'è un modo già usato per contare i contatti (`/_contatto/...`) e usa quello.
  - **Fuoco.** Quando cambia il passo (o la domanda), il titolo del passo prende il fuoco (`tabindex="-1"`) e la vista torna all'inizio del calcolatore, non della pagina.
  - **Stile.** CSS nel componente. Larghezza fluida fino a 720 px, centrata. A 1366 px il componente sta nella colonna di `ToolGuideLayout`. La barra fissa è `position: sticky` in fondo al componente, non `fixed` sulla pagina.
- [ ] **Step 2:** `npm run build` in `sito/`. Risultato atteso: exit 0.
- [ ] **Step 3:** commit `Calcolo invalidità: percorso a passi (componente)`.

### Task 4: Pagina, conoscenza, inventario

**Files:**
- Modify: `sito/src/pages/calcolo-percentuale-invalidita.astro`
  - slot `tool`: al posto del vecchio `<form id="iv">` ci va `<InvaliditaPercorso client:load />` più `<noscript>`;
  - togli lo `<script>` del vecchio blocco e il CSS `.iv-*` che non serve più;
  - "In breve": prima riga "Racconta le malattie con parole tue, poi rispondi a poche domande";
  - prima FAQ sulla chat e sui passi;
  - `sources` più `FONTI_STATI`;
  - `updated` invariato (stesso giorno).
- Modify: `.claude/rules/calcolatori.md`, riga del calcolo invalidità: percorso, nomi dei file, `invalidita-stati.ts`, decisione di Antonio del 29/11/2026.
- Modify: `docs/aggiornamenti-programmati.md`: importi di `invalidita-stati.ts` a gennaio, insieme a `invalidita-benefici.ts`; fasce DM 94 da ricontrollare quando esce il regolamento dell'art. 12.
- Run: `node sito/scripts/inventario.mjs`, `node sito/scripts/mappa-codice.mjs`, `node sito/scripts/controllo-conoscenza.mjs`.

- [ ] **Step 1:** applica le modifiche. `sito/src/components/ui/InvaliditaSpiegazione.astro` resta solo se la pagina la usa ancora: se no, toglila e rigenera la mappa.
- [ ] **Step 2:** `npm run build`. Risultato atteso: exit 0, `controllo-conoscenza` "tutto a posto".
- [ ] **Step 3:** commit `Calcolo invalidità: la pagina usa il percorso a passi`.

### Task 5: Prove complete e revisioni

**Files:** nessun file nuovo nel repo, solo `reviews/2026-11-29-percorso-calcolo-invalidita.md` alla fine.

- [ ] **Step 1:** `npx serve -l 4399 dist`, poi `SITO_BASE=http://localhost:4399 npm run axe -- /calcolo-percentuale-invalidita` e `npm run larghezza -- /calcolo-percentuale-invalidita`. Risultato atteso: 0 errori, nessuna riga che esce dallo schermo.
- [ ] **Step 2:** Playwright a 390 e 1366 px, con `/api/invalidita/trova` girata alla produzione con `page.route`. Percorsi:
  - A, adulto di Roma: infarto, diabete tipo 2, protesi;
  - B, minore: sordo e cieco da un occhio;
  - C, più di 67 anni: tumore al seno;
  - D, adulto fuori Roma: "Sfoglia" ossa, poi la stessa voce di nuovo dalla ricerca (nessun doppione);
  - E, chat in errore (rotta 502): messaggio visibile e "Sfoglia" ancora usabile.

  In ogni percorso: dopo ogni "Sì, ce l'ho" l'avviso si vede nello schermo e il contatore cambia. axe 0 errori a ogni passo. Nessun errore JavaScript. Fai le schermate.
- [ ] **Step 3:** revisione indipendente dei fatti (agente `revisore-fatti`) su `invalidita-stati.ts` e sui testi nuovi del componente e della pagina. Correggi quello che segnala.
- [ ] **Step 4:** revisione del codice di tutto il ramo, su un modello capace. Correggi i problemi importanti.
- [ ] **Step 5:** scrivi il report in `reviews/`, poi commit, push e PR con `gh api` verso `nuova-grafica-info`. Manda il link ad Antonio.

### Task 6, PR separata, in parallelo dal compito 3: guide nuove

**Files:** 4 articoli in `content/invalidita-civile/` più una correzione a `content/invalidita-civile/*riforma-disabilita-roma-certificato-introduttivo*.md` (eccezione per chi ha 70 anni o più, messaggio INPS 1750/2026). Ramo `claude/guide-invalidita-2026-11-29`, su un worktree separato.

- [ ] Con la skill `scrivi-articolo`, una guida per tema:
  - indennità di accompagnamento;
  - ciechi e sordi civili;
  - indennità di frequenza;
  - collocamento mirato.

  Fonti: le ricerche in `vault/riferimenti/invalidita-casi/` e i fatti verificati del compito 1. Ogni fatto DA VERIFICARE va letto sulla fonte o tolto. Ogni guida rimanda al calcolatore con il pulsante grande. Poi `revisore-fatti`, build, axe, PR.
