# Cecità civile, sordità civile, sordocecità: stato delle norme al 29/11/2026

Ricerca per il calcolatore di invalidità civile del Centro Pratiche Flaiano (tabella DM Sanità 5/2/1992).

## Legenda e limiti della verifica

- **[V-INPS]** = confermato su atto, scheda o circolare INPS letti oggi.
- **[V-GU]** = confermato sul PDF della Gazzetta Ufficiale letto oggi.
- **[V-NORM]** = confermato sul testo Normattiva letto oggi.
- **[SEC]** = trovato solo su fonte non primaria (copia dell'atto su sito di terzi, tabella regionale, documento di studio). Va riletto sulla fonte primaria.
- **DA VERIFICARE** = non confermato sulla fonte primaria. Indico l'URL da controllare a mano.

**Problemi tecnici incontrati (non aggirati):**
- Normattiva restituisce "Errore nel caricamento" per la maggior parte degli URL `uri-res/N2Ls`. Per gli ELI di L. 138/2001, L. 68/1999 e D.Lgs. 62/2024 compare solo l'art. 1, senza gli articoli operativi. Le pagine Normattiva e Gazzetta Ufficiale si caricano in modo dinamico.
- `parlamento.it` e `salute.gov.it` hanno rifiutato il fetch (`salute.gov.it` mostra una pagina di controllo anti-bot).
- Un tentativo di scaricare le schede INPS con `curl` è stato negato dal sistema dei permessi. Non l'ho aggirato e ho usato solo WebFetch.
- Le schede INPS si leggono solo con WebFetch partendo dall'offset 100000 (il testo utile viene dopo i menu).

**Fonti primarie lette con successo:**
- Schede INPS (aggiornate al 20/07/2026): pensione ciechi assoluti, pensione ciechi parziali, pensione sordi, indennità di comunicazione, indennità di accompagnamento ciechi assoluti.
- Circolare INPS 153/2025 e messaggio INPS 628/2026 (importi 2026).
- Messaggio INPS sulla sordocecità (1445KEY).
- Linee guida INPS per l'accertamento degli stati invalidanti (1444KEY).
- Messaggi e news INPS sulla riforma (635/2026, brochure, delibera CIV 4/2026).
- GU n. 161 del 13/7/2010 (L. 107/2010) e GU n. 63 del 16/3/2006 (art. 1 L. 95/2006).

---

## 0. Sintesi operativa per il calcolatore

1. **Cecità civile e sordità civile sono status giuridici, non percentuali.** Si riconoscono se la persona rientra nelle definizioni di legge (visus e campo visivo per la cecità; età di insorgenza e dB per la sordità). Il calcolatore non deve produrre una percentuale per queste condizioni: deve segnalare "possibile cecità/sordità civile, accertamento specifico".
2. **Cecità totale e parziale (L. 138/2001 artt. 2-3):** sono le categorie che aprono le prestazioni da cieco (pensione, accompagnamento, indennità speciale). Le categorie ipovedenti (artt. 4-6) NON danno prestazioni economiche da cieco: si valutano come invalidità civile in percentuale (DM 1992).
3. **Sordità civile:** serve sordità prelinguale (congenita o acquisita entro i 12 anni) con ipoacusia di almeno 75 dB HTL sull'orecchio migliore (60 dB per l'indennità di comunicazione ai minori di 12 anni). Sotto soglia, o con insorgenza dopo i 12 anni, si valuta come invalidità civile (tabella uditiva DM 1992).
4. **Sordocecità (L. 107/2010):** si riconosce solo a chi ha già (o ottiene) sia la cecità civile sia la sordità civile. Le prestazioni sono unificate.
5. **Riforma D.Lgs. 62/2024:** cecità, sordità e sordocecità restano accertamenti distinti dentro la valutazione di base (art. 5, c. 1, lett. b-d, **[SEC]**). Non risulta alcun cambio di requisiti, ma l'integrazione dei medici specialisti nelle nuove UVB resta DA VERIFICARE.

---

## 1. Cecità civile (L. 138/2001) e differenza con la L. 382/1970

### 1.1 Atti

