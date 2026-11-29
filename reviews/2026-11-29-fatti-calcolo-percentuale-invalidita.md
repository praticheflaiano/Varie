# Revisione dei fatti: Calcolo della percentuale di invalidità civile (stima con la tabella del 1992)
- File: sito/src/pages/calcolo-percentuale-invalidita.astro; sito/src/lib/invalidita-benefici.ts; commenti di sito/src/lib/invalidita.ts (le 428 voci: vedi reviews/2026-11-29-dati-calcolo-percentuale-invalidita.md)
- Data: 29/11/2026
- Revisore: agente indipendente (istruzioni di .claude/agents/revisore-fatti.md)
- Verdetto: PUBBLICABILE CON CORREZIONI → correzioni applicate lo stesso giorno

## Errori corretti
| Punto | Prima | Dopo | Fonte |
|---|---|---|---|
| Minori e anziani | "minori di 18 anni e chi ha più di 65 anni: difficoltà persistenti" | minori: difficoltà persistenti; anziani solo per assistenza socio-sanitaria e accompagnamento ("ultrasessantacinquenni" nella legge, "ultra-sessantasettenni" per l'INPS) | L. 118/1971 art. 2 modificato dal D.Lgs. 509/1988 art. 6; messaggio INPS n. 2550 del 4/8/2026 |
| Riforma a Roma | "la valuta solo l'INPS" | aggiunta l'eccezione over 70 dal 1/6/2026 (procedura di prima, domanda entro 90 giorni) | INPS, messaggio n. 1750 del 27/5/2026 |

## Attenzioni accolte
- Assegno mensile: "senza attività lavorativa (come la definisce l'art. 12-ter del D.L. 146/2021)" al posto di "se non lavori".
- Maggiorazione contributiva: due mesi per anno, massimo cinque anni, utili per il diritto e l'anzianità contributiva; sull'importo solo nella quota retributiva.
- Collocamento mirato: "se sei disoccupato" (L. 68/1999, art. 8).
- Congedo per cure: lavoratori dipendenti, anche frazionato, richiesta del medico del SSN (D.Lgs. 119/2011, art. 7).
- Accompagnamento: aiuto permanente / assistenza continua; non dipende da reddito né età (scheda INPS 20/7/2026).
- "Commissione medica (a Roma quella dell'INPS)" al posto di "commissione dell'INPS".
- Criteri nuovi per autismo, diabete di tipo 2 e sclerosi multipla "nelle province della riforma, Roma compresa" (INPS, notizia del 24/2/2026); nota sul diabete solo "se è di tipo 2".
- Protesi "ben tollerate ed efficaci"; ±5 punti "se non pesa né sull'uno né sugli altri"; minorazioni fino al 10% "concorrono".
- Art. 12: "classificazioni ICD e ICF"; a settembre 2026 l'INPS citava ancora la tabella del 1992 (Rassegna n. 2). Riga del 02/12/2026 in docs/aggiornamenti-programmati.md (termine del regolamento: 30/11/2026).
- Fonti aggiunte: DM Sanità 1/2/1991 art. 6 (ticket), scheda INPS accompagnamento, Rassegna n. 2, notizie INPS 24/2/2026 e 27/5/2026; URL del DM 94/2025 senza doppia barra.
- Fuori perimetro, corretto: articolo legge-104-comma-1-comma-3 ("intervento assistenziale permanente, continuativo e globale: il sostegno è intensivo", D.Lgs. 62/2024 art. 3).

## Da verificare (resta aperto)
- Regolamento dell'art. 12 D.Lgs. 62/2024: termine 30/11/2026, nessuna traccia nelle fonti ufficiali fino a oggi.
- Estensione dei criteri nuovi ad artrite reumatoide, cardiopatie, broncopatie e malattie oncologiche: "in attesa di decreto attuativo".
- Messaggio INPS n. 4689 del 28/12/2021 (art. 12-ter D.L. 146/2021) e pagina esenzioni del Ministero della Salute: non letti dal revisore (permesso scaduto); la pagina usa la formula della scheda INPS senza dettagli.
- Link normattiva in formato URN (L. 118/1971, D.Lgs. 509/1988, L. 68/1999, D.Lgs. 119/2011): formato standard già usato nel sito.

## Fonti controllate (conferme)
DM 5/2/1992 prima parte; L. 118/1971 art. 2; schede INPS assegno mensile (2/11/2026), pensione di inabilità (20/7/2026), accompagnamento (20/7/2026), benefici lavoratori invalidi (31/7/2025); D.Lgs. 119/2011 art. 7 (GU 173/2011); L. 68/1999 artt. 1 e 8; esenzioni C01/C02/C03 (DM 1/2/1991 art. 6); INPS notizia 24/2/2026; messaggio 2550/2026; brochure maggio 2026; Rassegne n. 1 e 2 del 2026; D.Lgs. 62/2024 artt. 3, 4, 9, 12; DM 94/2025; prezzi da sito/src/pages/prezzi.astro.
