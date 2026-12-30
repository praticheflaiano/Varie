# Sito praticheflaiano.it — Centro Pratiche Flaiano
<!-- Livello 1 della conoscenza: sempre caricato, massimo 90 righe (controllo: node sito/scripts/controllo-conoscenza.mjs).
     Qui solo ciò che vale per ogni lavoro. Il resto: regole per cartella in .claude/rules/ (con paths:, si caricano da sole),
     procedure nelle skill di .claude/skills/, storia ed errori nel vault. Riscritto il 28/11/2026; smistamento del vecchio
     CLAUDE.md riga per riga nel resoconto della verifica del 28/11/2026. -->

Centro Pratiche Flaiano: CAF UNSIC e Patronato ENASC a Roma, Vigne Nuove (Municipio III).
Questo repo pubblico contiene il sito praticheflaiano.it (`sito/`: Astro 5, Tailwind 4, Svelte; React solo in `sito/src/naspi/`), gli articoli del blog (`content/<categoria>/`, modelli in `content/_templates/`) e la conoscenza per chi ci lavora (`.claude/`, `docs/`, `vault/`); `reviews/` = report di revisione, `social/` = archivio dei post.
Indirizzo, telefoni, email, orari, chiusure, zone servite, tessera, calendari: fonte unica `sito/src/consts.ts`. Non copiarli altrove.