| Atto | Contenuto | Stato della verifica |
|---|---|---|
| L. 27/5/1970 n. 382 | Assistenza ai ciechi civili: definizione storica di cieco civile e pensione. Citata come base della cecità civile da INPS e dalla delega L. 227/2021 (note del D.Lgs. 62/2024). | **[V-INPS]** richiamata nelle linee guida INPS: https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1444KEY-linee_guida_accertamento_degli_stati_invalidanti.pdf . Testo primario: DA VERIFICARE su normattiva.it. |
| L. 3/4/2001 n. 138 | "Classificazione e quantificazione delle minorazioni visive e norme in materia di accertamenti oculistici". GU n. 93 del 21/4/2001. In vigore dal 6/5/2001. | Titolo, data e GU **[V-NORM]** (ELI https://www.normattiva.it/eli/id/2001/04/21/001G0193/CONSOLIDATED). Testo artt. 2-6 NON leggibile su Normattiva/GU: vedi tabella 1.2. |
| L. 138/2001 art. 1 | La classificazione ha natura tecnico-scientifica e **non modifica la normativa vigente su prestazioni economiche e sociali in campo assistenziale**. | **[V-NORM]** (stesso ELI). |

### 1.2 Categorie L. 138/2001 (artt. 2-6)

Il testo degli artt. 2-6 non è stato letto sulla fonte primaria. I valori sono stati presi dalla copia dell'atto su normativainclusione.it (**[SEC]**, https://www.normativainclusione.it/files/2021/07/2001-L-138-Disabilita-visiva.pdf). Il campo visivo è confermato anche dalla Tabella B delle linee guida INPS **[V-INPS]**. Gli stessi valori compaiono nel DDL S. 1053/2019, che li riporta come testo vigente da sostituire (senato.it, **[SEC]**). **Tutta la colonna "visus" va riletta su Normattiva.**

| Categoria | Articolo | Visus (anche con correzione) | Residuo perimetrico binoculare | Conferma |
|---|---|---|---|---|
| Ciechi totali | art. 2 | Assenza della vista in entrambi gli occhi; oppure mera percezione di ombra e luce o del moto della mano in entrambi gli occhi o nell'occhio migliore | inferiore al 3% | [SEC]; campo visivo <3% = "cecità assoluta" [V-INPS] |
| Ciechi parziali | art. 3 | non superiore a 1/20 in entrambi gli occhi o nell'occhio migliore | inferiore al 10% | [SEC]; campo 3-9% = "cecità parziale" [V-INPS] |
| Ipovedenti gravi | art. 4 | non superiore a 1/10 in entrambi gli occhi o nell'occhio migliore | inferiore al 30% | [SEC]; campo 10-29% [V-INPS] |
| Ipovedenti medio-gravi | art. 5 | non superiore a 2/10 | inferiore al 50% | [SEC]; campo 30-49% [V-INPS] |
| Ipovedenti lievi | art. 6 | non superiore a 3/10 | inferiore al 60% | [SEC]; campo 50-59% [V-INPS] |

**Note:**
- Le linee guida INPS **[V-INPS]** aggiungono due criteri pratici. Il "contar dita" equivale a cecità parziale. Il "motu manu" (percezione luce o ombra-luce) equivale al requisito per la cecità assoluta.
- Il visus si valuta dopo correzione con lenti, purché non si crei anisometropia intollerabile.
- Il Tabella B INPS misura il campo visivo con perimetria computerizzata, metodo Zingirian-Gandolfo.

### 1.3 Differenza con la L. 382/1970 e le categorie "storiche" (come le descrive INPS)

La scheda INPS "L'invalidità civile" **[V-INPS]** (https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.49810.l-invalidit-civile.html, aggiornata al 28/4/2025) elenca le categorie di cieco civile:

| Categoria storica | Requisito INPS | Stato |
|---|---|---|
| Ciechi assoluti | assenza di residuo visivo in entrambi gli occhi | in vigore |
| Ciechi parziali "ventesimisti" | residuo visivo non superiore a 1/20 in entrambi gli occhi, con eventuale correzione | in vigore |
| "Decimisti" | residuo visivo tra 1/10 e 1/20 | L. 66/1962: provvidenza abolita, salvo chi ne era già titolare |

La L. 138/2001 non ha abrogato le prestazioni: ha fissato la classificazione tecnica (art. 1). Le prestazioni restano legate ai concetti di cieco assoluto e ventesimista (L. 382/1970, L. 508/1988, L. 131/2001).

**Discrepanza da sciogliere:** la scheda INPS sulla pensione ai ciechi parziali scrive "inferiore a 1/20", ma la L. 131/2001 art. 1, richiamando l'art. 3 della L. 508/1988, parla di "non superiore ad un ventesimo" **[V-NORM]** (ELI https://www.normattiva.it/eli/id/2001/04/19/001G0184/ORIGINAL). Il testo di legge fa fede: soglia inclusiva (1/20 compreso).

### 1.4 Chi valuta

| Fase | Soggetto | Fonte | Stato |
|---|---|---|---|
| Procedura ordinaria (fuori dalle province sperimentali) | Commissione medico-legale (ASL integrata con medico INPS, oppure Centri medico-legali INPS in regione convenzionata). Il verbale riconosce la cecità. | Scheda INPS accertamento sanitario https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.domanda-invalidita-civile-e-accertamento-sanitario-50004.accertamento-sanitario.html | **[V-INPS]**. La scheda NON dice che serva l'oculista in commissione: DA VERIFICARE (L. 138/2001 e L. 295/1990 sulla "commissione integrata"). |
| Procedura sperimentale (UVB) | Unità di Valutazione di Base INPS | Vedi sezione 6 | **[V-INPS]** per la composizione generale |

**Verifica specifica sull'oculista:** il messaggio INPS 1445KEY (sordocecità) cita la commissione ex art. 4 L. 104/1992 "integrata da due specialisti, uno per la cecità e uno per la sordità" **[V-INPS]**. Per la sola cecità civile non ho trovato su fonte primaria letta il testo che dica "integrata da un oculista". Va quindi verificato su normattiva.it (L. 295/1990 art. 1, L. 138/2001) o sul messaggio INPS pertinente.

---

## 2. Cosa spetta a ogni categoria (importi 2026)

**Fonti degli importi:**
- Circolare INPS n. 153 del 19/12/2025, Allegato 2, tabelle M.1, M.2 e M.3: https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/12/Circolare_15109/Allegati/16486_Circolare-numero-153-del-19-12-2025_Allegato-n-2.pdf
- Messaggio INPS n. 628 del 23/2/2026, che rettifica le tabelle M.1, M.2 e M.3: https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/02/Circolare_15173/Allegati/16580_Messaggio-numero-628-del-23-02-2026.pdf

**ATTENZIONE, errore nelle tabelle provvisorie:** nell'Allegato 2 originale (valori provvisori) comparivano indennità speciale 238,14 e comunicazione 274,17. Il messaggio 628/2026 le **rettifica** a 237,14 e 272,13. Usare solo i valori rettificati.

| Categoria | Prestazione | Requisito reddituale | Importo 2026 | Mensilità | Fonte |
|---|---|---|---|---|---|
| Cieco assoluto (non ricoverato) | Pensione ai ciechi civili assoluti | Reddito personale annuo fino a **20.029,55 €**; maggiorenne | **368,46 €** | 13 | **[V-INPS]** scheda https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.pensione-ai-ciechi-civili-assoluti.html ; circ. 153/2025 all. 2 tab. M.1 |
| Cieco assoluto ricoverato | Pensione | stesso limite | **340,71 €** (scheda INPS; la tab. M.1 lo riporta come fascia 6 e 8) | 13 | **[V-INPS]** idem |
| Cieco assoluto | Indennità di accompagnamento (L. 508/1988) | **Nessun requisito di reddito né di età** | **1.064,98 €** | 12 | **[V-INPS]** scheda https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.50081.indennit-di-accompagnamento-ai-ciechi-civili-assoluti.html ; circ. 153/2025 all. 2 (valore non toccato dal msg 628) |
| Cieco parziale (ventesimista) | Pensione ai ciechi parziali | Reddito personale annuo fino a **20.029,55 €**; maggiorenne; nessun limite di età | **340,71 €** | 13 | **[V-INPS]** scheda https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.pensione-ai-ciechi-civili-parziali-ventesimisti-.html ; msg 628/2026 tab. M.1 |
| Cieco parziale (ventesimista) | Indennità speciale (L. 508/1988 art. 3; importo L. 131/2001) | Indipendente dal reddito | **237,14 €** (rettificato) | Numero mensilità DA VERIFICARE | msg INPS 628/2026 tab. M.1 **[V-INPS]**. La scheda INPS dedicata all'indennità speciale non era leggibile (URL con errore). |
| Ipovedente grave, medio-grave o lieve | **Nessuna prestazione economica da cieco** | n/d | n/d | n/d | Coerente con le schede INPS, che riconoscono la pensione solo ai ciechi assoluti e parziali, e con L. 138/2001 art. 1 [V-NORM]. |

**Note sugli importi:**
- Cumulo: la pensione ai ciechi assoluti è cumulabile con l'accompagnamento. Tutte le schede INPS indicano compatibilità con il lavoro e con le pensioni dirette di invalidità.
- Ricovero: l'accompagnamento spetta per intero anche in istituto pubblico. Riduzione di 93 € al mese mentre il cieco assoluto usufruisce dell'accompagnamento da parte di un volontario del servizio civile **[V-INPS]**.
- Incompatibilità: le prestazioni sono incompatibili con le analoghe per cause di guerra, lavoro o servizio (diritto di opzione) **[V-INPS]**. L'accompagnamento è cumulabile con l'indennità di comunicazione e con l'accompagnamento per invalido civile totale solo se concessi per minorazioni distinte (pluriminorati) **[V-INPS]**.
- Cittadinanza e soggiorno: cittadinanza italiana; per UE iscrizione anagrafica; per extra-UE permesso di soggiorno di almeno un anno (art. 41 T.U. Immigrazione) **[V-INPS]**.
- Confronto: l'accompagnamento per invalido civile totale è 551,53 € nel 2026 (msg 628/2026 tab. M.3 [V-INPS]).

### 2.1 Altri benefici legati a cecità e ipovisione (DA VERIFICARE su fonte primaria)

| Beneficio | Cosa risulta | Fonte | Stato |
|---|---|---|---|
| Esenzione ticket: codice **C05** (ciechi) | "Ciechi (cecità totale o residuo visivo di 1/10 o meno in entrambi gli occhi) riconosciuti dalla commissione ciechi civili". Esenzione nazionale, copertura totale per le prestazioni specialistiche LEA. Norme: art. 6 DM 1/2/1991; art. 6 L. 482/1968 come modificata dalla L. 68/1999. La tabella NON menziona gli ipovedenti. | Tabella regionale Lombardia (marzo 2026): https://www.regione.lombardia.it/content/dam/rl/canali-tematici-servizi/01-sanita/07-ticket-ed-esenzioni/ticket-esenzioni-prerstazioni-ssr/Tabella%20complessiva%20esenzioni%20specialistica%20ambulatoriale_20260305.docx | **[SEC]**: atto regionale. DA VERIFICARE su DM 1/2/1991, DPCM 12/1/2017 e L. 482/1968. Nota: la soglia "1/10" è più ampia di 1/20, quindi include i "decimisti". |
| Collocamento mirato (L. 68/1999) | L'art. 1, c. 1 della L. 68/1999 include non vedenti e sordomuti (come definiti da L. 382/1970 e L. 381/1970) tra i beneficiari. | Normattiva non leggibile (ELI https://www.normattiva.it/eli/id/1999/03/23/099G0124/CONSOLIDATED, URN https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1999-03-12;68) | **DA VERIFICARE**. Il "ventesimista" è "non vedente" ai fini L. 68? Va letto l'art. 1 c. 1 lett. b) e la nozione di non vedente (art. 1 L. 68). Gli ipovedenti accedono solo con invalidità >45% (percentuale DM 1992), da verificare. |
| Legge 104/1992 | Per i sordi: l'INPS (Commissione Medica Superiore, comunicazione del 13/10/2011) dispone che nelle verifiche per handicap sia riconosciuta la connotazione di gravità (art. 3 c. 3 L. 104/1992). Per i ciechi: non trovato. | https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1447KEY-handicap_e_sordita.pdf | **[V-INPS]** per i sordi (documento del 2011, può essere superato: DA VERIFICARE). Ciechi: DA VERIFICARE. |

