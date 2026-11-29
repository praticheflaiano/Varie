# Calcolo invalidità guidato e chat: piano di lavoro

> **Per chi esegue:** eseguito in questa sessione (approvazione di Antonio, "Si" alle 21:12 del 29/11/2026). Spunta i passi (`- [ ]`) mentre li fai.

**Obiettivo:** rendere `/calcolo-percentuale-invalidita` usabile da persone normali. Si entra dalla parte del corpo o da una chat: la persona racconta e l'AI trova le voci. Le domande sulla gravità sono facili e ogni voce ha tre spiegazioni.

**Come è fatto:**
- I dati guidati (aree, condizioni, nomi semplici) stanno in un JSON scritto a mano. Li valida `sito/src/lib/invalidita-guida.ts` durante la build, che si ferma se trova un errore.
- La pagina usa questi dati; il calcolo resta `stima()`.
- La chat è una funzione Vercel nel repo `domande-disoccupazione-web`, dove c'è già la chiave OpenRouter. Si raggiunge da praticheflaiano.it con un rimando, come per il NASpI.

**Strumenti:** Astro 5 (TS nel `<script>` della pagina), JSON, Node 20 (funzione Vercel, vitest nel portale), OpenRouter con structured output.

**Progetto di riferimento:** `docs/superpowers/specs/2026-11-29-calcolo-invalidita-guidato-design.md`

## Vincoli per tutto il lavoro
- Percentuali solo da `sito/src/data/invalidita-dm-1992.json`. Le tabelle delle linee guida INPS 2012 non si usano mai per i numeri.
- Ogni testo di "Cosa guarda la commissione" e di "Cosa portare alla visita" ha una fonte: il DM 1992 (con la sezione) o le linee guida INPS (con la pagina).
- L'AI non dà percentuali, diagnosi o consigli di cura, e restituisce solo codici che esistono.
- Testo dell'avviso, alla lettera: "Non scrivere nome, cognome o codice fiscale. Quello che scrivi lo legge un servizio di intelligenza artificiale solo per trovare le voci della tabella; non lo salviamo."
- Modello predefinito `anthropic/claude-haiku-5.5`, cambiabile con `INVALIDITA_MODEL`. Conversazione: al massimo 6 messaggi da 600 caratteri; al massimo 8 voci per risposta.
- Accessibilità: `npm run axe` con 0 errori a 390 e 1366 px. Italiano semplice, si dà del "tu".
- Il repo è pubblico: niente chiavi e niente testi delle conversazioni nei log.

## Casi da guardare in revisione
1. Una persona scrive una cosa che non è in tabella (es. "mal di testa ogni tanto"): la chat lo dice, non forza una voce, propone WhatsApp.
2. La stessa voce arriva due volte (dalla chat e dal percorso): in "Le tue malattie" compare una volta sola.
3. Visus e udito: la voce della vista (5031) apre il riquadro del visus come oggi; l'udito spiega che non è stimabile.
4. La funzione della chat non risponde o va in errore: messaggio chiaro e pulsante WhatsApp, la pagina resta usabile.
5. Pagina senza JavaScript o vista da Google: aree, condizioni, spiegazioni e tabella completa restano leggibili nell'HTML.

---

### Compito 1: fonti INPS nel vault
**File:** creare `vault/riferimenti/linee-guida-inps-invalidita/LEGGIMI.md` e `testo.txt` (pdftotext -layout del PDF; il PDF non va nel repo).
- [ ] Scaricare il PDF, controllare la SHA-256 `d6987a9b7f1401197ae00fb581b5767610b71af4a0d0fb20302118537e538b76`, salvare il testo.
- [ ] Nel LEGGIMI: URL, data di creazione (30/07/2012), pagine (147), SHA del PDF e del testo; avviso "percentuali mai da qui".
- [ ] Commit.

