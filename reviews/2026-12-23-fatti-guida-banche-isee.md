# Revisione dei fatti: saldo, giacenza e mutuo banca per banca (23/12/2026)

Revisione indipendente (agente `revisore-fatti`) di `sito/src/data/banche-isee.ts` e `sito/src/pages/saldo-giacenza-mutuo-isee.astro`. Verdetto: pubblicabile con correzioni, fatte lo stesso giorno.

- Errori corretti: percorso proprio di Webank; BNL con percorsi separati per sito e app e senza un nome di documento che la fonte non dà.
- Attenzioni corrette: anni di Poste e MPS nel 2026 e nel 2027, prepagate senza IBAN, buoni cartacei prima del 2005, date dei conti chiusi, ingresso BPER dall'app, mutuo Sella e BNL, conto UniCredit chiuso.
- Tolti gli alias non confermati (buddybank, Banco di Sardegna, Creval, FriulAdria).
- Riletti nel browser: Fineco ("Sintesi conto per ISEE" e "Documentazione mutui") e Sella ("unico documento" per tutti i conti).
- BCC di Roma: il PDF non si apre né con WebFetch né nel browser integrato; i passi vengono dal testo del PDF mostrato nei risultati di ricerca. Da rileggere a gennaio.
- Regole confermate sulle Istruzioni DSU 2026: quota dei cointestati, conti aperti o chiusi nell'anno, mutuo residuo.
