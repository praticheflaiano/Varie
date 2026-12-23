# Prova della chat del calcolo invalidità, versione 2

- Data: 23/12/2026, su un'anteprima di praticheflaiano/domande-disoccupazione-web, 45 frasi scritte come le scriverebbe una persona.
- Giusta = riconosciute tutte le malattie nominate, con la gravità solo quando era scritta, e niente in più.
- Prima (versione 1, in produzione): su 20 frasi con malattie comuni 9 restavano senza nessuna proposta (tiroide, apnee, insufficienza renale, bipolare, psoriasi, trapianto di fegato…) e una con quattro malattie non proponeva niente.

| Modello | Giuste | Tempo mediano | Costo medio a messaggio |
|---|---|---|---|
| Claude Haiku 5.5 (scelto) | 42 su 45 | 1,4 s | 0,0005 $ |
| Claude Sonnet 5.6 | 36 su 45, ma 7 frasi bloccate dal firewall durante la prova | 1,9 s | 0,0089 $ |

I 3 casi non giusti di Haiku: due ipotesi in più, segnate come non certe (la pagina ora non le mostra se c'è già una malattia sicura), e «vedo 2/10 da un occhio e 4/10 dall'altro», corretto nelle istruzioni.

Ripetuta dopo le correzioni con Haiku: 44 su 45, tempo mediano 1,5 s, costo medio 0,0005 $. Resta «cieco da un occhio, l'altro vede bene»: la malattia è riconosciuta, il livello si chiede nella domanda sulla vista.
