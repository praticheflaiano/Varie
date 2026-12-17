# SEO domande reali: gruppo "naspi-pagamenti" (15/12/2026)

Dati: Search Console, ultimi 28 giorni. /naspi/pagamento 99.622 imp., 551 clic (CTR 0,6%, pos. 7,1); articolo somma non imponibile 63.139 imp., 572 clic (pos. 8,3); /siisl 9.455 imp., 48 clic (CTR 0,5%).

## 1. Aggiornamento scaduto: somma non imponibile dopo il 9/12

Controllato il 15/12/2026:
- Feed messaggi INPS (https://www.inps.it/it/it.rss.messaggi.xml): messaggi di dicembre 2026 n. 4111 e 4115 (9/12), n. 4123 (10/12, trattamento di integrazione al reddito del d.l. 185/2026, non è la somma non imponibile), n. 4153 e 4169 (14/12). Nessuno riguarda la somma non imponibile.
- Home inps.it (https://www.inps.it/it/it.html) e notizia del 10/11/2026: nessun giorno di pagamento; l'avviso sulla proroga non compare più nel testo letto.
- Messaggio n. 3649 del 10/11/2026 (PDF): pagamento "autonomo e distinto" dalla prestazione; rinuncia per l'anno indicato, senza perdita definitiva del beneficio, che "può essere riconosciuto dall'Agenzia delle Entrate in sede di dichiarazione dei redditi". Il messaggio non dice cosa succede a chi riceve la somma e poi supera 20.000 €.
- Giornali (solo per trovare l'atto): parlano di "settimana del 14", "entro Natale", "21-24 dicembre". Sono stime, nessuna cita un atto INPS: non usate.

Esito: al 15/12/2026 l'INPS non ha indicato il giorno e non ha comunicato che il pagamento è stato fatto. I testi ora dicono questo e spiegano come controllare su MyINPS ("Stato di un pagamento", Fascicolo previdenziale > Prestazioni).

## 2. File per file

### content/naspi-disoccupazione/2026-11-15-somma-non-imponibile-naspi-cassa-integrazione-2026.md
- seo_title invariato ("Somma aggiuntiva NASpI 2026: quando arriva e quanto è", 52 caratteri): inizia già con la ricerca più cercata.
- meta_description prima: "...la paga dopo il 9 dicembre con gli arretrati da gennaio (7,1%, 5,3% o 4,8%). Come vederla su MyINPS. Aiuto a Roma." Dopo: "Somma aggiuntiva NASpI 2026: l'INPS la paga dopo il 9 dicembre con gli arretrati da gennaio. Il giorno lo vedi su MyINPS. Quanto è e aiuto a Roma." (146).
- last_updated 2026-12-15, riga "Ultimo aggiornamento: 15 dicembre 2026".
- Risposta in cima, In breve (Quando arriva, Domanda), sezione "Quando arriva" (al 15/12 nessun giorno), DS AGR, "Serve fare domanda?" (rinuncia ora al passato).
- Nuovo h3 "Come controllo se la somma aggiuntiva è arrivata?" (query "verifica pagamento", "come vedere prossimo pagamento").
- FAQ nuove o cambiate: "Come vedo il prossimo pagamento della somma aggiuntiva su MyINPS?", "Posso ancora rinunciare alla somma del 2026?" (prima "Posso rinunciare?"), "Quanto costa farla controllare da voi?" (costo detto prima; domanda NASpI gratis da prezzi.astro).
- Nuova fonte in sources: feed messaggi INPS ricontrollato il 15/12/2026.

### sito/src/pages/naspi/pagamento.astro
- Title invariato ("Pagamento NASpI: quando arriva e come controllarlo su MyINPS"): inizia già con "pagamento naspi".
- Description prima: "Pagamento NASpI: arriva una volta al mese, ma l'INPS non fissa un giorno. Come vederlo su MyINPS e nel Fascicolo, IBAN e tasse. Patronato a Roma." Dopo: "Pagamenti NASpI: arrivano una volta al mese, senza un giorno fisso. Come vedere il prossimo pagamento su MyINPS e nel Fascicolo. Patronato a Roma." (146).
- updated 2026-12-15; In breve, h2 "Quando pagano la NASpI a dicembre 2026?" e punto tasse: somma aggiuntiva dopo il 9/12, rinuncia passata, giorno non indicato al 15/12.
- FAQ: "Il prossimo pagamento della NASpI si vede prima che arrivi?" diventa "Come vedere il prossimo pagamento NASpI?"; somma aggiuntiva aggiornata al 15/12; nuova "Come verifico il pagamento della disoccupazione INPS?".

### sito/src/pages/pagamenti-inps.astro (solo le parti sulla somma)
- Riga "Dopo il 9 dicembre": nota aggiornata (termine per rinunciare passato, al 15/12 giorno non indicato, dove controllare).
- FAQ "Quali sono i prossimi pagamenti INPS in arrivo?" e "Come so quando arriva la mia NASpI?": aggiunto "al 15 dicembre giorno non indicato".
- Nuova FAQ "Somma aggiuntiva INPS 2026: quando arriva?" (query da 1.618 + 2.334 imp.).
- Riquadro NASpI di dicembre: stessa precisazione. Title, AGGIORNATO e il resto non toccati.

### sito/src/pages/siisl.astro
- Title invariato ("SIISL NASpI: Patto di attivazione digitale, come si fa", 54).
- Description prima: "SIISL e NASpI: entro 15 giorni curriculum e Patto di attivazione digitale. Da solo è gratis; noi lo facciamo a 25 € (20 € con tessera), a Roma o a distanza." Dopo: "SIISL NASpI: entro 15 giorni dall'iscrizione curriculum e Patto di attivazione digitale. Da solo è gratis; noi 25 € (20 € con tessera), Roma o a distanza." (154).
- FAQ: prima domanda con "SIISL NASpI"; nuova "Cosa vuol dire attivazione SIISL per la NASpI?" (query "siisl attivazione naspi", 415 imp.). Prezzi uguali a prezzi.astro.

## 3. Dati lasciati fuori
- Le date di pagamento della somma che si leggono nei giornali (14 dicembre, 21-24 dicembre, "entro Natale"): nessun atto INPS.
- Cosa succede se uno riceve la somma e poi supera 20.000 €: il messaggio 3649 non ne parla. Abbiamo scritto solo che il conto finale si fa con la dichiarazione dei redditi.
- Se il servizio di rinuncia resta aperto dopo il 9/12: non verificato.

## 4. Idee di contenuti nuovi (inventario controllato)
1. **"Fascicolo previdenziale del cittadino: come vedere i pagamenti 2026"** (query "inps fascicolo previdenziale del cittadino pagamenti 2026", 1.084 imp.; inventario "fascicolo": niente). Guida passo passo valida per NASpI, pensione e Assegno Unico.
2. **"Stato domanda NASpI: cosa vuol dire ogni stato"** (query "stato domanda naspi in pagamento", 413 imp.): oggi è una FAQ in /naspi/pagamento. Meglio un h2 lì che una pagina nuova, per non fare doppioni.
3. **"Somma aggiuntiva NASpI 2027: rate da febbraio"**: da preparare a gennaio, quando l'INPS darà le istruzioni per il 2027 (mai dati del 2026 per il 2027).
4. **"Pagamento NASpI gennaio 2027"**: solo se l'INPS pubblica date; altrimenti basta /naspi/pagamento (la NASpI non ha un calendario).
