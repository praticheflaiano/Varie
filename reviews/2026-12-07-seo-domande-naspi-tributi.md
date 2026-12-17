# SEO domande reali - gruppo "naspi-tributi" - 07/12/2026

Brief: `brief-naspi-tributi.md` (07/12/2026). Dati: Search Console, ultimi 14 giorni (23/11-06/12/2026). Lavoro in modo A: nessun comando git, build o deploy.

## File modificati

| File | Cosa |
|---|---|
| `content/naspi-disoccupazione/2026-11-13-c2-storico-lazio-come-richiederlo-online.md` | 3 titoletti-domanda nuovi, riga "Modulo" in "In breve", 1 FAQ, fonti ricontrollate, `last_updated` 07/12 |
| `sito/src/pages/siisl.astro` | termine dei 15 giorni corretto (decorre dall'iscrizione d'ufficio), 2 FAQ nuove, 1 FAQ riscritta, 1 link in `related` |
| `sito/src/pages/calcolo-naspi.astro` | title e description con dati concreti, 2 FAQ nuove, 1 FAQ riscritta, aggiornamento 07/12 |
| `content/naspi-disoccupazione/2026-11-27-dimissioni-giusta-causa-naspi.md` | 1 FAQ (SIISL dopo la NASpI), 1 fonte, `last_updated` 07/12 |
| `content/imu-tributi-locali/2026-11-08-imu-saldo-16-dicembre-2026-roma.md` | "In breve" da citazione a tabella, titoletti a domanda con risposta in una riga, sezione "Come ti aiuta… a Roma", 1 FAQ sul costo, verifica aliquote al 07/12 |
| `content/imu-tributi-locali/2026-11-08-tari-roma-esenzione-bonus-sociale-riduzioni.md` | "In breve" da citazione a tabella, regole delle rate dal regolamento di Roma Capitale, avviso non arrivato, rate 2027, FAQ in formato `###`, fonte Caritas tolta |

---

## 1. C2 storico Lazio (4.654 imp., pos. 8,1)

- **seo_title** invariato: "Portale Lazio Lavoro C2 storico online: come richiederlo" (55). Comincia già con la ricerca principale ("portale lazio lavoro c2 storico", 989 imp.).
- **meta_description** invariata (contiene risposta e Roma).
- Titoletti nuovi, ognuno con risposta in una riga in grassetto:
  - "Come si accede al Portale Lazio Lavoro per il C2 storico?" ("portale lazio lavoro c2 storico accedi" 49, "sil.regione.lazio" 40). Aggiunto il Numero Unico Regionale 06 99 500 (lun-ven 8-17.30), preso dalla pagina della Regione.
  - "C'è un modello da compilare per il C2 storico online?" ("modello c2 storico online lazio" 51, pos. 15,1)
  - "Come chiedere il C2 storico online a Roma?" ("c2 storico online roma" 117)
- "In breve": riga nuova "Modulo: nessun modello da scaricare". Introduzione con "Roma e tutto il Lazio".
- FAQ nuova: "Posso chiedere il C2 storico senza SPID?"
- Sezione rinominata "Come ti aiuta il Centro Pratiche Flaiano a Roma" (nome standard).

**Fonti ricontrollate il 07/12/2026**
- Regione Lazio, notizia "Richiesta online del certificato C2 storico" (12/06/2026): https://regione.lazio.it/notizie/lavoro/richiesta-online-certificato-c-due
- Regione Lazio, brochure C2 storico online (5 passaggi, SPID/CIE/CNS): https://regione.lazio.it/sites/default/files/2026-06/LAV-brochure-C2-storico-online.pdf
- Regione Lazio, scheda C2 / Percorso lavoratore: https://www.regione.lazio.it/sites/default/files/2026-03/2_Scheda%20Servizi_C2%20certificato%20storico_completa.pdf
- D.P.R. 445/2000, art. 46 (link normattiva aggiunto).

**Lasciato fuori**: tempi di rilascio (la Regione non li indica); elenco delle sedi dei Centri per l'impiego di Roma (non verificato, si rimanda alla mappa della Regione); se il "Percorso lavoratore" si chiede anche dal portale (la brochure mostra solo "C2 Storico").

## 2. SIISL (4.195 imp., pos. 8,0)

