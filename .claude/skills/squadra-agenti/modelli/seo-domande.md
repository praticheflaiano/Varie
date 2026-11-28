# Brief: domande reali di Search Console, gruppo "{{GRUPPO}}" ({{DATA}})

<!-- Modo A. In testa: _regole-comuni.md. {{QUERY}} = righe "query | impressioni | clic | posizione" del gruppo (skill domande-persone). -->

## Obiettivo
Le pagine del tuo gruppo sono spesso in posizione 6-11 con pochi clic: Google risponde da solo (riquadri e risposte AI). Devono rispondere meglio alle domande reali della gente, così salgono e vengono citate.

## Dati del gruppo (Search Console, ultimi {{GIORNI}} giorni)
| query | impressioni | clic | posizione |
|---|---|---|---|
{{QUERY}}

## I tuoi file
{{FILE_TUOI}}
Articoli nuovi consentiti: {{ARTICOLI_NUOVI}} (se "nessuno", proponi le idee nel resoconto).

## Cosa fare su ogni file (`docs/regole-contenuto.md`, sezioni 4-bis e 4-ter)
1. **Titolo**: `seo_title` ≤60 caratteri che inizia con la ricerca con più impressioni; `meta_description` 120-155 con la risposta chiave e "Roma". Titoli già ottimizzati: cambiali solo se i dati sopra lo giustificano. Mai lo slug.
2. **Un titoletto per intenzione**: le varianti della stessa domanda diventano UN h2/h3 scritto come la variante più cercata, con il punto interrogativo.
3. **Risposta in una riga** sotto ogni titoletto-domanda: ≤30 parole, dato chiave in grassetto, poi i dettagli.
4. **In breve** in alto (tabella a 2 colonne) con le 4-5 risposte più cercate; subito sotto il pulsante Prenota se manca.
5. Pagine più cercate del gruppo: prima di "In breve" un paragrafo "**Domanda?** risposta in una riga con la fonte" (≤40 parole).
6. **Domande frequenti** in fondo: le domande lunghe reali che non hanno già un titoletto, 5-8, formato `### Domanda?`.
7. **Ricerche di servizio** ("quanto costa al caf", "vicino a me", "aperti"): domanda frequente con il prezzo SOLO se è in `sito/src/pages/prezzi.astro` e link alla pagina servizio.
8. **Freschezza**: se il contenuto cambia davvero, `last_updated: {{DATA_ISO}}` e riga "**Ultimo aggiornamento: {{DATA_TESTO}}**"; dati superati corretti con fonte nuova in `sources`.
9. **Link interni**: verso la pagina servizio del tema e 1-2 articoli del gruppo; calcolatori e PDF solo come pulsante.
- Nei file `.astro` tocca solo testi, liste `faqs`, title e description: non rompere la sintassi.

## Consegna
1. Le modifiche nei tuoi file.
2. Report `reviews/{{DATA_ISO}}-seo-domande-{{GRUPPO}}.md`: per ogni file titolo prima/dopo e domande aggiunte; fonti verificate con URL; dati lasciati fuori; 3-5 idee di contenuti nuovi con le ricerche che le giustificano (già controllate con l'inventario).
3. Messaggio finale: elenco dei file toccati e 5 righe di sintesi.
