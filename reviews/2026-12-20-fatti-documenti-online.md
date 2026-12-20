# Revisione dei fatti: catalogo documenti online (20/12/2026)

Revisione indipendente (agente `revisore-fatti`) di `sito/src/data/documenti-online.ts` e
`sito/src/components/documenti/CondizioniDocumenti.astro`. Verdetto: PUBBLICABILE CON CORREZIONI (servizio spento).

## Correzioni fatte
- Ispezione ipotecaria: il dettaglio della nota dà i dati principali dell'atto, non il testo (AdE, brochure servizi online).
- Visura PRA: strada "da solo" = Visurenet ACI con SPID/CIE e pagoPA, più la verifica gratuita dei vincoli (ACI, Carta dei servizi PRA 2025).
- Visura catastale: aggiunta la visura telematica a pagamento sul sito AdE per immobili di altri (AdE, Brochure visura catastale telematica).
- Planimetria: online solo se in formato digitale, altrimenti Ufficio provinciale-Territorio; nel rogito si dichiara la conformità della planimetria; delega scritta.
- Estratto di mappa ed ispezione: consultazione personale gratuita per i propri immobili, altrimenti servizi AdE.
- Elaborato planimetrico: di solito lo chiede un tecnico con i servizi riservati ai professionisti (lo sportello UPT non era confermato).
- Visura bolli: "non risulta un pagamento" può dipendere da un'esenzione; strada da solo = app ACI Space.
- Bollo 2027: requisiti completi (persona fisica, un veicolo, benzina o gasolio anche ibrido, fino a 80 kW, assicurato; art. 2 D.L. 162/2026 conv. L. 209/2026).
- Certificati: aggiunto lo sportello anagrafe (a Roma, del Municipio).
- Recesso: citate le lettere a) e o) dell'art. 59 c.1 Codice del consumo; conferma del consenso nell'email del documento (RECESSO in ordini.py); email "da verificare" allineata alle condizioni ("l'ente", rimborso solo se non dipende dai dati).

## Ancora da fare prima di accendere
- Controllo legale finale di condizioni e recesso.
- Verifica sul sito ANPR di credenziali e costi dei certificati online; portale contribuente Regione Lazio per il bollo.
