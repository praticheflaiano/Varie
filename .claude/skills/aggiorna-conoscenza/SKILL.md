---
name: aggiorna-conoscenza
description: Usa quando impari qualcosa che deve restare (decisione o prezzo di Antonio, regola nuova, errore risolto, procedura cambiata, dato che scade, file aggiunto o spostato) o quando i file di conoscenza del repo sono vecchi, doppi o contraddittori. Dice dove va ogni tipo di informazione, in che forma scriverla e come controllarla.
---

# Aggiornare la conoscenza (mentre lavori, non alla fine)

Regola di Antonio del 28/11/2026: ogni decisione, prezzo, regola o errore nuovo va scritto subito nel posto giusto, nello stesso commit del lavoro; se la conoscenza che trovi è vecchia o sbagliata, sistemala prima di andare avanti. Deve funzionare uguale con qualsiasi modello e con squadre di agenti.

## Dove va cosa
| Informazione | Posto | Note |
|---|---|---|
| Regola che vale sempre, in ogni lavoro | `CLAUDE.md` | massimo 90 righe; una riga per regola; note per i manutentori in `<!-- -->` |
| Regola che vale solo per certi file | `.claude/rules/<gruppo>.md` | frontmatter `paths:` con glob tra virgolette; mai una rule senza `paths` |
| Procedura lunga, ripetibile (passi, comandi) | `.claude/skills/<nome>/SKILL.md` | dettagli in file accanto, richiamati dal SKILL.md |
| Compito per un sotto-agente | `.claude/agents/<nome>.md` o modello in `.claude/skills/squadra-agenti/modelli/` | strumenti minimi (es. sola lettura) |
| Errore o sorpresa risolta, che può ripetersi | `vault/lessons/AAAA-MM-<tema>.md` | modello `vault/template/lesson-template.md` |
| Riferimento lungo di un servizio, registro di un servizio | `vault/procedure/` e `vault/riferimenti/` | es. stima pensione, report persona, file di produzione |
| Dato che scade (importo annuale, scadenza, norma in arrivo) | `docs/aggiornamenti-programmati.md` | riga: quando controllare, cosa cambia, file, fonte |
| Parola interna nuova | `docs/glossario.md` | |
| Elenco di pagine, calcolatori, articoli | `docs/inventario-sito.md` | generato: `node sito/scripts/inventario.mjs` |
| A cosa serve un file di codice | commento di testa di una riga nel file | finisce in `docs/mappa-codice.md` (`node sito/scripts/mappa-codice.mjs`) |
| Contatti, orari, zone, tessera, calendari | `sito/src/consts.ts` | unica fonte: altrove solo il rimando |
| Prezzi | `sito/src/pages/prezzi.astro` | unica fonte: mai elenchi di prezzi nei file di conoscenza |
| Stato dei lavori, numeri, decisioni con data, cose in attesa di Antonio | documenti del progetto claude.ai (`claude/stato-attuale.md`, `claude/decisioni-antonio.md`, `claude/seo-search-console.md`…) | lì possono stare anche dati non pubblicabili |
| Preferenze e fatti su Antonio e sul suo lavoro | memoria | |
| Token, password, dati di clienti | da nessuna parte nel repo né in chat | solo i NOMI delle variabili (`vault/riferimenti/credenziali-deploy.md`) |

Il repo `praticheflaiano/Varie` è **pubblico**: niente segreti, niente dati personali o di clienti, niente ID interni sensibili. Vanno bene gli ID pubblici dei progetti Vercel e la chiave IndexNow.

## Come scrivere (criteri delle guide di Anthropic per CLAUDE.md, rule e skill)
- Specifico e verificabile: comando esatto da copiare, percorso reale dalla radice del repo, valore controllabile. "Formatta bene" no; "`seo_title` ≤60 caratteri" sì.
- Corto: una riga per regola, elenchi al posto della prosa; solo regole, trappole e scelte non ovvie. Niente di ciò che si capisce leggendo il codice.
- Un fatto in un posto: se esiste già, aggiorna lì e da qui metti solo il rimando. Prima di scrivere: `grep -rn "<parola>" CLAUDE.md .claude docs vault`.
- Date assolute (28/11/2026) e chi ha deciso ("decisione di Antonio del …"); mai "ieri" o "da poco". Mai percorsi `/home/...`.
- Skill: `name` uguale alla cartella; `description` che comincia con "Usa quando…" e dice QUANDO usarla; corpo entro circa 120 righe. Modelli in `.claude/skills/aggiorna-conoscenza/modelli.md`.
- Rule: prima riga dopo il titolo "Si carica quando lavori su: …"; niente `[` nei glob (`[slug].astro` → `**`).
- Quando una regola diventa vecchia: correggila o toglila, non aggiungerne una seconda che la contraddice. File superati: in `vault/archivio/` (non si usano più) o via.
- Codice o skill di altri: controlla la licenza prima di copiarli (`vault/lessons/2026-04-licenza-skill-commerciali.md`).

## Quando scrivere una lesson
Sì: un errore ha fatto perdere tempo, la causa non era ovvia e può ripetersi (es. cache di Vercel Blob, user-agent bloccato da Cloudflare). No: errori di battitura, cose già scritte in una rule (aggiorna la rule), storie di un lavoro finito (vanno nel documento del progetto). Dopo la lesson, metti la regola che ne deriva nella rule o nella skill giusta.

## Dopo ogni modifica
```bash
node sito/scripts/inventario.mjs           # pagine, articoli o calcolatori aggiunti, rinominati o tolti
node sito/scripts/mappa-codice.mjs          # file di codice aggiunti, spostati o tolti
node sito/scripts/controllo-conoscenza.mjs  # percorsi citati inesistenti, CLAUDE.md troppo lungo, glob senza file (esce con 1)
```
`npm run build` rigenera già inventario e mappa e mostra gli avvisi del controllo, ma il controllo va lanciato a mano prima della PR finché non dice "tutto a posto".
Poi, se è cambiato qualcosa che interessa le sessioni di claude.ai (decisioni, stato, prezzi): aggiorna il documento del progetto corrispondente e, per i fatti su Antonio, la memoria.

## Dopo un cambio grosso della struttura (prova a freddo)
Lancia un agente piccolo (modello economico) che conosce solo il repo, in sola lettura, con 2-3 compiti veri (es. cambiare un prezzo, aggiungere una FAQ a un articolo, pubblicare). Chiedigli: file letti, regole di `.claude/rules/` comparse da sole, cosa era poco chiaro o contraddittorio. Correggi i buchi trovati. Prima prova: 28/11/2026 (`vault/lessons/2026-11-regole-si-caricano-solo-con-read.md`).

## Manutenzione che ricorre
Non tenerla a memoria: sta in `docs/aggiornamenti-programmati.md` (sezione "Ogni mese" e righe per data). Chi fa un aggiornamento toglie la riga fatta o sposta la data al giro dopo.