## Regole d'oro
1. **Zero invenzioni**: ogni data, importo, soglia o requisito ha una fonte primaria ufficiale con link; se non si verifica non si scrive ("in corso di definizione"). Mai valori di un anno per l'anno dopo.
2. **Prima cerca, poi crea**: `node sito/scripts/inventario.mjs <parola>` prima di proporre o creare pagine, articoli o strumenti; se il tema c'è già, aggiorna quello. Se aggiungi, rinomini o togli qualcosa: `node sito/scripts/inventario.mjs` nello stesso commit.
3. **Prezzi solo da `sito/src/pages/prezzi.astro`**: mai elenchi di prezzi altrove, mai "gratis" se lì non c'è; se manca: "ti diciamo il costo prima" o preventivo su WhatsApp. Prezzo cambiato in una pagina = cambiato anche in /prezzi.
4. **Pulsanti grandi**: calcolatori, PDF e Prenota solo come pulsante (negli articoli citazione con un solo link; nell'HTML `cta-tool` o `pdf-btn`), mai come link nel testo.
5. **Accessibilità**: zero errori con `npm run axe -- /pagina` (WCAG A/AA e best-practice, a 390 e 1366 px) sulle pagine toccate, prima della PR.
6. **Build verde**: `npm run build` in `sito/` senza errori prima di ogni PR.
7. **Indirizzi intoccabili**: mai cambiare lo slug di pagine e articoli esistenti; `/certificazioni` resta uguale (indirizzo e modulo) e la società esterna non si nomina.
8. **Mai** link a `info.praticheflaiano.it`, mai nomi di concorrenti, mai urgenze finte (conti alla rovescia, "entro X giorni").
9. **Git**: ramo `claude/<tema>-AAAA-MM-GG` da `origin/nuova-grafica-info`, PR verso `nuova-grafica-info` (mai `main`); la PR la unisce solo Antonio.
10. **Nessun segreto**: token, password e chiavi mai nel repo, nei documenti o in chat, solo i nomi delle variabili (dove stanno i token lo decide Antonio). Il repo è pubblico: niente dati di clienti.
11. **Conoscenza subito**: vedi l'ultima sezione.
12. **Testi**: italiano semplice, "tu", frasi corte; in articoli e guide "Roma" 2-3 volte e almeno una zona di `ZONE_SERVITE`; `last_updated` e "Ultimo aggiornamento" aggiornati quando cambia il contenuto.

## Comandi
Dalla radice del repo:
- `node sito/scripts/inventario.mjs [parola]`: cerca pagine, calcolatori e articoli; senza parola riscrive `docs/inventario-sito.md`.
- `node sito/scripts/mappa-codice.mjs [parola]`: a cosa serve ogni file; senza parola riscrive `docs/mappa-codice.md`.
- `node sito/scripts/controllo-conoscenza.mjs`: percorsi citati che non esistono, CLAUDE.md troppo lungo, regole senza file.
- `python3 sito/scripts/genera-og-card.py <articolo.md>`: copertina 1200x630 in `sito/public/og/` (serve Pillow).

Dentro `sito/` (sempre da lì: alcuni percorsi del sito sono relativi alla cartella corrente):
- `npm run build` (articoli + Astro + Pagefind) · `npm run dev` · `npm run preview` (l'unico modo per provare `/cerca`).
- `npm run axe -- /pagina1 /pagina2` · `npm run larghezza -- /pagina` (indirizzo base in `SITO_BASE`, predefinito http://localhost:4321).

## Flusso di lavoro
1. Inventario, poi ramo da `origin/nuova-grafica-info` (lavoro diviso tra più agenti: skill `squadra-agenti`).
2. Modifica, conoscenza aggiornata e inventario rigenerato nello stesso commit.
3. `npm run build`, axe (e larghezza per le pagine nuove), poi PR con `gh api` verso `nuova-grafica-info`.
4. Antonio unisce la PR.
5. Deploy di produzione (progetto Vercel `info-praticheflaiano`), verifica online, IndexNow, Search Console: skill `pubblica-sito`.

## Per questo lavoro → guarda qui
Le regole di `.claude/rules/` si caricano da sole quando apri un file che corrisponde ai loro `paths`: articoli, layout-accessibilita, naspi, calcolatori, ricerca-navigazione, seo-locale-prezzi, build-deploy, stima-pensione, report-persona, social, conoscenza. Si caricano solo se apri il file con lo strumento di lettura (Read/Edit), non con `cat`, `sed` o `grep` nella shell: per i file che cambi, leggili sempre così.

| Lavoro | Dove |
|---|---|
| Articolo nuovo o da aggiornare | skill `scrivi-articolo`; `docs/regole-contenuto.md` (4-bis, 4-ter) |
| Revisione indipendente dei fatti | agente `revisore-fatti` |
| Pubblicare: PR, deploy, IndexNow, Search Console | skill `pubblica-sito` |
| Lavoro diviso tra più agenti, brief da incollare | skill `squadra-agenti` (cartella `modelli/`) |
| Search Console, "Le domande del momento", piano dei contenuti | skill `domande-persone` |
| Come usano il sito le persone (Clarity, lettura, clic, contatti) e miglioramenti settimanali | skill `esperienza-utenti` |
| Post Facebook, Instagram, scheda Google | skill `post-social` |
| Aggiornare la conoscenza (dove scrivere cosa) | skill `aggiorna-conoscenza` |
| Cosa c'è già: pagine, calcolatori, articoli | `docs/inventario-sito.md` |
| Dove sta il codice, a cosa serve ogni file | `docs/mappa-codice.md` |
| Parole interne (GHL, frammenti, 4-ter, `.nz`…) | `docs/glossario.md` |
| Dati che scadono, controlli del mese, pulizie | `docs/aggiornamenti-programmati.md` |
| Regole dettagliate degli articoli | `docs/regole-contenuto.md` |
| Bonus che tornano ogni anno, radar novità | `docs/radar-bonus-ricorrenti.md` |
| Stima pensione, area riservata Openapi, documenti online | `vault/procedure/06-stima-pensione.md`, `vault/procedure/07-report-persona.md`, `vault/procedure/09-documenti-online.md` |
| SMS delle scadenze (Openapi + GHL, spento) | `vault/procedure/11-sms-openapi.md` |
| Acquisti online: SIISL e pulsanti con il prezzo | `vault/procedure/10-acquisti-online.md` |
| Errori già visti e come si sono risolti | `vault/lessons/` |
| Configurazione di produzione, rimandi 301/308 | `vault/riferimenti/vercel-produzione/` |
| Decisioni e stato dei lavori con Antonio | documenti del progetto claude.ai "AGENzIA SITO WEB PRATICHE FLAIANO" (fuori dal repo) |

## Conoscenza subito (regola di Antonio, 28/11/2026)
Ogni decisione, prezzo, regola o errore nuovo si scrive mentre si lavora, non alla fine: nel file giusto della tabella sopra e nello stesso commit del lavoro (anche documenti del progetto claude.ai e memoria, se servono). Come e dove lo dice la skill `aggiorna-conoscenza`. Una regola sta in un posto solo; dopo, `node sito/scripts/controllo-conoscenza.mjs`.

<!-- Note per i manutentori
- Prima di aggiungere una riga qui chiediti: vale per ogni lavoro, su ogni file? Se no, va in una regola con paths o in una skill.
- Non mettere qui: contatti e zone (consts.ts), prezzi (/prezzi), elenchi di pagine o articoli (inventario), procedure passo per passo (skill),
  storia dei lavori (progetto claude.ai), descrizioni del codice (commenti nel codice e mappa-codice).
- Le regole d'oro 1-12 vengono dalla verifica del 28/11/2026 con le decisioni sulle contraddizioni (prezzi, "In breve", "tu",
  link relativi, avvertenze dal layout, fonti primarie, seo_title 60, tag liberi). Se Antonio cambia una decisione, cambiala qui e nella regola giusta.
- AGENTS.md rimanda qui per gli strumenti diversi da Claude Code: tenerlo corto. -->