---

## 3. Sordità civile (L. 381/1970 come modificata dalla L. 95/2006)

### 3.1 Definizione e atti

| Atto | Contenuto | Verifica |
|---|---|---|
| L. 26/5/1970 n. 381 | Assegno di assistenza ai sordomuti; art. 1 c. 2 definiva il sordomuto. | Citata in L. 95/2006 e INPS. Testo primario DA VERIFICARE. |
| **L. 20/2/2006 n. 95**, art. 1 | Comma 1: in tutte le disposizioni vigenti "sordomuto" è sostituito da "sordo". Comma 2: nuovo secondo comma dell'art. 1 L. 381/1970. È sordo il minorato sensoriale dell'udito con sordità congenita o acquisita **durante l'età evolutiva** che ha compromesso il normale apprendimento del linguaggio parlato; esclusa la sordità esclusivamente psichica o dovuta a guerra, lavoro o servizio. Comma 3: "accertamento del sordomutismo" diventa "accertamento della condizione di sordo". | **[V-GU]** GU n. 63 del 16/3/2006 (https://www.gazzettaufficiale.it/eli/gu/2006/03/16/63/sg/pdf) e **[V-NORM]** (https://www.normattiva.it/eli/id/2006/03/16/006G0116/ORIGINAL). Entrata in vigore 31/3/2006. |
| Soglie in dB (75 e 60) | Ricondotte da INPS alla L. 95/2006 (pensione) e alla L. 508/1988 (indennità di comunicazione). | Gli artt. successivi della L. 95/2006 non erano leggibili sulla fonte primaria; le soglie sono **[V-INPS]** (schede e linee guida), non verificate sul testo di legge. |

