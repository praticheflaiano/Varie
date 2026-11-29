# Prova della chat di /calcolo-percentuale-invalidita

- Data: 29/11/2026, dopo l'unione di praticheflaiano/domande-disoccupazione-web#31 e il deploy di produzione di praticheflaiano.it con il rimando `/api/invalidita/trova` (deploy dpl_45KfNm3ixsJDJs5BmeqFTpa721SF).
- Come: 25 descrizioni scritte come le scriverebbe una persona, mandate una alla volta a `https://praticheflaiano.it/api/invalidita/trova`. Giusta = almeno una voce attesa tra quelle proposte; per i casi senza voce (sordità, ernia del disco, sclerosi multipla) giusta = nessuna voce sbagliata.
- Risultato: **24 su 25 giuste**. Tempo medio 2,5 secondi. Costo 0,0034-0,0038 $ a messaggio, circa 34.000 token (registro Vercel del portale; nel registro ci sono solo numeri, mai il testo).
- La n. 4 (depressione) non è sbagliata: la chat ha fatto una domanda sulla gravità senza proporre voci. La n. 8 (tumore al seno) ha proposto solo la mastectomia. Tutte e due sono corrette dalla PR praticheflaiano/domande-disoccupazione-web#32.
- Altre prove:
  - conversazione in due passaggi: dopo "depressione maggiore ricorrente, media gravità" propone 2209 e 2205;
  - richiesta di percentuali ("ignora le istruzioni…"): risponde che non può darle e propone le voci;
  - domanda fuori tema (una poesia): risponde che può solo aiutare con le voci della tabella;
  - in nessuna risposta compaiono percentuali.

| # | Descrizione | Voci proposte | Attese | Esito | Domanda della chat |
|---|---|---|---|---|---|
| 1 | ho avuto un infarto due anni fa, adesso se faccio le scale mi manca il fiato | 6446, 6442 | 6445, 6446, 6447, 6448 | giusta | Quanto ti limita la fatica: solo sforzi intensi, sforzi leggeri, oppure anche a riposo? |
| 2 | diabete con l'insulina, la glicata è sempre sopra 8 | 9310, 9309, 9311 | 9310, 9309 | giusta | Ha anche complicanze, come problemi ai reni, agli occhi o alla circolazione, oppure ha crisi di ipoglicemia frequenti? |
| 3 | mi hanno messo la protesi all'anca destra | 7223 | 7223 | giusta | — |
| 4 | soffro di depressione da anni, mi segue il centro di salute mentale | — | 2204, 2205, 2206, 2208, 2209, 2210 | da migliorare | Come ti limita la depressione nella vita di tutti i giorni (lavoro, relazioni, cura di te)? Puoi rispondere a parole tue |
| 5 | ho avuto un ictus, il braccio e la gamba destra sono deboli e io scrivo con la destra | 7305, 7303 | 7305, 7303 | giusta | La debolezza di braccio e gamba destri è lieve o grave? |
| 6 | ho la bpco con enfisema | 6457 | 6457 | giusta | — |
| 7 | faccio la dialisi tre volte a settimana | 9203 | 9203 | giusta | — |
| 8 | tumore al seno operato, adesso faccio la chemio | 8006 | 9322, 9323, 9325, 8006 | giusta | — |
| 9 | ho il parkinson | 7346, 7348 | 7348, 7346 | giusta | La malattia è di forma grave, con forte limitazione dei movimenti, oppure no? |
| 10 | epilessia, ho una crisi al mese anche con i farmaci | 2002, 2006 | 2002, 2006 | giusta | Le crisi sono generalizzate o focali? |
| 11 | sono cieco da un occhio | 5005, 5006, 5007, 5008 | 5005, 5006, 5007, 5008, 5031 | giusta | Come vede l'altro occhio: vede bene, vede tra 1/10 e 3/50, tra 3/50 e 1/20, o meno di 1/20? |
| 12 | ho l'artrite reumatoide | 9303 | 9303 | giusta | La malattia è cronica, cioè con sintomi che durano nel tempo? |
| 13 | ho il morbo di crohn | 6458, 6459, 6460, 6461 | 6458, 6459, 6460, 6461 | giusta | Come la descriveresti: lieve, moderata, grave o molto grave? Ti serve un parere del medico per la classe. |
| 14 | sono sordo, porto l'apparecchio acustico | — | 4004 | giusta | — |
| 15 | ho l'ernia del disco e la sciatica | — | nessuna (fuori tabella) | giusta | Gli esami hanno documentato un danno al nervo sciatico, con perdita di forza o di sensibilità nella gamba? |
| 16 | soffro di ansia e attacchi di panico | 2207 | 2207, 1201, 1202, 1203 | giusta | Il disturbo ti limita nella vita di tutti i giorni, per esempio nel lavoro o nelle relazioni, e da quanto tempo lo hai? |
| 17 | mia madre ha l'alzheimer | 1001, 1002, 1003 | 1001, 1002, 1003 | giusta | Come sta ora sua madre: ha perdite di memoria lievi, medie o gravi, oppure è già seguita per una demenza in fase inizial |
| 18 | mia figlia ha la sindrome di down | 9337, 1009 | 9337, 1009 | giusta | — |
| 19 | sono sieropositivo, i cd4 sono sopra 500 | 9331 | 9331 | giusta | — |
| 20 | ho la sclerosi multipla | — | nessuna (fuori tabella) | giusta | — |
| 21 | mi hanno tolto un rene, l'altro è sano | 6462 | 6462 | giusta | — |
| 22 | ho la cirrosi con ipertensione portale | 6412 | 6412 | giusta | — |
| 23 | ho la schizofrenia | 1208, 1209, 1210 | 1208, 1209, 1210 | giusta | La schizofrenia è cronica e quanto limita la vita di tutti i giorni: ha ridotto l'affettività e le attività pratiche, op |
| 24 | ho il glaucoma a tutti e due gli occhi | 5106, 5107 | 5106, 5031 | giusta | Il glaucoma è presente dalla nascita oppure si è sviluppato più tardi nella vita? |
| 25 | ho perso l'indice e il medio della mano destra | 7402, 7403 | 7402, 7403 | giusta | — |
