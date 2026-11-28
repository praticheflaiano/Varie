# Incarico per l'agente `revisore-fatti` ({{DATA}})

<!-- Da passare all'agente revisore-fatti (.claude/agents/revisore-fatti.md). Non serve _regole-comuni: l'agente è in sola lettura. Un incarico può coprire più testi dello stesso lavoro (es. il radar del giorno). -->

Rivedi i fatti di questi testi, che non hai scritto tu:
{{FILE}}

Oggi è {{DATA}}. Chi li ha scritti dice di aver usato queste fonti (controllale, non fidarti):
{{FONTI}}

Guarda con più attenzione: {{DATI_CRITICI}}

Segui le istruzioni del tuo agente: fonti primarie ufficiali, niente aggiramenti di WebFetch, prezzi contro `sito/src/pages/prezzi.astro`, dati dell'ufficio contro `sito/src/consts.ts`, link interni esistenti. Non modificare nessun file.

Restituisci un report per testo nel formato del tuo agente, con il verdetto. Chi coordina lo salva in `reviews/{{DATA_ISO}}-fatti-{{SLUG}}.md`, corregge e solo dopo mette `status: published`.