### 3.2 Requisiti sanitari e prestazioni

| Caso | Requisito sanitario | Chi valuta | Prestazione | Reddito | Importo 2026 | Fonte |
|---|---|---|---|---|---|---|
| Sordo adulto 18-67 anni | Sordità congenita o acquisita entro i 12 anni, ipoacusia **>= 75 dB HTL** (media 500, 1000 e 2000 Hz) sull'orecchio migliore, tale da rendere difficile l'apprendimento del linguaggio. Esclusa sordità solo psichica o da guerra, lavoro o servizio. | Commissione medico-legale (ordinaria) o UVB (sperimentazione) | **Pensione ai sordi** | Limite personale **20.029,55 €** | **340,71 €** x 13. Al compimento dell'età dell'assegno sociale (67 anni nel 2026) si trasforma in assegno sociale sostitutivo. | **[V-INPS]** https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.pensione-ai-sordi.html ; msg 628/2026 tab. M.2 |
| Sordo minore di 12 anni | Ipoacusia **>= 60 dB HTL** (media 500-1000-2000 Hz) sull'orecchio migliore | idem | **Indennità di comunicazione** | Nessuno | **272,13 €** x 12 | **[V-INPS]** scheda https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.indennit-di-comunicazione-ai-sordi.html ; msg 628/2026 tab. M.2 (rettifica del 274,17 provvisorio) |
| Sordo oltre i 12 anni | Ipoacusia **>= 75 dB HTL** con insorgenza dimostrata **prima** dei 12 anni | idem | Indennità di comunicazione (senza limiti di età) | Nessuno | 272,13 € x 12 | **[V-INPS]** idem |
| Sordo con ipoacusia < 75 dB beneficiario di indennità (minorenne con 60-74 dB) | Visita di revisione al termine dell'età evolutiva | idem | Revisione | n/d | n/d | **[V-INPS]** linee guida INPS 1444KEY |