### Compito 2: dati guidati e validazione
**File:** creare `sito/src/data/invalidita-guida.json` e `sito/src/lib/invalidita-guida.ts`.
**Interfacce prodotte (`invalidita-guida.ts`):**
- `interface Spiegazione { semplice: string; commissione: string; portare: string[]; fonti: string[] }`
- `interface Area { id: string; nome: string; gruppi: number[]; spieg: Spiegazione }`
- `interface Opzione { testo: string; codice: string }`
- `interface Condizione { id: string; area: string; nome: string; parole: string[]; domanda: string; opzioni: Opzione[]; spieg?: Spiegazione }`
- `AREE: Area[]`, `CONDIZIONI: Condizione[]`, `nomeSemplice(codice: string): string`, `areaDiGruppo(g: number): Area`, `paroleDi(codice: string): string[]`, `portarePer(codici: string[]): string[]` (senza doppioni, nell'ordine delle aree)
- `controllaGuida(): string[]`: errori, chiamata all'import; se ce n'è almeno uno, `throw`.
- [ ] Controlli in `controllaGuida`:
  - ogni codice di opzione esiste in VOCI;
  - le opzioni di una condizione sono tutte dello stesso gruppo del DM;
  - ognuna delle 428 voci ha un nome semplice;
  - ognuno dei 23 gruppi sta in una e una sola area;
  - ogni `spieg` ha `fonti` non vuote;
  - id unici.
- [ ] Scrivere il JSON: aree e condizioni prima per gruppo, poi i nomi semplici delle 428 voci.
- [ ] Prova: `node --experimental-strip-types -e` (o build) senza errori; un codice finto messo apposta fa fallire.
- [ ] Commit.

### Compito 3: ricerca su nomi semplici e parole comuni
**File:** modificare `sito/src/lib/invalidita.ts` (`cerca`).
- [ ] `cerca(q, max)` cerca anche in `nomeSemplice` e nelle `parole` delle condizioni della voce. Restano escluse le voci speciali tranne la 5031. Prove: "infarto", "ictus", "protesi anca", "depressione" trovano almeno una voce.
- [ ] Commit.

### Compito 4: file pubblico delle voci
**File:** creare `sito/src/pages/data/invalidita-voci.json.ts`.
- [ ] `GET` statico che restituisce `{ aggiornato, voci: [{ c, t, s, g, gruppo, parole }] }`: `s` è il nome semplice; nessuna percentuale nel file.
- [ ] Prova: dopo la build esiste `dist/data/invalidita-voci.json` con 428 voci.
- [ ] Commit.

### Compito 5: pagina guidata
**File:** modificare `sito/src/pages/calcolo-percentuale-invalidita.astro` (slot `tool`, `<script>`, `<style>`, FAQ).
- [ ] Slot `tool`:
  - tre schede: "Raccontalo con parole tue", "Scegli la parte del corpo", "Cerca";
  - griglia delle aree; per ogni area, le condizioni come `<details>` con le tre spiegazioni e una domanda a scelta (radio);
  - pulsante "Aggiungi" che mette la voce scelta;
  - le voci singole dell'area in un elenco;
  - "Le tue malattie" e il risultato, come oggi, più "Cosa portare alla visita".
- [ ] Nel risultato le voci compaiono con il nome semplice; il nome ufficiale resta sotto, in piccolo.
- [ ] Doppioni: aggiungere un codice già scelto non fa niente (caso 2).
- [ ] Il messaggio WhatsApp include le voci con il nome semplice e il codice.
- [ ] FAQ nuova: "Posso descrivere i miei problemi con parole mie?".
- [ ] Build, axe e larghezza; prova con Playwright: area Cuore → scompenso → scelta della classe → risultato.
- [ ] Commit.

### Compito 6: chat nella pagina (spenta)
**File:** modificare `sito/src/pages/calcolo-percentuale-invalidita.astro` e creare `sito/src/lib/invalidita-chat.ts`.
- [ ] `const CHAT_ATTIVA = false` nella pagina. Da spenta, la scheda "Raccontalo con parole tue" non c'è.
- [ ] `invalidita-chat.ts` esporta `chiediVoci(messaggi: {ruolo: "utente" | "ai"; testo: string}[]): Promise<RispostaChat>` (POST a `/api/invalidita/trova`, timeout di 25 s) con `RispostaChat = { risposta: string; domanda?: string; voci: { codice: string; perche: string }[]; fuori_tabella?: boolean }`.
- [ ] Interfaccia:
  - casella di testo, contatore dei caratteri (600) e avviso alla lettera;
  - risposte con `aria-live`;
  - voci proposte come schede con "Aggiungi", "Non è questa" e "Cos'è?";
  - dopo 6 messaggi, invito a WhatsApp;
  - in caso di errore: "Non riesco a rispondere adesso. Scrivici su WhatsApp" con il pulsante (caso 4).
- [ ] Prova con Playwright: con la risposta finta, la chat accesa fa comparire le schede e "Aggiungi" mette la voce.
- [ ] Commit, inventario, conoscenza (`.claude/rules/calcolatori.md`, `docs/aggiornamenti-programmati.md`), PR A verso `nuova-grafica-info`.

### Compito 7: funzione della chat (repo `domande-disoccupazione-web`)
**File:** creare `api/trova-invalidita.ts`, `api/_lib/invalidita-prompt.ts` e `api/_lib/__tests__/trova-invalidita.test.ts`.
**Interfacce:**
- `costruisciMessaggi(elenco: VoceElenco[], messaggi: MessaggioChat[]): OpenRouterMessage[]`
- `filtraRisposta(r: unknown, codici: Set<string>): RispostaChat`
- `validaEntrata(body: unknown): { ok: true; messaggi: MessaggioChat[] } | { ok: false; errore: string }`
- [ ] Test:
  - entrata vuota, troppi messaggi o testo troppo lungo → 400;
  - codici che non esistono tolti;
  - al massimo 8 voci;
  - JSON del modello non valido → risposta con `fuori_tabella` e un testo di cortesia;
  - nessun `console.log` del testo.
- [ ] Handler:
  - solo POST;
  - Origin `https://praticheflaiano.it` (più gli indirizzi di anteprima `*.vercel.app` del progetto);
  - limite in memoria di 20 chiamate all'ora per IP;
  - elenco preso da `https://praticheflaiano.it/data/invalidita-voci.json` e tenuto in memoria per 1 ora;
  - `callOpenRouter` con `response_format` json_schema e `temperature` 0;
  - log solo di token e costo.
- [ ] Verificare nella documentazione di OpenRouter l'opzione `provider` per i fornitori che non conservano i dati; usarla se c'è.
- [ ] `npm run typecheck`, `npm run lint`, `npm run test -- --run` e `npm run build` verdi; nuova pagina nella lista di `src/lib/__tests__/related.test.ts` solo se serve (qui non c'è una pagina).
- [ ] PR B.

### Compito 8: revisione indipendente dei testi
- [ ] Agente `revisore-fatti` su `invalidita-guida.json` (spiegazioni e liste "portare"), confrontato con il DM nel vault e con le linee guida INPS. Report in `reviews/2026-11-29-fatti-calcolo-invalidita-guidato.md`, poi correzioni nello stesso ramo prima della PR A.

### Compito 9: accensione (dopo l'unione delle PR A e B)
- [ ] Rimando `/api/invalidita/trova` → `https://domandedisoccupazione.it/api/trova-invalidita` in `vault/riferimenti/vercel-produzione/vercel.json`, poi deploy di produzione con i due file (SHA nuova).
- [ ] 25 descrizioni di prova in `reviews/2026-11-29-prova-chat-invalidita.md`, con le voci attese, il risultato, quante sono giuste e il costo medio.
- [ ] Se la prova va bene: PR C con `CHAT_ATTIVA = true`; deploy, IndexNow, aggiornamento di stato-attuale.
