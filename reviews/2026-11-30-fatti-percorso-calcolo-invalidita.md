# Revisione dei fatti: calcolo della percentuale di invalidità a passi

- **Data:** 30/11/2026. Revisione indipendente (agente `revisore-fatti`, sola lettura), poi correzioni nel ramo `claude/percorso-invalidita-2026-11-29` (commit a5def54, ae53cf7, b420998).
- **Testi controllati:** `sito/src/data/invalidita-stati.ts`, testi per l'utente di `sito/src/lib/invalidita-percorso.ts` e di `sito/src/components/tools/InvaliditaPercorso.svelte`; in `sito/src/pages/calcolo-percentuale-invalidita.astro` la prima riga di "In breve", la prima FAQ e `sources`. Controllato anche `sito/src/lib/invalidita-benefici.ts` (soglie della scala).
- **Verdetto della revisione:** pubblicabile con correzioni. **Esito:** tutte le correzioni sotto sono state fatte.

## Errori trovati e corretti
| Dove | Prima | Dopo | Fonte |
|---|---|---|---|
| `invalidita-stati.ts`, fonti L. 508/1988 art. 1 e art. 3 | URN con data `1988-12-21` | `1988-11-21` (legge 21 novembre 1988, n. 508) | Normattiva, L. 21/11/1988 n. 508 (GU 25/11/1988) |
| `invalidita-stati.ts`, fonte D.Lgs. 509/1988 art. 5 | URN con data `1988-12-23` | `1988-11-23` | GU 26/11/1988, https://www.gazzettaufficiale.it/eli/id/1988/11/26/088G0584/sg |
| `invalidita-stati.ts`, congedo straordinario | "fino a due anni … per ogni persona assistita" | limite complessivo di due anni nella vita lavorativa di chi assiste, anche con più familiari | Scheda INPS congedi straordinari (aggiornata al 21/10/2026); D.Lgs. 151/2001 art. 42 c. 5-bis |

Le stesse date sono state corrette nelle righe di `vault/riferimenti/invalidita-casi/verifica-2026-11-29.md`.

## Testi resi più precisi
- **Cecità:** chi è cieco civile non è invalido civile per quella minorazione (L. 118/1971 art. 2, "per i quali provvedono altre leggi"). La vista che porta alla cecità civile esce dal conto della percentuale e la scala avvisa che valgono le prestazioni della scheda della cecità.
- **Domanda a Roma:** "non serve la domanda amministrativa", e per i pagamenti servono i dati socio-economici, anche tramite patronato (msg INPS 637 del 23/2/2026; msg INPS 4465 del 27/12/2024, all. 1).
- **Legge 104:** permessi per la persona e per chi assiste; il congedo straordinario è dei familiari (schede INPS permessi 104 e congedi straordinari, 21/10/2026).
- **Over 65:** "dopo i 65 anni, per l'accompagnamento…" (tra 65 e 67 la percentuale conta ancora per pensione e assegno). A 67 anni diventa assegno sociale sostitutivo anche l'assegno mensile (scheda INPS assegno mensile, 2/11/2026).
- **Udito:**
  - "per la legge e per l'INPS" (le soglie in dB sono delle linee guida INPS);
  - l'udito si valuta con la tabella dell'udito e l'audiometria;
  - minore sordo dalla nascita con 60-74 dB: nuova scheda sull'indennità di comunicazione sotto i 12 anni (linee guida INPS, punto d; msg INPS 628/2026: 272,13 €).
- **Sclerosi multipla:** sostegno lieve o medio "se l'EDSS è sotto 5", così non si sovrappone al sostegno intensivo con EDSS 5 o più.
- **Voci fino al 10%:** non si contano "a meno che siano concorrenti", come dice il DM 5/2/1992.
- **Over 70:**
  - aggiunto il PDF del msg INPS 1750 del 27/5/2026, che contiene le date 1/1/2027 e 1/1/2028;
  - nel vault è segnato che è stato letto sul PDF di inps.it.
- **Ritocchi di parole:**
  - "percepisci" ombra e luce (L. 138/2001 art. 2);
  - il certificato finale non ha scadenza "tranne quando indica una revisione";
  - prima FAQ: "se vivi a Roma o in provincia".
- **Fonti della pagina:**
  - ogni atto compare una volta sola;
  - fanno eccezione il D.Lgs. 509 (atto intero, citato nella guida per gli artt. 5 e 6, più l'art. 5 delle schede) e il msg 1750 (notizia più PDF).

## Confermati sulle fonti ufficiali
- **Importi 2026 rettificati dal msg INPS 628 del 23/2/2026:**
  - indennità speciale 237,14 €;
  - indennità di comunicazione 272,13 €;
  - accompagnamento invalidi 551,53 €;
  - pensione ciechi parziali e sordi 340,71 €;
  - limite di reddito 20.029,55 €.
- **Importi non toccati dal 628** (circolare 153/2025, allegato 2, uguali alle schede INPS):
  - ciechi assoluti 368,46 € e 340,71 €;
  - accompagnamento ciechi 1.064,98 €;
  - frequenza, assegno e inabilità 340,71 €;
  - limite di reddito 5.852,21 €.
- **Schede INPS** (ciechi, sordi, comunicazione, frequenza, accompagnamento, inabilità, assegno mensile, L. 388/2000): mensilità, età e soglie della scala.
- **Riforma:**
  - msg 637/2026: Roma tra le 40 province dal 1/3/2026, dal 1/1/2027 in tutta Italia;
  - msg 4465/2024: 90, 15 e 30 giorni, certificato come istanza;
  - brochure INPS di maggio 2026: WHODAS a 36 domande solo per gli adulti.
- **Allegati del DM 94/2025:** fasce di diabete, autismo e sclerosi multipla confermate. Classi, HbA1c, WHODAS, Vineland ed EDSS erano già stati letti a vista sul PDF della GU 147/2025 nella verifica del 29/11/2026 (`vault/riferimenti/invalidita-casi/verifica-2026-11-29.md`, righe 48-57).
- **Altri controlli:**
  - nessun prezzo nei testi;
  - WhatsApp da `consts.ts`;
  - nessuna urgenza finta;
  - minori e over 67 senza percentuale nel titolo e nel messaggio WhatsApp;
  - la chat non dà percentuali (regola nelle istruzioni e filtro `togliPercentuali` nella funzione).

## Da ricontrollare
- **Regolamento dell'art. 12, c. 1, del D.Lgs. 62/2024:** il termine per adottarlo era il 30/11/2026 (DL 202/2024 art. 19-quater). Quando esce, il DM 94 smette di valere (DL 19/2026 art. 7 c. 1) e cambiano le schede DM 94, le domande del passo 3 e la FAQ. Ricerca del 30/11/2026: nessun atto trovato. C'è il controllo programmato del 2/12/2026 in `docs/aggiornamenti-programmati.md`.