**Compatibilità e incompatibilità [V-INPS]:**
- L'indennità di comunicazione e la pensione ai sordi sono compatibili con il lavoro.
- L'indennità spetta per intero anche in caso di ricovero.
- Incompatibili con le analoghe prestazioni per causa di guerra, lavoro o servizio (opzione per il trattamento più favorevole).
- L'indennità di comunicazione è cumulabile con l'accompagnamento (per invalido civile totale o cieco assoluto) se concessi per minorazioni distinte.
- La pensione ai sordi è compatibile con le prestazioni di guerra, lavoro o servizio per menomazione diversa, e con le pensioni dirette di invalidità.

**Note terminologiche [V-INPS, linee guida 1444KEY]:**
- "Sordo" equivale a "sordo pre-linguale" (L. 508/1988) e "sordomuto" (L. 381/1970).
- Il limite dell'età evolutiva è il compimento del 12° anno. Per i casi incerti conta la valutazione del linguaggio parlato e dei poteri comunicativi.

### 3.3 Altri benefici sordità

- Esenzione ticket **C06**: "sordi dalla nascita o prima dell'apprendimento della lingua parlata", art. 6 DM 1/2/1991; art. 7 L. 482/1968 come modificata dalla L. 68/1999; L. 95/2006 (tabella Lombardia, **[SEC]**; DA VERIFICARE sulle norme).
- Collocamento mirato L. 68/1999: sordomuti inclusi (**DA VERIFICARE**, vedi 2.1).
- Handicap con connotazione di gravità: vedi 2.1 (**[V-INPS]**, 2011).
- DM 2 agosto 2007 (applicabile alle revisioni, richiamato da INPS 2011): DA VERIFICARE su Normattiva.

---

## 4. Sordocecità (L. 24/6/2010 n. 107)

| Elemento | Contenuto | Fonte | Verifica |
|---|---|---|---|
| Natura | Riconosciuta come **disabilità specifica unica** (art. 1) | GU n. 161 del 13/7/2010: https://www.gazzettaufficiale.it/eli/gu/2010/07/13/161/sg/pdf | **[V-GU]** (testo letto) |
| Definizione | Sono sordociechi le persone a cui sono riconosciute **entrambe** le minorazioni: sordità civile e cecità civile | idem; ripresa dal messaggio INPS 1445KEY | **[V-GU]**, **[V-INPS]** |
| Chi accerta | ASL con commissione medica ex art. 4 L. 104/1992, **integrata da due specialisti (uno per la cecità, uno per la sordità)**, in **un'unica visita**. Per INPS anche un medico INPS; validazione finale della UO Medico legale. | L. 107/2010 art. 3; messaggio INPS: https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1445KEY-la_sordocecita.pdf | **[V-GU]**, **[V-INPS]** |
| Requisito | Possesso dei requisiti già previsti per cecità civile e sordità civile (non una soglia nuova) | art. 3 c. 2 | **[V-GU]** |
| Prestazioni | Indennità di cecità civile e di sordità civile erogate in **forma unificata**. Chi aveva trattamenti separati li vede unificati. Restano i benefici assistenziali e per l'inserimento lavorativo già previsti. | L. 107/2010 art. 2 c. 2-4 (sintesi dal PDF della GU); INPS cita l'art. 3 c. 3 | **[V-GU]**. Piccola discrepanza di numerazione tra GU (art. 2) e INPS (art. 3): DA VERIFICARE |
| Importi 2026 | Nessun importo specifico "sordocieco" trovato: è la somma delle prestazioni da cieco (pensione, accompagnamento, indennità speciale) e da sordo (indennità di comunicazione), con i limiti di incompatibilità sopra. | n/d | **DA VERIFICARE** il messaggio INPS di istruzioni sull'erogazione unificata (il messaggio 1445KEY lo rinvia a "successivo messaggio") |
| Verifica INPS | Il verbale è sottoposto alla verifica delle commissioni provinciali INPS | art. 3 c. 3 | **[V-GU]** |

---

## 5. Sotto soglia: valutazione come invalidità civile in percentuale

La regola generale è confermata da INPS **[V-INPS]**: se l'ipoacusia è inferiore a 75 dB, o non è insorta nell'età evolutiva, "rientra nell'invalidità civile" (linee guida 1444KEY). Allo stesso modo le minorazioni visive che non raggiungono la cecità totale o parziale (ipovisione) si valutano in percentuale. Resta fermo che l'art. 1 L. 138/2001 impedisce che la classificazione ipovedenti attribuisca da sola prestazioni economiche [V-NORM].