- **title** invariato: "SIISL NASpI: Patto di attivazione digitale, come si fa" (54), già uguale alla ricerca principale (794 imp.). **description** invariata.
- **Correzione di un dato**: la pagina diceva "15 giorni dall'inizio della NASpI". Le "Prime indicazioni operative" del Ministero del Lavoro dicono che il beneficiario è iscritto d'ufficio alla data di accoglimento della domanda e ha **15 giorni dall'iscrizione**. Una notizia del Ministero del 17/12/2024 parla invece di "15 giorni dalla data in cui inizia a fruire" della prestazione. Ho seguito il documento operativo, che è più preciso e coincide con l'SMS dell'INPS ("In data … sei stato iscritto d'ufficio … entro 15 giorni"). Cambiati: `lead`, FAQ "Entro quando devo farlo?", commento in testa.
- Tolto "l'obbligo vale anche se non ricevi il promemoria" (non verificato). Al suo posto il testo del Ministero: riepilogo quando stanno per finire i 15 giorni, poi invito al Centro per l'impiego.
- FAQ:
  - riscritta "SIISL e NASpI: come si fa il Patto di attivazione digitale?" ("siisl naspi patto di attivazione digitale" 794, "siisl attivazione naspi" 63, "come si fa" 57)
  - nuova "Mi è arrivato il messaggio «sei stato iscritto d'ufficio alla piattaforma SIISL... entro 15 giorni»: cosa devo fare?" (testo del messaggio INPS, 44 imp., pos. 6,1)
  - nuova "Dopo la NASpI cosa posso richiedere?" (83 imp., pos. 5,9), con rimando alla guida del blog
