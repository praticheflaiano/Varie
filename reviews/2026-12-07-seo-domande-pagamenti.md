# SEO, domande reali di Search Console: gruppo "pagamenti" (7/12/2026)

Dati: Search Console, 23/11-6/12/2026 (brief della squadra). Regole: `docs/regole-contenuto.md`, sezioni 4-bis e 4-ter. Lavoro in modo A (niente build né axe: li fa chi coordina).

## 1. `content/assegno-unico/2026-11-20-assegno-unico-dicembre-2026-quando-arriva-pagamento.md`

| | Prima | Dopo |
|---|---|---|
| seo_title | Assegno Unico dicembre 2026: pagamento il 16 e 17 dicembre | invariato (inizia già con "assegno unico dicembre 2026", 8.289 impressioni) |
| meta_description | ...ISEE 2027 gratis a Roma. | Assegno Unico dicembre 2026: l'INPS paga il 16 e 17 dicembre, prime domande e conguagli nell'ultima settimana. Come vederlo su MyINPS. Aiuto a Roma. (148) |
| last_updated | 2026-11-28 | 2026-12-07 |

- "In breve" rifatto come tabella a 2 colonne (prima era elenco + tabella a 3 colonne, contro la regola 4-bis); la tabella chi/quando è passata sotto "Quando pagano l'Assegno Unico a dicembre 2026?".
- Paragrafo "**Quando arriva...?**" accorciato sotto le 40 parole; introduzione in "tu" con Roma e Vigne Nuove (mancava).
- Nuovo h2 **"Come vedere il pagamento dell'Assegno Unico su MyINPS?"** con i passaggi del manuale INPS del servizio ("Consulta e modifica una domanda che hai già presentato" > "Dettaglio" > scheda "Pagamenti" > "Dettaglio") più "Stato di un pagamento" e avviso del primo pagamento in Bacheca.
- Corretto: i **conguagli** arrivano con le prime rate (ultima settimana del mese), come dice il messaggio 3931 ("Nella stessa data..."), non nelle date del calendario.
- Pulsante Prenota: da `link.arcanis.it/...` a `/prenota` (regola: i link dei calendari solo in `BOOKING`).
- "ISEE gratis anche in videochiamata" tolto: l'ISEE si fa solo in ufficio (`.claude/rules/seo-locale-prezzi.md`). Sezione rinominata "Come ti aiuta il Centro Pratiche Flaiano a Roma"; tolti telefono e Prenota scritti a mano (li mette il layout).
- Domanda frequente nuova: "Quanto costa la domanda di Assegno Unico al CAF?" (prezzi di /prezzi). Domande frequenti: 8.
- Link incrociati: /pagamenti-inps, /naspi/pagamento, articolo somma aggiuntiva.
- Calendario 2027: ricontrollato il 7/12/2026, non ancora pubblicato.

## 2. `content/naspi-disoccupazione/2026-11-15-somma-non-imponibile-naspi-cassa-integrazione-2026.md`

| | Prima | Dopo |
|---|---|---|
| title | Somma non imponibile NASpI 2026 (somma aggiuntiva): quando arriva, quanto è e arretrati | Somma aggiuntiva NASpI 2026 (somma non imponibile): quando arriva, quanto è e arretrati |
| seo_title | Somma non imponibile NASpI 2026 (somma aggiuntiva): quando arriva (66, sopra il limite di 60) | Somma aggiuntiva NASpI 2026: quando arriva e quanto è (53) |
| meta_description | ...rinuncia entro il 9 dicembre... Controllo a Roma. | Somma aggiuntiva NASpI 2026: l'INPS la paga dopo il 9 dicembre con gli arretrati da gennaio (7,1%, 5,3% o 4,8%). Come vederla su MyINPS. Aiuto a Roma. (150) |
| last_updated | 2026-12-02 | 2026-12-07 |

Perché il cambio di titolo: le ricerche con "somma aggiuntiva" valgono circa 7.500 impressioni in 14 giorni ("somma aggiuntiva naspi 2026 quando arriva" 4.656), quelle con "somma non imponibile" circa 1.000. Lo slug resta uguale.