**Fonte dei valori percentuali:** le Linee guida INPS per l'accertamento degli stati invalidanti (https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1444KEY-linee_guida_accertamento_degli_stati_invalidanti.pdf) riproducono le tabelle del DM 5/2/1992. Non ho letto il testo del DM sulla Gazzetta Ufficiale (GU n. 47 del 26/2/1992, S.O.): **DA VERIFICARE il confronto cifra per cifra con il DM prima di usare i valori nel codice**. Data di edizione delle linee guida non rilevata.

### 5.1 Apparato visivo

**Tabella A (visus, valori per coppia di occhi) [V-INPS]:** matrice di percentuali. Estratto verificato:
- 9-8/10 + 9-8/10 = 0%.
- 9-8/10 + occhio cieco (0/100) = 30%. Questo coincide con la voce "cecità monoculare, altro occhio normale = 30%" (ICD 369.60).
- 1/10 + 1/10 = 60%.
- 5/100 + 5/100 = 80%.
- 0/100 + 0/100 = 100% (cecità assoluta bilaterale, ICD 369.02).
- Equivalenze: 5/100 = 1/20; 10/100 = 1/10.

Riga per riga, la matrice completa si legge a pag. 97-104 delle linee guida (estratto sopra solo parziale).

**Tabella B (campo visivo residuo binoculare) [V-INPS]:**

| Campo visivo residuo | Categoria | % di invalidità |
|---|---|---|
| 80-99% | ipovisione molto lieve | 5% |
| 60-79% | ipovisione molto lieve | 10% |
| 50-59% | ipovisione lieve (art. 6 L. 138/2001) | 20% |
| 30-49% | ipovisione medio-grave (art. 5) | 40% |
| 10-29% | ipovisione grave (art. 4) | 60% |
| 3-9% | cecità parziale | 80% |
| <3% | cecità assoluta | 100% |

**Combinazione di deficit centrale (a) e periferico (b):** a + b - (a x b / 2), con a e b in frazione di 1. Esempio INPS: 40% e 30% danno 64% **[V-INPS]**. Per più infermità vale in generale la formula di Balthazard o quella citata nei criteri generali (INPS linee guida).

**Altre voci visive rilevanti (ICD-9, [V-INPS]):** cataratta 5%, glaucoma acquisito 10%, glaucoma congenito 20%, diplopia 5-30%, nistagmo 10%, strabismo 10%, ptosi 5-10%.

Nota: il visus si considera con correzione diottrica ottimale. Gli esami non dipendenti dalla collaborazione (OCT, ERG, PEV) servono a verificare l'attendibilità.

### 5.2 Apparato uditivo

**Criteri [V-INPS, linee guida 1444KEY]:**
- Si somma la perdita in dB HTL alle frequenze 500, 1000 e 2000 Hz per ciascun orecchio. Si applica la tabella per ipoacusie con somma fino a 275 dB.
- Misura a orecchio nudo (senza protesi, con impianto cocleare spento).
- Ipoacusie protesizzabili (somma <= 275 dB sull'orecchio migliore): **riduzione di 9 punti percentuali**.
- Conversione da dB SPL a HTL: sottrarre 11 (500 Hz), 6,5 (1000 Hz), 8,5 (2000 Hz).

**Valori principali:**

| Condizione | % |
|---|---|
| Sordità monolaterale totale | 15% |
| Sordità bilaterale totale (tabella, somma massima 275+275 dB) | 58,5% |
| Perdita uditiva bilaterale > 275 dB nell'orecchio migliore | 65% |
| Sordo con perdita bilaterale grave e fonologopatie audiogene evidenti | 80% |
| Perdita bilaterale <= 275 dB nell'orecchio migliore | da tabella 0-59% |
| Acufeni permanenti | 5% |
| Otosclerosi monolaterale / bilaterale | 11% / 20% |
| Sindrome vertiginosa periferica unilaterale / bilaterale | 11-20% / 31-40% |

La tabella incrociata completa (orecchio peggiore x orecchio migliore, righe e colonne a intervalli di 15 dB) è nel file INPS, pag. 93-96.

**Nota di cautela:** un sordo che non soddisfa il requisito prelinguale non è "sordo civile", anche con 100 dB di perdita: prende solo la percentuale della tabella (fino a 80% se con fonologopatie audiogene). Può quindi ottenere, a seconda della percentuale, assegno o pensione di invalidità, ma **non l'indennità di comunicazione né la pensione ai sordi**.

---

## 6. Riforma D.Lgs. 62/2024: cambia qualcosa per cecità e sordità?

### 6.1 Cornice normativa

| Elemento | Contenuto | Fonte | Verifica |
|---|---|---|---|
| D.Lgs. 3/5/2024 n. 62 | Definizione di condizione di disabilità, valutazione di base, valutazione multidimensionale, progetto di vita. GU 14/5/2024. | https://www.normattiva.it/eli/id/2024/05/14/24G00079/CONSOLIDATED | **[V-NORM]** solo art. 1 e note. Gli articoli operativi NON leggibili. |
| Delega L. 227/2021 (richiamata nelle note) | La valutazione di base comprende gli accertamenti di invalidità civile (L. 118/1971), cecità civile (L. 382/1970), sordità civile (L. 381/1970), sordocecità (L. 107/2010). Richiama anche l'aggiornamento della tabella DM 5/2/1992. | note all'art. 1, Normattiva | **[V-NORM]** |
| Art. 5, c. 1, lett. a)-d) | La valutazione di base comprende: invalidità civile; cecità civile (L. 382/1970 e L. 138/2001); sordità civile (L. 381/1970); sordocecità (L. 107/2010). | Copia del testo su osservatoriodisabilitahumanhall.unimi.it | **[SEC]**: DA VERIFICARE numerazione e testo vigente su Normattiva |
| Art. 12 | Regolamento per aggiornare le definizioni e i criteri del DM 5/2/1992 (tabelle percentuali per l'art. 5 c. 1 lett. a, cioè solo invalidità civile) | stessa copia | **[SEC]**. Il termine originario (30/11/2025) non risulta rispettato: DA VERIFICARE se il regolamento esiste. Nessun riscontro trovato nelle ricerche. |
| Prestazioni già in godimento | Salvaguardate dall'art. 35 (nella versione originaria fino al 31/12/2025) | stessa copia | **[SEC]**: DA VERIFICARE le date aggiornate dal DL 202/2024 e dal DL 19/2026 |

**Punto importante per il calcolatore:** secondo la copia consultata, le tabelle percentuali dell'art. 12 valgono "solo ai fini dell'art. 5, c. 1, lett. a)", cioè l'invalidità civile. Cecità, sordità e sordocecità restano accertamenti distinti, a requisiti di legge (**[SEC]**: DA VERIFICARE).

