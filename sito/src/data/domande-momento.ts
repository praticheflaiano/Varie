/**
 * "Le domande del momento" (28/11/2026): riquadro in home e in fondo a /pagamenti-inps
 * (componente src/components/home/DomandeMomento.astro).
 *
 * AGGIORNARE OGNI MESE (entro i primi giorni del mese):
 * - cambiare MESE;
 * - scegliere le domande più cercate del mese da Search Console (Rendimento > Query, ultimi 28 giorni);
 * - ogni risposta è UNA riga copiata dal riquadro "In breve" (o dalla prima riga) dell'articolo:
 *   nessun dato nuovo, nessun importo o data che nell'articolo non c'è già con la sua fonte;
 * - href = /blog/<slug> di un articolo pubblicato: se lo slug non esiste la build si ferma;
 * - il testo tra **due asterischi** viene mostrato in grassetto (il dato chiave).
 */

/** Mese a cui si riferiscono le domande, mostrato sotto il titolo. */
export const MESE = "dicembre 2026";

export interface DomandaMomento {
  /** La domanda, scritta come la cercano le persone. */
  domanda: string;
  /** Risposta in una riga, presa dall'articolo. **testo** = grassetto. */
  risposta: string;
  /** Articolo con la risposta completa: sempre /blog/<slug>. */
  href: string;
}

export const DOMANDE_MOMENTO: DomandaMomento[] = [
  {
    domanda: "Quando si fa la domanda di caregiver familiare?",
    risposta:
      "**Dal 4 gennaio 2027**, online sul sito INPS: la presenta la persona assistita, o chi la rappresenta, e il caregiver accetta entro 10 giorni. Non è un click day. Per chi assiste a tempo pieno c'è un contributo fino a **1.200 € a trimestre**, con requisiti.",
    href: "/blog/legge-caregiver-familiare-ddl-senato-contributo",
  },
  {
    domanda: "Da quando non è più valida la carta d'identità cartacea?",
    risposta:
      "Per l'estero dal **3 agosto 2026**. In Italia, se non è scaduta, si può ancora usare per pensione, INPS, sanità, uffici pubblici, posta e banca fino al **31 dicembre 2027** (proroga del decreto Milleproroghe: prima era il 31 gennaio 2027).",
    href: "/blog/carta-identita-cartacea-31-gennaio-2027-cie-open-day-roma",
  },
  {
    domanda: "Pensione di gennaio 2027: quando si paga?",
    risposta:
      "**Lunedì 4 gennaio** alle Poste e **martedì 5 gennaio** in banca: lo ha comunicato l'INPS il 18 dicembre 2026 (salvo modifiche della legge di bilancio 2027), con l'aumento provvisorio del 3,2%.",
    href: "/blog/pensione-gennaio-2027-data-pagamento-cedolino",
  },
  {
    domanda: "Assegno unico di gennaio 2027: quando arriva?",
    risposta:
      "**Dal 18 al 20 gennaio 2027**, per chi lo prende già senza variazioni (messaggio INPS n. 4388 del 30 dicembre 2026). Prime domande e conguagli: di norma nell'ultima settimana del mese.",
    href: "/blog/assegno-unico-gennaio-2027-pagamento-importo-isee",
  },
  {
    domanda: "ISEE 2027: a che anno si riferisce e quando farlo?",
    risposta:
      "Si riferisce ai **redditi 2025** e al patrimonio al 31 dicembre 2025. Si fa **dal 1° gennaio 2027**: l'ISEE 2026 scade il 31 dicembre.",
    href: "/blog/isee-2027-documenti-quando-rinnovare-roma",
  },
  {
    domanda: "Somma aggiuntiva NASpI 2026: quando arriva?",
    risposta:
      "L'INPS l'ha pagata **dopo il 9 dicembre 2026**, con gli arretrati dal 1° gennaio: al 18 dicembre a **2.766.944 persone**. Se non ti è arrivata non è persa: se hai i requisiti, la riconosce l'Agenzia delle Entrate con la dichiarazione dei redditi.",
    href: "/blog/somma-non-imponibile-naspi-cassa-integrazione-2026",
  },
  {
    domanda: "Bonus nido 2026: entro quando la domanda?",
    risposta:
      "Entro il **31 dicembre 2026**, sul sito INPS o tramite patronato. L'INPS paga ogni mese dopo aver controllato la ricevuta.",
    href: "/blog/bonus-asilo-nido-2026-3600-euro-domanda-inps",
  },
  {
    domanda: "Come si chiede il C2 storico online nel Lazio?",
    risposta:
      "Sul **Portale Lazio Lavoro** con SPID, CIE o CNS: Richieste documenti > Nuova richiesta > C2 Storico. Poi lo scarichi lì.",
    href: "/blog/c2-storico-lazio-come-richiederlo-online",
  },
];