- `related`: aggiunto "Finita la NASpI cosa spetta" → `/blog/finita-naspi-cosa-spetta-adi-sfl` (l'articolo che risponde a quella ricerca).

**Fonti**
- Ministero del Lavoro, Prime indicazioni operative per i percettori di indennità di disoccupazione: https://lavoro.gov.it/stampa-e-media/prime-indicazioni-operative-percettori-indennita-disoccupazione
- Ministero del Lavoro, notizia 17/12/2024: https://lavoro.gov.it/notizie/pagine/indicazioni-operative-siisl-beneficiari-naspi-discoll
- INPS, notizia 29/11/2024 sul messaggio n. 4011/2024: https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2024.11.piattaforma-siisl-iscrizione-dei-percettori-naspi-e-dis-coll.html (pagina in JavaScript: testo non letto, solo titolo e data)

## 3. Calcolo NASpI (4.022 imp., CTR 0,3%, pos. 6,8)

- **title** prima: "Calcolo NASpI 2026: importo e durata" → dopo: "Calcolo NASpI 2026: quanto prendi (max 1.584,70 €) e durata" (59; l'importo è calcolato da `NASPI_CONSTANTS.MAX_MONTHLY_CAP`).
- **description** prima: "Calcola quanto prendi di NASpI e per quanti mesi con i valori INPS 2026: massimo … € al mese, -3% dal sesto mese. Gratis, dal patronato di Roma." → dopo: "Calcolo NASpI 2026 online: con 1.800 € di retribuzione media prendi 1.178,36 € lordi al mese, al massimo 1.584,70 €. Stima gratis, patronato a Roma." (148; gli importi sono calcolati con `monthlyAmountFromAverageWage`, come la tabella della pagina). La description è anche il sottotitolo sotto l'h1.
- FAQ nuove: "Quanto prendo di NASpI con 1.200 € al mese?" (900,00 € calcolati); "Quando escono gli importi NASpI 2027?". Riscritta: "Il risultato del calcolatore è netto o lordo? È quello ufficiale?".
- `updated` e riga "Ultimo aggiornamento" al 07/12/2026.
- Dati: per questa pagina il brief non aveva query. Ho usato la ricerca del titolo ("calcolo naspi 2026") e i dati della pagina.

## 4. Dimissioni per giusta causa (621 imp., pos. 12,0)

- Titolo e description invariati: nessuna query del gruppo li giustificava.
- FAQ nuova: "Dopo la NASpI per giusta causa devo fare il SIISL?", con link a `/siisl` (collega i due argomenti del gruppo).
- Fonte aggiunta: indicazioni operative del Ministero del Lavoro (sopra).

## 5. IMU saldo 16 dicembre 2026 (1.045 imp., pos. 8,6)

- **seo_title** invariato: "Scadenza IMU dicembre 2026: saldo mercoledì 16, Roma" (comincia con "scadenza imu dicembre 2026", 129 imp.). **meta_description** invariata.
- "In breve" passato da `> **In breve**` (vietato da 4-bis) a `## In breve` in tabella (7 righe), con il Prenota subito sotto. Tolti il riquadro "SCADENZA" e la tabella "La scadenza in sintesi", che ripetevano lo stesso dato.
- Titoletti a domanda con risposta in una riga: "Chi deve pagare il saldo IMU 2026?", "Come si calcola il saldo IMU 2026?" ("saldo imu 2026" 49), "Come si compila l'F24 del saldo IMU a Roma?", "Cosa succede se paghi l'IMU dopo il 16 dicembre?", "Quali documenti servono per il saldo IMU al CAF?". La risposta in una riga è stata aggiunta anche a "Quali aliquote IMU si usano a Roma per il saldo 2026?".
- "Perché farlo…" + "Non perdere la scadenza…" uniti in "Come ti aiuta il Centro Pratiche Flaiano a Roma", con "anche a distanza, da tutta Italia" (IMU è nell'elenco dei servizi a distanza) e link a `/imu-tari`. Tolto "prenota almeno una settimana prima" (sembrava un'urgenza).
- FAQ nuova: "Quanto costa il calcolo dell'IMU al CAF?", con preventivo su WhatsApp, come dice /prezzi.
- Verifica 07/12/2026: il portale del Dipartimento delle Finanze dice ancora "Non ci sono prospetti delle aliquote relativi all'anno selezionato" per Roma (H501) 2026. Date aggiornate da 26/11 a 7/12.
- Nota: l'articolo resta sopra le 1.600 parole (circa 2.000), come prima.

**Fonte**: https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_imu/risultato.htm?anno=2026&cc=H501

## 6. TARI Roma (3.035 imp., pos. 6,9)

- **seo_title** invariato: "TARI Roma 2026: scadenze rate, esenzione e bonus 25%" (comincia con "tari roma 2026", 263 imp.). **meta_description** invariata.
- Paragrafo nuovo prima di "In breve": "**Quando si paga la TARI a Roma?** Di regola in quattro rate: 28 febbraio, 31 maggio, 31 agosto e 30 novembre. Solo per il 2026 la prima rata è passata al 31 marzo (regolamento TARI di Roma Capitale, artt. 22 e 31)." ("quando si paga la tari a roma" 40)
- "In breve" passato da citazione a tabella (6 righe, una nuova: "Se l'avviso non arriva").
- h2 "Quando si paga la TARI 2026 a Roma?" → "Scadenza TARI Roma 2026: quando si paga?" ("scadenza tari roma 2026" 89). Aggiunte le regole del regolamento: rate in acconto con le tariffe dell'anno prima, saldo e conguaglio nella bollettazione dopo, emissione straordinaria con rata unica al 30 novembre.
- h3 "Quando arriva la TARI a Roma?" → "TARI Roma 2026: quando arriva l'avviso?" ("tari roma 2026 quando arriva" 54): l'avviso deve arrivare entro la prima rata; come arriva (PEC, posta, email su richiesta); si paga anche se non arriva; si scarica dal portale del gestore.
- h3 nuovo "Quando si paga la TARI 2027 a Roma?": regola del regolamento in vigore (prima rata 28 febbraio), con l'avvertenza che fanno fede le date dell'avviso 2027.
- Esenzione: requisiti presi dall'art. 18 (pertinenze: un box o posto auto e una cantina o soffitta; non contano i debiti con una rateizzazione in regola). Tolto "utenza intestata a te", che non è scritto nel regolamento.
- Bonus sociale: aggiunto l'art. 22, comma 3-bis (riconosciuto entro il 30 giugno sulla prima rata utile; il resto con le rate del 31 agosto e del 30 novembre).
- Definizione agevolata: frase al passato (termine 30/11/2026 scaduto).
- Titoletti a domanda con risposta in una riga: "Cos'è il conguaglio della TARI 2026?", "Stai pagando troppo la TARI a Roma?", "Quali documenti servono per il controllo della TARI?". "Se hai pagato in ritardo" ha tenuto il nome per non rompere il link interno, con la risposta in una riga aggiunta.
- "Perché farlo…" + "Paga solo quello che devi…" uniti in "Come ti aiuta il Centro Pratiche Flaiano a Roma" ("ISEE gratis (in ufficio)", controllo degli avvisi AMA anche a distanza).
- FAQ passate da `**Domanda?**` a `### Domanda?`. Le due FAQ sull'esenzione 2027 sono diventate una, ed è stata tolta "Quando scade la TARI 2026", che ripeteva il titoletto. Nuove: "L'avviso TARI non mi è arrivato: devo pagare lo stesso?" e "Quanto costa far controllare la TARI al CAF?" (preventivo, come su /prezzi). In totale 7.
- Fonte Caritas tolta (secondaria). Al suo posto il regolamento di Roma Capitale, con gli articoli.
- Nota: l'articolo resta sopra le 1.600 parole (circa 2.300).

**Fonti verificate il 07/12/2026**
- Roma Capitale, Regolamento TARI approvato con Deliberazione dell'Assemblea Capitolina n. 315 del 9/12/2025 (artt. 18, 22, 31 c. 6), PDF letto per intero: https://www.comune.roma.it/web-resources/cms/documents/Assemblea_Capitolina_315_2025.pdf
- Avviso TARI Roma Capitale "Emissione anno 2026" del 14/01/2026, riportato nella Determinazione del Consiglio regionale del Lazio n. A00088 del 18/02/2026 (rate 31/03, 31/05, 31/08, 30/11/2026): https://consiglio.regione.lazio.it/binary/consiglio_regionale/tbl_provvedimenti_dei_dirigenti/DET_A00088_2026_Tari_2026.pdf

**Nota sulle scadenze TARI 2026**: il brief chiedeva di prenderle solo dal sito di Roma Capitale o di AMA. Le date di regola e lo spostamento al 31/03 per il 2026 vengono dal regolamento pubblicato su comune.roma.it. Le quattro date 2026 erano già nell'articolo e sono confermate dall'avviso di Roma Capitale allegato alla determinazione regionale. Su comune.roma.it (le pagine HTML non si leggono in automatico) e su amaroma.it non ho trovato una pagina con l'elenco delle rate 2026.

**Lasciato fuori**: date della TARI 2027 date come certe (c'è solo la regola del regolamento, scritta come tale); nome e indirizzo del portale AMA per scaricare l'avviso (il regolamento dice solo "portale del gestore"); il nome "La mia Ta.Ri." era già nel testo e non l'ho ricontrollato.

---

## Idee per contenuti nuovi (inventario controllato il 07/12/2026)

1. **Patto di servizio al Centro per l'impiego dopo il SIISL: convocazione, cosa portare, cosa succede se non vai** (inventario "patto di servizio": niente). Ricerche: "siisl naspi patto di attivazione digitale" 794, "siisl patto di attivazione digitale come si fa" 57. Il SIISL rimanda sempre al Patto di servizio. Fonti: d.lgs. 150/2015 artt. 20-21, indicazioni del Ministero.
2. **Ravvedimento operoso IMU e TARI a Roma dopo la scadenza** (inventario "ravvedimento": niente). Ricerche: "scadenza imu dicembre 2026" 129, "scadenza imu dicembre" 50, "saldo imu 2026" 49. Dal 17/12 le ricerche diventano "imu pagata in ritardo". Fonti: D.Lgs. 87/2024, art. 13 D.Lgs. 472/1997 nel testo in vigore, tasso legale 2027 (decreto MEF di dicembre).
3. **Percorso lavoratore Lazio: cos'è e come chiederlo** (inventario: niente). Ricerche vicine: "portale lazio lavoro richieste documenti" 48 e la famiglia "c2 storico" (oltre 1.800 imp.). Va prima verificato se si chiede dal portale.
4. **Non un articolo nuovo**: a gennaio 2027 aggiornare l'articolo TARI a "TARI Roma 2027" (stesso slug) quando arrivano gli avvisi 2027, invece di creare un doppione (inventario "tari 2027": niente). Ricerche: "tari roma 2026" 263, "tari roma 2026 quando arriva" 54.
5. **NASpI netta: quanto resta dopo l'IRPEF** (inventario "naspi netto": niente). È solo un'ipotesi per alzare il CTR di /calcolo-naspi: va prima controllata in Search Console sulle query della pagina, che il brief non riportava.
