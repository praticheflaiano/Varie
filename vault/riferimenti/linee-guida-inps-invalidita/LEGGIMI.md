# Linee guida INPS per l'accertamento degli stati invalidanti

Documento del Coordinamento generale medico legale dell'INPS ("LINEE GUIDA I.N.P.S. PER L'ACCERTAMENTO DEGLI STATI INVALIDANTI").

- PDF: `https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1444KEY-linee_guida_accertamento_degli_stati_invalidanti.pdf`. Il 29/11/2026 si scaricava anche dalla shell.
- Dati del PDF: creato il 30/07/2012, modificato il 30/01/2019, 147 pagine. SHA-256 `d6987a9b7f1401197ae00fb581b5767610b71af4a0d0fb20302118537e538b76`. Il PDF non è nel repo.
- `testo.txt`: estratto con `pdftotext -layout`, SHA-256 `d8cb9dede7d4028eb536811cb113ca8f5141d0510c23552072fdff80a9b39476`. Le pagine sono separate dal carattere di salto pagina (`\f`): il blocco N è la pagina N del PDF.
- A cosa serve: per ogni apparato ci sono i criteri con cui si valuta la gravità e, per diverse malattie, la "Documentazione clinica idonea" (per esempio diabete, tiroide, disturbi psichici, malattie reumatologiche). Si usa per i testi "Cosa guarda la commissione" e "Cosa portare alla visita" di `/calcolo-percentuale-invalidita` (`sito/src/data/invalidita-guida.json`).
- **Percentuali.** Il documento ha tabelle proprie, diverse dal DM Sanità 5/2/1992, che resta la tabella di legge (`vault/riferimenti/dm-5-2-1992/`). Dal 23/12/2026 il calcolo le usa in tre casi, sempre dicendolo: malattie senza voce nel DM e udito (`sito/src/data/invalidita-inps.ts`, controllo `python3 sito/scripts/controllo-invalidita-inps.py`), formula per le malattie dello stesso apparato (p. 7), note accanto ad alcune voci del DM. Mai al posto di una voce del DM.
- Non modificare `testo.txt`: è la copia della fonte.
