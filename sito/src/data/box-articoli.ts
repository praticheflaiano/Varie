// Riquadro "Leggi anche" in fondo a un articolo scelto (31/12/2026, richiesta di Antonio): 3 guide collegate e pulsante Prenota.
// Chiave = slug dell'articolo; `articoli` = slug delle guide da collegare. Il testo dell'articolo non si tocca.
// Lo mostra ArticleLayout.astro subito dopo il testo (components/blog/BoxCollegati.astro): titolo e indirizzo si leggono
// dall'articolo collegato, `t` e `s` sono il testo breve della scheda. Uno slug sbagliato ferma la build.
export interface BoxArticoli {
  titolo: string;
  sotto: string;
  articoli: { slug: string; t: string; s: string }[];
  prenota: { t: string; s: string };
}

export const BOX_ARTICOLI: Record<string, BoxArticoli> = {
  "rome-for-senior-card-150-euro-anziani-farmacap": {
    titolo: "Hai più di 70 anni? Leggi anche",
    sotto: "Tre guide utili per te o per i tuoi genitori.",
    articoli: [
      { slug: "bonus-300-euro-over-75-salute-domanda-inps", t: "Bonus 300 euro over 75", s: "Chi lo prende e come si chiede" },
      { slug: "pensione-minima-2027-quanto-aumenta", t: "Pensione minima 2027", s: "Il nuovo importo e l'aumento" },
      { slug: "carta-identita-over-70-validita-illimitata-cie", t: "Carta d'identità dopo i 70 anni", s: "Chi non deve più rinnovarla e chi sì" },
    ],
    prenota: { t: "Prenota un appuntamento", s: "Nel nostro ufficio a Roma Vigne Nuove" },
  },
};