- Titoletti scritti come le ricerche: "Quando arriva la somma aggiuntiva NASpI 2026?", "Quanto è la somma aggiuntiva NASpI 2026?", h3 "Come si calcola la somma aggiuntiva NASpI 2026?" (risposta in una riga aggiunta).
- "Come la vedi nel Fascicolo..." diventa **"Come vedere il pagamento della somma aggiuntiva su MyINPS?"**, in 5 passaggi (Accedi, Bacheca/Centro notifiche, Stato di un pagamento, Fascicolo > Prestazioni, CU 2027).
- "In breve": riga "Dove la vedi"; rinuncia e domanda unite in una riga (7 righe).
- Nuova domanda frequente: "La somma aggiuntiva arriva insieme alla NASpI di dicembre?" (8 in tutto).
- Tolta la sezione con telefono e Prenota scritti a mano; "Come ti aiuta il Centro Pratiche Flaiano a Roma" con "a Roma Vigne Nuove o a distanza da tutta Italia" (NASpI è nell'elenco dei servizi a distanza).
- Link: /naspi/pagamento, /pagamenti-inps, articolo Assegno Unico di dicembre (nei correlati al posto del C2 storico).
- Al 7/12/2026 l'INPS non ha indicato il giorno di pagamento: scritto in chiaro.

## 3. `sito/src/pages/naspi/pagamento.astro`

| | Prima | Dopo |
|---|---|---|
| title | Quando arriva la NASpI: pagamento mensile e come controllarlo | Pagamento NASpI: quando arriva e come controllarlo su MyINPS (60) |
| description | La NASpI si paga ogni mese, ma l'INPS non fissa un giorno... | Pagamento NASpI: arriva una volta al mese, ma l'INPS non fissa un giorno. Come vederlo su MyINPS e nel Fascicolo, IBAN e tasse. Patronato a Roma. (145) |
| updated | 2026-11-26 | 2026-12-07 |

Perché: "pagamento naspi" 2.039, "naspi pagamenti" 1.976, "naspi pagamento" 1.437, "pagamenti naspi" 1.232 impressioni, CTR 0,4%. L'h1 resta uguale.

- Prima di "In breve": "**Quando viene pagata la NASpI?** Una volta al mese, ma non in un giorno fisso..." (slot `intro` ora è un `<Fragment>` con paragrafo + riquadro).
- "In breve" con dicembre 2026 e la somma aggiuntiva.
- Nuovo h2 **"Quando pagano la NASpI a dicembre 2026?"** (nessuna data ufficiale; somma aggiuntiva separata, dopo il 9/12).
- h2 "Come controllare..." diventa **"Come vedere il pagamento NASpI su MyINPS e nel Fascicolo previdenziale?"** con risposta in una riga e passo-passo in 5 punti, prima dei 4 servizi già descritti.
- "Come ti aiutiamo" diventa "Come ti aiuta il Centro Pratiche Flaiano a Roma", con "a distanza da tutta Italia".
- `faq` (8): nuove "Quando paga la NASpI questo mese?", "Ogni quanto arriva la NASpI?", "Cosa vuol dire Accolta in pagamento?", "Il prossimo pagamento della NASpI si vede prima che arrivi?", "La somma aggiuntiva NASpI 2026 arriva con la NASpI di dicembre?", "Quanto costa la domanda NASpI al patronato?" (gratis, da /prezzi). Tolte SR163 e riduzione del 3%, che hanno già il loro h2.
- Fonti: aggiunte "Che cos'è MyINPS" e l'avviso INPS sulla rinuncia.

## 4. `sito/src/pages/pagamenti-inps.astro` (blocco AGGIORNAMENTO MENSILE rispettato)

| | Prima | Dopo |
|---|---|---|
| SEO_TITLE | Pagamenti INPS dicembre 2026: tutte le date | Pagamenti INPS in arrivo a dicembre 2026: tutte le date (55) |
| SEO_DESC | ...pensione e tredicesima il 1° dicembre, Assegno Unico il 16-17, ADI e bonus mamme... | Pagamenti INPS in arrivo a dicembre 2026: pensioni il 1°, ADI il 15 e 23, Assegno Unico il 16 e 17. Come vederli su MyINPS. Aiuto a Roma. (137) |
| AGGIORNATO | 26 novembre 2026 | 7 dicembre 2026 |

Perché: "inps pagamenti in arrivo" 1.945 impressioni, "inps fascicolo previdenziale del cittadino pagamenti 2026" 602.

- Riga pensioni: tolto "notizia sul cedolino non ancora uscita al 26 novembre"; aggiunte quattordicesima e importo aggiuntivo con la rata di dicembre (notizia INPS del 30/11/2026, messaggio n. 3923/2026).
- Riga nuova: **somma aggiuntiva** su NASpI, DS AGR e cassa integrazione, "dopo il 9 dicembre (giorno non indicato)", pulsante verso l'articolo.
- Riga nuova: **NASpI, ogni mese (giorno non fissato)**, pulsante verso /naspi/pagamento.
- Riga Assegno Unico 16-17: tolto "(con eventuali conguagli)": secondo il messaggio 3931 i conguagli arrivano con le prime rate. La riga "ultima settimana di dicembre" ora comprende le rate con conguaglio. Pulsante verso l'articolo di dicembre.
- Note di gennaio 2027: "al 7 dicembre" calendari 2027 non ancora pubblicati.
- Sezione NASpI: titolo "Quando arriva la NASpI a dicembre 2026?" con risposta in una riga e link a /naspi/pagamento e alla somma aggiuntiva.
- "Come controllare il tuo pagamento" diventa **"Come vedere i pagamenti INPS su MyINPS e nel Fascicolo previdenziale"**, passo-passo in 5 punti (MyINPS, Stato di un pagamento, Fascicolo > Prestazioni, Assegno Unico > Pagamenti, cedolino).
- FAQS: aggiornate tredicesima, cedolino, NASpI; "Quando arriva il prossimo pagamento INPS?" diventa "Quali sono i prossimi pagamenti INPS in arrivo?" (non dice più "prossimo pagamento 1° dicembre"); nuove "Dove vedo i pagamenti INPS in arrivo con lo SPID?" e "Come vedo i pagamenti 2026 nel Fascicolo previdenziale del cittadino?". Ora sono 12.
- Link "Più dettagli" verso i due articoli del gruppo; fonti nuove nell'elenco "Fonti ufficiali".

## Fonti verificate il 7/12/2026

- INPS, messaggio n. 3931 del 24/12/2025 (calendario AUU 2026: dicembre 16-17; prima rata e rate con conguaglio di norma nell'ultima settimana del mese dopo la domanda): https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/12/Circolare_15121/Allegati/16503_Messaggio-numero-3931-del-24-12-2025.pdf
- INPS, messaggio n. 214 del 22/01/2026 (ADI: 15/12/2026 primi pagamenti, 23/12/2026 ricariche): https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/01/Circolare_15143/Allegati/16533_Messaggio-numero-214-del-22-01-2026.pdf
- INPS, notizia del 30/11/2026 "Pensioni: a dicembre quattordicesima e importo aggiuntivo" (rata di dicembre, messaggio n. 3923 del 27/11/2026, voci nel cedolino, notifiche email/IO/MyINPS): https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.11.pensioni-a-dicembre-quattordicesima-e-importo-aggiuntivo.html
- INPS, avviso in home page sulla somma aggiuntiva (rinuncia prorogata al 9/12/2026, poi pagamento; nessun giorno indicato): https://www.inps.it/it/it.html
- INPS, messaggio n. 3649 del 10/11/2026 (pagina): https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.11.messaggio-numero-3649-del-10-11-2026_16410.html
- INPS, "Che cos'è MyINPS" (Accedi; SPID, CIE, CNS; Bacheca, Centro notifiche): https://inps.it/it/it/assistenza/che-cos-e-myinps.html
- INPS, scheda "Stato di un pagamento" (agg. 13/11/2026; ultimi pagamenti, non oltre i due mesi precedenti): https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.stato-di-un-pagamento.html
- INPS, scheda "Fascicolo previdenziale del cittadino" (Home > Pensione e Previdenza; sezione Prestazioni: pagamenti ricevuti, domande; CU e certificato di pensione): https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.fascicolo-previdenziale-del-cittadino-50865.fascicolo-previdenziale-del-cittadino.html
- INPS, Manuale utente cittadino del servizio Assegno unico, v. 1.4 del 26/03/2025: https://servizi2.inps.it/servizi/AssegnoUnicoFigli/Content/Manuale/ManualeUtente.pdf
- INPS, Videoguida "Primo pagamento Assegno unico universale": https://www.inps.it/content/dam/inps-site/pdf/inpscomunica/VideoGuida_INPS_Primo_Pagamento_AUU.pdf

## Dati lasciati fuori

- **Giorno di pagamento della somma aggiuntiva**: l'INPS dice solo "dopo il 9 dicembre". Da ricontrollare dal 10/12/2026.
- **Data della NASpI di dicembre**: nessun atto INPS; i giornali scrivono "tra il 10 e il 20", è una stima.
- **Contenuto del messaggio n. 3923/2026** oltre a quello della notizia INPS del 30/11 (platee precise, recupero in 12 rate, soglie 7.954,05 €): la pagina INPS del messaggio è in JavaScript e il PDF non è raggiungibile. Lo riportano solo fonti secondarie.
- **Calendari 2027** di Assegno Unico, ADI e pensioni: non pubblicati al 7/12/2026.
- **"Pagamenti in arrivo"**: nelle pagine INPS lette non c'è un servizio con questo nome; abbiamo scritto solo quello che c'è ("Stato di un pagamento", Fascicolo).

## Idee di contenuti nuovi (inventario controllato il 7/12/2026)

1. **Assegno Unico gennaio 2027: date di pagamento**: da scrivere appena l'INPS pubblica il calendario 2027 (nel 2025 è uscito il 24/12). Ricerche: "assegno unico dicembre 2026" 8.289 e "pagamento assegno unico dicembre 2026" 4.538 mostrano che si cerca mese per mese (regola 4-ter, punto 6). Inventario "gennaio": nessun articolo sull'Assegno Unico di gennaio.
2. **Fascicolo previdenziale del cittadino: come vedere pagamenti, CU ed estratto conto**: "inps fascicolo previdenziale del cittadino pagamenti 2026" 602 e "verifica pagamento disoccupazione inps" 458. Inventario "fascicolo": niente.
3. **Cedolino pensione gennaio 2027: data di pagamento e aumento del 3,2%**: "inps cedolino pensione dicembre 2026 con spid" 118 e "pensioni dicembre 2026 data" 44. C'è già `/blog/rivalutazione-pensioni-2027-aumento-gennaio-fasce`: va valutato se aggiornare `cedolino-pensione-novembre-dicembre-2026-come-leggerlo` con gennaio invece di creare un doppione.
4. **Somma aggiuntiva NASpI non arrivata o diversa dal previsto: cosa fare**: da valutare dopo i pagamenti del 9/12, come sezione dell'articolo esistente (non un articolo nuovo) se arrivano ricerche "non arrivata".