### 6.2 Calendario operativo (INPS)

| Data | Evento | Fonte |
|---|---|---|
| 1/1/2025 | Prima fase sperimentale (9 province, tra cui Frosinone) | msg INPS 635/2026 [V-INPS] |
| 30/9/2025 | Seconda fase (11 province/territori) | msg INPS 635/2026 [V-INPS] |
| **1/3/2026** | **Terza fase: 40 province più Bolzano, tra cui ROMA** | News INPS: https://www.inps.it/content/inps-site/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.03.avviata-la-terza-fase-sperimentale-della-riforma-della-disabilit.html **[V-INPS]** |
| 20/2/2026 | Nuova composizione UVB (DL 19/2026 art. 7) | msg INPS 635/2026: https://www.informazionefiscale.it/IMG/pdf/16581_messaggio-numero-635-del-23-02-2026.pdf **[V-INPS]** (copia dell'atto INPS su sito di terzi) |
| 1/6/2026 | Procedura over 70 non autosufficienti (anche con domanda per cecità/sordità, ove si segua l'iter pre-riforma) | Brochure INPS [V-INPS] |
| 31/12/2026 | Fine della sperimentazione. Fuori dalle province sperimentali la procedura precedente vale fino a questa data. | Schede INPS [V-INPS] |
| **1/1/2027** | Piena applicazione; INPS unico titolare dell'accertamento | msg 635/2026, news INPS [V-INPS] |

### 6.3 Cosa cambia in concreto (verificato su INPS)

| Aspetto | Prima | Nelle province sperimentali (es. Roma dal 1/3/2026) | Fonte |
|---|---|---|---|
| Avvio | Domanda amministrativa del cittadino + certificato medico | Il **certificato medico introduttivo** inviato dal medico certificatore all'INPS basta (nessuna domanda amministrativa) | Scheda INPS accompagnamento ciechi [V-INPS]; news INPS |
| Accertamento | Commissione ASL integrata / Centro medico-legale INPS | **Unità di Valutazione di Base (UVB)** INPS: presidente medico INPS (medicina legale, del lavoro o equipollenti), un medico INPS, un professionista sanitario delle associazioni (ANMIC, UICI, ENS, ANFFAS), una figura psicologica o sociale. Per i minori almeno un medico pediatra o neuropsichiatra infantile. Quorum 3. | msg 635/2026 [V-INPS] |
| Esito | Verbale con percentuale o status | Certificato finale di valutazione di base; il progetto di vita si chiede dopo | Brochure INPS [V-INPS] |
| Dati socio-economici | In domanda | Servizio INPS dedicato (SPID/CIE, o patronato) | Brochure INPS [V-INPS] |
| Prestazioni economiche | Pensione, accompagnamento, indennità speciale, comunicazione | **Invariate**: gli importi 2026 e i requisiti nelle schede INPS aggiornate al 20/7/2026 sono quelli sopra; le schede parlano della nuova procedura solo come modalità di accertamento | Schede INPS [V-INPS] |

**Cosa NON ho trovato (DA VERIFICARE):**
1. Un atto che modifichi le soglie di L. 138/2001, L. 95/2006 o L. 107/2010. Dalle fonti INPS lette non risulta alcuna modifica. Il DDL S. 1053/2019 (senato.it) propone di riscrivere la classificazione visiva con un "coefficiente visivo residuo"; non risulta approvato (stato al 18/12/2022 sulla pagina letta). DA VERIFICARE se sia stato esaminato.
2. Se e come le UVB includano oculista e otorinolaringoiatra per cecità e sordità. Il messaggio 635/2026 non ne parla; prevede un professionista sanitario delle associazioni ANMIC, UICI, ENS, ANFFAS.
3. Se la sordocecità richieda ancora i due specialisti (L. 107/2010 art. 3) nella UVB.
4. Se il regolamento ex art. 12 (nuove tabelle) sia stato emanato. Fino ad allora la tabella del DM 5/2/1992 resta quella di riferimento, e l'INPS la usa nelle linee guida.
5. Il testo vigente degli artt. 5, 9, 12, 33, 35, 39, 40 del D.Lgs. 62/2024 come modificato da DL 202/2024 (art. 19-quater), D.Lgs. 164/2024 e DL 19/2026 art. 7. Testo letto solo su copia non primaria.

---

## 7. Elenco consolidato "DA VERIFICARE" con URL

| # | Cosa | Dove controllare |
|---|---|---|
| 1 | Testo letterale L. 138/2001 artt. 2-6 (visus e campo per categoria) | https://www.normattiva.it/eli/id/2001/04/21/001G0193/CONSOLIDATED (aprire "visualizza atto intero") |
| 2 | Composizione commissione per ciechi civili con oculista | L. 295/1990 art. 1, L. 138/2001, messaggi INPS su cecità civile |
| 3 | L. 382/1970 e L. 381/1970 (testo) | normattiva.it, ricerca per estremi |
| 4 | Soglie 75/60 dB nel testo di legge (L. 95/2006 artt. successivi, L. 508/1988) | https://www.normattiva.it/eli/id/2006/03/16/006G0116/ORIGINAL (atto intero) |
| 5 | Numero di mensilità e scheda INPS dell'indennità speciale ai ciechi parziali | Scheda INPS "Indennità speciale ai ciechi parziali" (URL provato non valido; cercare sul portale INPS) |
| 6 | Messaggio INPS sull'erogazione unificata ai sordociechi | Ricerca su inps.it "sordocecità prestazione unificata" |
| 7 | L. 68/1999 art. 1 c. 1 (non vedenti e sordomuti) | https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1999-03-12;68 |
| 8 | Esenzioni ticket C05/C06 sulla norma statale | DM 1/2/1991 art. 6; DPCM 12/1/2017 |
| 9 | Confronto cifra per cifra tra le tabelle INPS (1444KEY) e il DM 5/2/1992 | GU n. 47 del 26/2/1992, S.O. (gazzettaufficiale.it) |
| 10 | D.Lgs. 62/2024 testo vigente (art. 5, 12, 35, 39, 40) | https://www.normattiva.it/eli/id/2024/05/14/24G00079/CONSOLIDATED (atto intero) |
| 11 | Regolamento ex art. 12 D.Lgs. 62/2024 (nuove tabelle) emanato o meno | Gazzetta Ufficiale, Ministero della Salute |
| 12 | Handicap grave (L. 104) per i ciechi; attualità della comunicazione INPS 2011 per i sordi | Messaggi INPS recenti |
| 13 | Valore esatto dell'accompagnamento ciechi assoluti 1.064,98 € nelle tabelle rettificate (la scheda INPS lo riporta; il messaggio 628/2026 rettifica solo alcune righe) | Circ. 153/2025 all. 2 tab. M.1 e scheda INPS (già concordi) |
| 14 | "Inferiore a 1/20" (scheda INPS) o "non superiore a 1/20" (L. 508/1988) | L. 508/1988 art. 3; la legge prevale |

---

## 8. Suggerimenti per il calcolatore (da decidere con il titolare)

1. Per cecità e sordità: nessuna percentuale come esito, ma un avviso con la distinzione tra status e percentuale. Mostrare comunque la percentuale DM 1992 "di sicurezza" se l'utente non rientra nello status.
2. Input minimi per la cecità: visus dei due occhi con correzione (o "percezione luce/moto mano"), campo visivo residuo binoculare in %. Output: categoria L. 138/2001 + percentuale DM Tab. A/B (la più alta o combinata con la formula INPS).
3. Input minimi per la sordità: dB HTL medi (500-1000-2000 Hz) per orecchio, età di insorgenza (<= 12 anni sì/no), sordità esclusivamente psichica o da guerra, lavoro o servizio (sì/no). Output: sordo civile oppure percentuale dalla tabella uditiva.
4. Sordocecità: attivare solo se compaiono entrambi gli status.
5. Importi 2026: usare i valori rettificati dal msg 628/2026 (237,14 e 272,13), non quelli dell'Allegato 2 provvisorio.
6. Citare sempre "importi 2026, aggiornamento INPS del 20/7/2026" e prevedere l'aggiornamento annuale (nuova circolare di rivalutazione a dicembre).
