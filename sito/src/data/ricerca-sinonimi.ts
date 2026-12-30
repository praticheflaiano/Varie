/**
 * Parole comuni → pagine del sito. Usato dalla ricerca interna:
 * - riquadro "Forse cerchi" in /cerca (1-3 link sopra i risultati);
 * - suggerimenti mentre scrivi nella casella di ricerca (SearchBox), senza caricare Pagefind;
 * - pagine suggerite quando la ricerca non trova nulla;
 * - la prima parola di ogni voce è il "termine principale": /cerca lo cerca anche con Pagefind
 *   (es. "carta 80 euro" cerca anche "carta acquisti").
 *
 * Come scrivere le parole: minuscole, senza accenti (il confronto li toglie comunque),
 * anche con gli errori di battitura più comuni. Le parole brevi (di, a, il, per…) sono ignorate.
 * Ogni indirizzo deve esistere: pagine in sito/src/pages, articoli /blog/<slug> in content/*.
 * Controllati il 27/11/2026.
 */
export type TipoVoce = "servizio" | "calcolatore" | "guida";

export interface VoceRicerca {
  /** Varianti che la gente scrive. La prima è il termine principale. */
  parole: string[];
  titolo: string;
  url: string;
  tipo: TipoVoce;
  /** Mostra il pulsante "Prenota" (solo per i servizi che si fanno in ufficio). */
  prenota?: boolean;
}

type Link = [titolo: string, url: string, tipo: TipoVoce, prenota?: boolean];

/** Stesse parole per più pagine: la prima pagina è la più importante. */
function gruppo(parole: string[], ...links: Link[]): VoceRicerca[] {
  return links.map(([titolo, url, tipo, prenota]) => ({ parole, titolo, url, tipo, ...(prenota ? { prenota } : {}) }));
}

// Documenti online (20/12/2026): nella ricerca solo quando il servizio è acceso (PUBLIC_DOCUMENTI_ATTIVO).
const DOCUMENTI_ATTIVI = import.meta.env.PUBLIC_DOCUMENTI_ATTIVO === "1";
const VOCI_DOCUMENTI: VoceRicerca[] = DOCUMENTI_ATTIVI ? [
  ...gruppo(["visura catastale", "visure catastali", "visura catasto", "visura immobile", "visura storica"], ["Visura catastale online", "/documenti-online/visura-catastale", "servizio"]),
  ...gruppo(["ricerca immobili", "immobili intestati", "immobili codice fiscale", "case intestate"], ["Ricerca immobili di una persona", "/documenti-online/ricerca-immobili", "servizio"]),
  ...gruppo(["planimetria", "planimetria catastale"], ["Planimetria catastale online", "/documenti-online/planimetria-catastale", "servizio"]),
  ...gruppo(["estratto di mappa", "mappa catastale"], ["Estratto di mappa catastale", "/documenti-online/estratto-di-mappa", "servizio"]),
  ...gruppo(["elaborato planimetrico"], ["Elaborato planimetrico", "/documenti-online/elaborato-planimetrico", "servizio"]),
  ...gruppo(["ispezione ipotecaria", "ipoteca", "ipoteche", "pignoramento casa", "conservatoria"], ["Ispezione ipotecaria online", "/documenti-online/ispezione-ipotecaria", "servizio"]),
  ...gruppo(["visura pra", "visura targa", "proprietario auto", "fermo amministrativo auto"], ["Visura PRA per targa", "/documenti-online/visura-pra", "servizio"]),
  ...gruppo(["visura bolli", "bolli pagati", "bollo arretrato"], ["Visura bolli auto", "/documenti-online/visura-bolli-auto", "servizio"]),
  ...gruppo(["visura camerale", "camera di commercio", "registro imprese"], ["Visura camerale online", "/documenti-online/visura-camerale", "servizio"]),
  ...gruppo(["veicoli intestati", "auto intestate", "visura nominativa", "visura pra nominativa", "proprietari pra"], ["Veicoli intestati a una persona", "/documenti-online/veicoli-intestati", "servizio"]),
  ...gruppo(["certificato camerale", "certificato iscrizione camera di commercio", "certificato registro imprese"], ["Certificato camerale online", "/documenti-online/certificato-camerale", "servizio"]),
  ...gruppo(["bilancio societa", "bilancio azienda", "bilancio depositato", "bilancio impresa"], ["Bilancio di un'impresa online", "/documenti-online/bilancio-impresa", "servizio"]),
  ...gruppo(["visura protesti", "protesti", "sono protestato", "protestato", "assegno protestato", "cambiale protestata"], ["Visura protesti online", "/documenti-online/visura-protesti", "servizio"]),
  ...gruppo(["centrale rischi", "centrale dei rischi", "centrale rischi banca d italia", "segnalazione banca d italia"], ["Centrale Rischi Banca d'Italia", "/documenti-online/centrale-rischi", "servizio"]),
  ...gruppo(["documenti online", "visure online"], ["Documenti e visure online", "/documenti-online", "servizio"]),
] : [];

export const VOCI_RICERCA: VoceRicerca[] = [
  ...VOCI_DOCUMENTI,
  // Lavoro e disoccupazione
  ...gruppo(
    ["naspi", "disoccupazione", "sussidio di disoccupazione", "sussidio", "indennita di disoccupazione", "ho perso il lavoro", "perso il lavoro", "licenziato", "licenziata", "fine contratto", "nasp", "naspy", "naspi domanda", "disocupazione", "disoccupazzione", "disoccupata", "disoccupato", "naspi online", "domanda naspi online", "naspi senza spid", "naspi gratis", "patronato naspi online"],
    ["NASpI: la domanda di disoccupazione", "/naspi", "servizio", true],
    ["Calcolo NASpI: quanto ti spetta e per quanto", "/calcolo-naspi", "calcolatore"],
  ),
  // "calcolo naspi" & simili: prima il calcolatore, poi la pagina del servizio (27/11/2026)
  ...gruppo(["calcolo naspi", "calcolare naspi", "naspi calcolo", "calcolatore naspi", "simulatore naspi", "simulazione naspi", "quanto prendo naspi", "quanto spetta naspi", "importo naspi", "stima naspi", "quanto dura la naspi", "durata naspi", "naspi netto", "quanto si prende naspi", "naspi quanto si prende", "naspi al mese", "quanto e la naspi"], ["Calcolo NASpI: quanto ti spetta e per quanto", "/calcolo-naspi", "calcolatore"]),
  ...gruppo(["dis coll", "discoll", "dis-coll", "disoccupazione collaboratori", "disoccupazione co co co", "disoccupazione cococo", "disoccupazione assegnisti", "disoccupazione dottorandi"], ["DIS-COLL 2026: disoccupazione dei collaboratori", "/naspi/dis-coll", "guida"]),
  ...gruppo(["disoccupazione agricola", "disoccupazione braccianti", "disoccupazione operai agricoli", "ds agricola", "102 giornate"], ["Disoccupazione agricola 2026: domanda entro il 31 marzo 2027", "/blog/disoccupazione-agricola-2026-domanda-31-marzo-2027", "guida"]),
  // pensione casalinghe (27/12/2026): il calcolatore, poi la guida
  ...gruppo(["calcolo pensione casalinghe", "calcolatore pensione casalinghe", "quanto prende una casalinga di pensione", "simulazione pensione casalinghe"], ["Calcolo pensione casalinghe", "/calcolo-pensione-casalinghe", "calcolatore"]),
  ...gruppo(["pensione casalinghe", "pensione casalinga", "fondo casalinghe", "contributi casalinghe", "casalinga pensione requisiti", "pensione casalinghe 2027", "pensione senza aver lavorato"], ["Pensione casalinghe 2027: requisiti, età e quanto spetta", "/blog/pensione-casalinghe-2027-requisiti-eta-quanto-spetta", "guida"]),
  // ravvedimento operoso (21/12/2026)
  ...gruppo(["ravvedimento operoso", "ravvedimento", "calcolo ravvedimento", "ravvedimento imu", "ravvedimento tari", "rata saltata", "pagato in ritardo", "sanzione ritardo f24", "interessi legali 2027", "ravvedimento operoso 2027"], ["Calcolo ravvedimento operoso IMU e TARI", "/calcolo-ravvedimento-operoso", "calcolatore"]),
  // "somma aggiuntiva naspi" e simili: il calcolatore (21/12/2026), poi l'articolo
  ...gruppo(["calcolo somma aggiuntiva", "somma aggiuntiva naspi calcolo", "calcolo somma non imponibile", "calcolo bonus naspi", "quanto e la somma aggiuntiva", "somma aggiuntiva come si calcola"], ["Calcolo somma aggiuntiva NASpI", "/calcolo-somma-aggiuntiva-naspi", "calcolatore"]),
  ...gruppo(["anticipo naspi", "calcolo anticipo naspi", "naspi anticipata", "naspi in un unica soluzione", "aprire partita iva con la naspi", "domanda anticipo naspi", "anticipo naspi patronato", "anticipazione naspi"], ["Anticipo NASpI: calcolo e domanda gratis", "/anticipo-naspi", "calcolatore"]),
  ...gruppo(["quando arriva la naspi", "pagamento naspi", "naspi non arrivata", "naspi pagamento"], ["Quando arriva la NASpI", "/naspi/pagamento", "guida"]),
  ...gruppo(["ricorso naspi", "naspi respinta", "naspi rifiutata", "rigetto naspi"], ["Ricorso NASpI", "/naspi/ricorso", "guida"]),
  ...gruppo(["did", "did online", "immediata disponibilita", "dichiarazione di immediata disponibilita"], ["DID online: la dichiarazione di immediata disponibilità", "/naspi/did", "guida"]),
  ...gruppo(["lavorare con la naspi", "nuovo lavoro naspi", "naspi com", "naspi e lavoro"], ["Lavorare durante la NASpI", "/naspi/nuovo-lavoro", "guida"]),
  ...gruppo(["siisl", "patto di attivazione digitale", "pad naspi"], ["SIISL: il patto di attivazione digitale", "/siisl", "servizio"]),
  ...gruppo(["naspi malattia", "malattia naspi", "malattia durante la naspi", "sospensione naspi malattia", "malattia disoccupato", "malattia dopo licenziamento", "in malattia fine contratto", "certificato capacita lavorativa", "certificato riacquisto capacita lavorativa", "malattia ultimo giorno di lavoro"],
    ["Malattia durante la NASpI: quando si sospende", "/blog/malattia-durante-naspi-sospensione-60-giorni", "guida"],
    ["In malattia a fine lavoro: malattia o NASpI", "/blog/naspi-malattia-fine-rapporto-lavoro", "guida"],
  ),
  ...gruppo(["fondo di garanzia", "tfr non pagato", "stipendi non pagati", "azienda fallita", "fallimento"], ["Fondo di garanzia INPS: TFR e stipendi non pagati", "/naspi/fondo-garanzia-tfr", "guida"]),
  ...gruppo(
    ["dimissioni", "dimissioni online", "licenziarsi", "mi licenzio", "dimettersi", "dimettermi", "dare le dimissioni", "dimissioni giusta causa", "dimisioni", "dimmissioni"],
    ["Dimissioni online: le facciamo noi", "/dimissioni-online", "servizio", true],
  ),

  // Assegno di inclusione e carte
  ...gruppo(
    ["assegno di inclusione", "adi", "reddito di cittadinanza", "reddito cittadinanza", "rdc", "sfl", "supporto formazione lavoro", "supporto per la formazione e il lavoro", "assegno inclusione"],
    ["Assegno di inclusione e SFL: la domanda", "/adi-sfl", "servizio", true],
    ["Calcolo Assegno di inclusione: quanto spetta", "/calcolo-assegno-inclusione", "calcolatore"],
  ),
  ...gruppo(["calcolo assegno di inclusione", "calcolo adi", "calcolatore adi", "simulatore adi", "quanto spetta adi", "importo adi", "importo assegno di inclusione"], ["Calcolo Assegno di inclusione: quanto spetta", "/calcolo-assegno-inclusione", "calcolatore"]),
  ...gruppo(
    ["carta acquisti", "carta 80 euro", "80 euro", "social card", "socialcard", "carta sociale", "carta acquisto", "carta 40 euro"],
    ["Carta Acquisti: 80 euro ogni due mesi", "/blog/carta-acquisti-2026-80-euro-differenza-carta-dedicata-a-te", "guida"],
  ),
  ...gruppo(
    ["carta dedicata a te", "carta dedicata", "carta 500 euro", "500 euro", "carta del comune"],
    ["Carta Dedicata a te: 500 euro", "/blog/carta-dedicata-a-te-2026-2027-scadenza-16-dicembre", "guida"],
  ),

  // Bollette
  ...gruppo(
    ["bonus bollette", "bonus luce", "bonus gas", "bonus acqua", "bonus sociale", "bonus energia", "bonus bolletta", "bonus luce e gas", "sconto bollette"],
    ["Bonus bollette: luce, gas e acqua", "/blog/bonus-bollette-2027-isee-luce-gas-acqua", "guida"],
    ["Controllo bollette luce e gas, gratis", "/luce-gas", "servizio", true],
  ),
  ...gruppo(["bollette", "bolletta", "bolletta luce", "bolletta gas", "luce e gas", "luce gas", "bolletta alta", "cambiare fornitore", "luce", "gas"], ["Controllo bollette luce e gas, gratis", "/luce-gas", "servizio", true]),

  // 730 e tasse
  ...gruppo(["conguaglio", "conguaglio busta paga", "conguaglio irpef", "conguaglio fine anno", "busta paga piu bassa", "busta paga dicembre", "busta paga gennaio", "stipendio piu basso", "stipendio dicembre", "stipendio gennaio", "due cu", "due datori di lavoro", "due lavori", "trattamento integrativo", "bonus renzi", "taglio cuneo", "fringe benefit", "restituire bonus", "controllo busta paga", "leggere busta paga"], ["Busta paga più bassa: il conguaglio e cosa controllare", "/blog/busta-paga-conguaglio-dicembre-gennaio-cosa-controllare", "guida"], ["Modello 730: la dichiarazione dei redditi", "/730", "servizio", true]),
  ...gruppo(["730 2027", "dichiarazione dei redditi 2027", "dichiarazione redditi 2027", "modello 730 2027", "scadenza 730 2027", "modello redditi 2027", "novita 730 2027", "precompilata 2027", "quando esce il 730 2027", "cu 2027", "certificazione unica 2027", "irpef 33", "quadro z", "730 colf", "730 badante", "dichiarazione redditi colf"], ["Dichiarazione dei redditi 2027: novità e scadenze", "/blog/dichiarazione-redditi-2027-730-novita-scadenze", "guida"], ["Modello 730: la dichiarazione dei redditi", "/730", "servizio", true]),
  ...gruppo(
    ["730", "modello 730", "dichiarazione dei redditi", "dichiarazione redditi", "precompilata", "730 precompilato", "dichiarazione precompilata", "rimborso irpef", "modello redditi", "redditi pf", "unico", "740", "dichiarazzione dei redditi", "dichiarazione dei reddito"],
    ["Modello 730: la dichiarazione dei redditi", "/730", "servizio", true],
    ["Guida al 730: documenti e scadenze", "/blog/guida-730-2026-documenti-scadenze", "guida"],
  ),
  ...gruppo(["spese mediche", "detrazioni", "spese detraibili", "scontrini farmacia", "detrazione"], ["Detrazioni spese mediche nel 730", "/blog/detrazioni-spese-mediche-730-2026-guida-completa", "guida"], ["Modello 730: la dichiarazione dei redditi", "/730", "servizio", true]),
  ...gruppo(
    ["tari", "imu", "rifiuti", "tassa rifiuti", "tassa sui rifiuti", "ama", "tasi", "seconda casa", "avviso ama", "f24 imu", "tassa casa"],
    ["IMU e TARI: calcolo, F24 ed esenzioni", "/imu-tari", "servizio", true],
  ),
  ...gruppo(["rate cartelle 2027", "96 rate", "96 rate cartelle", "rateizzazione cartelle 2027", "rateizzare cartelle 2027", "quante rate cartelle", "rateizzazione 96 rate", "rate cartelle dal 2027"], ["Rateizzazione cartelle 2027: fino a 96 rate", "/blog/rateizzazione-cartelle-2027-96-rate", "guida"]),
  ...gruppo(
    ["cartelle", "cartella esattoriale", "cartelle esattoriali", "rottamazione", "rottamazione quinquies", "debiti", "debito", "agenzia riscossione", "agenzia delle entrate riscossione", "ader", "equitalia", "rateizzazione", "rateizzare", "rateizzare debiti"],
    ["Cartelle esattoriali e rateizzazione", "/cartelle-rateizzazione", "servizio", true],
    ["Rottamazione quinquies: come funziona", "/blog/rottamazione-quinquies-2026", "guida"],
  ),
  ...gruppo(["rottamazione quater", "quater", "rate rottamazione quater", "scadenze rottamazione quater", "rottamazione quater 2027", "riammissione rottamazione quater"], ["Rottamazione quater 2027: le ultime 4 rate", "/blog/rottamazione-quater-rate-2027-scadenze", "guida"]),
  ...gruppo(["contratto affitto", "contratto di affitto", "affitto", "locazione", "registrazione contratto", "cedolare secca", "canone concordato", "asseverazione", "asseverazione canone concordato", "attestazione canone concordato"], ["Contratti d'affitto: la registrazione", "/contratti-affitto", "servizio", true]),
  ...gruppo(["scadenze gennaio", "scadenze gennaio 2027", "scadenze di gennaio", "cosa scade a gennaio", "scadenze fiscali gennaio"], ["Scadenze gennaio 2027 a Roma", "/blog/scadenze-gennaio-2027-roma-isee-colf-canone-rai", "guida"]),
  ...gruppo(["ratei", "rateo", "ratei pensione", "ratei maturati e non riscossi", "ratei non riscossi", "rateo pensione eredi", "quote di pensione agli eredi", "ap161"], ["Ratei di pensione non riscossi: domanda degli eredi", "/blog/ratei-pensione-non-riscossi-eredi-domanda-inps", "guida"]),
  ...gruppo(["canone rai", "rai", "canone tv", "esenzione canone"], ["Esenzione canone RAI", "/blog/canone-rai-2027-esenzione-over-75-non-detenzione", "guida"]),
  ...gruppo(["scadenze", "scadenza", "scadenziario", "calendario fiscale"], ["Scadenze fiscali e INPS", "/scadenze", "servizio"]),

  // ISEE
  ...gruppo(
    ["isee", "dsu", "dichiarazione sostitutiva unica", "isse", "iseee", "isee 2027", "isee universitario", "isee minorenni", "isee sociosanitario", "rinnovo isee", "fare isee", "caf isee", "isee caf", "dove fare isee", "isee gratis", "isee vicino a me", "isee roma nord", "isee vigne nuove", "prenotare isee", "appuntamento isee", "quanto costa isee"],
    ["ISEE gratis: lo facciamo noi", "/isee", "servizio", true],
    ["Quale ISEE ti serve: il test", "/quale-isee", "calcolatore"],
  ),
  ...gruppo(["isee corrente", "isee aggiornato", "isee dopo licenziamento"], ["ISEE corrente: quando conviene", "/blog/isee-corrente-quando-conviene-roma", "guida"], ["ISEE gratis: lo facciamo noi", "/isee", "servizio", true]),
  ...gruppo(["giacenza poste", "giacenza media poste", "certificazione isee poste", "bancoposta isee", "libretto postale isee", "postepay isee"], ["Giacenza media Poste per l'ISEE: come richiederla", "/blog/giacenza-media-poste-italiane-isee-2027-come-richiederla", "guida"]),
  ...gruppo(["mutuo residuo", "debito residuo mutuo", "capitale residuo", "documenti banca isee", "giacenza media banca", "giacenza media intesa", "giacenza media unicredit", "giacenza media bnl", "giacenza media ing", "giacenza media revolut", "saldo 31 dicembre"], ["Saldo, giacenza e mutuo per l'ISEE: banca per banca", "/saldo-giacenza-mutuo-isee", "guida", true]),
  ...gruppo(["giacenza media", "saldo e giacenza", "giacenza"], ["Saldo, giacenza e mutuo: banca per banca", "/saldo-giacenza-mutuo-isee", "guida", true], ["Giacenza media ISEE: come si calcola", "/blog/giacenza-media-isee-2027-come-calcolarla-dove-trovarla", "guida"]),

  // Famiglia
  ...gruppo(
    ["assegno unico", "auu", "assegno unico universale", "assegno per i figli", "assegno figli", "assegno unico figli"],
    ["Assegno Unico: la domanda", "/assegno-unico", "servizio", true],
    ["Calcolo Assegno Unico: quanto spetta per figlio", "/calcolo-assegno-unico", "calcolatore"],
  ),
  ...gruppo(["calcolo assegno unico", "calcolatore assegno unico", "simulatore assegno unico", "simulazione assegno unico", "quanto spetta assegno unico", "importo assegno unico", "tabella assegno unico"], ["Calcolo Assegno Unico: quanto spetta per figlio", "/calcolo-assegno-unico", "calcolatore"]),
  ...gruppo(
    ["maternita", "maternita obbligatoria", "congedo di maternita", "gravidanza a rischio", "maternita anticipata", "paternita", "congedo di paternita", "indennita di maternita"],
    ["Calcolo maternità e congedi: date e importi", "/calcolo-maternita-congedi", "calcolatore"],
    ["Maternità obbligatoria: i 5 mesi", "/blog/maternita-obbligatoria-5-mesi-gravidanza-a-rischio-lavori-pericolosi", "guida"],
  ),
  ...gruppo(["calcolo maternita", "calcolo paternita", "calcolatore maternita", "simulatore maternita", "date maternita"], ["Calcolo maternità e congedi: date e importi", "/calcolo-maternita-congedi", "calcolatore"]),
  ...gruppo(
    ["congedo parentale", "congedo", "maternita facoltativa", "astensione facoltativa", "facoltativa"],
    ["Calcolo congedo parentale: mesi e importo", "/calcolo-congedo-parentale", "calcolatore"],
    ["Congedo parentale: quanti mesi e come si chiede", "/blog/congedo-parentale-guida-mesi-80-per-cento-domanda", "guida"],
  ),
  ...gruppo(["calcolo congedo parentale", "calcolatore congedo parentale", "simulatore congedo parentale"], ["Calcolo congedo parentale: mesi e importo", "/calcolo-congedo-parentale", "calcolatore"]),
  ...gruppo(
    ["bonus nido", "bonus asilo nido", "asilo nido", "nido", "bonus asilo"],
    ["Bonus nido: domanda e ricevute", "/blog/bonus-asilo-nido-2026-3600-euro-domanda-inps", "guida"],
    ["Bonus nido 2027: importi e chi non rifà la domanda", "/blog/bonus-nido-2027-domanda-importi", "guida"],
    ["Bonus nido, nuovi nati e maternità: la domanda", "/bonus-famiglia", "servizio", true],
  ),
  ...gruppo(["bonus nido 2027", "asilo nido 2027", "bonus asilo nido 2027"], ["Bonus nido 2027: importi e chi non rifà la domanda", "/blog/bonus-nido-2027-domanda-importi", "guida"]),
  ...gruppo(
    ["bonus nuovi nati", "bonus nascita", "bonus 1000 euro", "bonus bebe", "bonus neonato", "nuovi nati", "bonus figli"],
    ["Bonus nuovi nati: 1.000 euro per ogni figlio", "/blog/bonus-nuovi-nati-1000-euro-domanda-120-giorni", "guida"],
    ["Bonus nido, nuovi nati e maternità: la domanda", "/bonus-famiglia", "servizio", true],
  ),
  // 22/12/2026: novità della legge di bilancio 2027
  ...gruppo(["bonus 300 euro", "300 euro", "over 75", "salute 75", "carta over 75", "bonus anziani", "carta 300 euro"], ["Bonus 300 euro over 75", "/blog/bonus-300-euro-over-75-salute-domanda-inps", "guida"]),
  // 24/12/2026: card del Comune per gli anziani (Farmacap)
  ...gruppo(["rome for senior", "roma for senior", "card 150 euro", "150 euro", "card anziani", "farmacap", "card farmacia", "carta anziani roma"], ["Rome for Senior: card da 150 euro", "/blog/rome-for-senior-card-150-euro-anziani-farmacap", "guida"]),
  ...gruppo(["conto cointestato", "stipendio cointestato", "iban stipendio", "stipendio conto", "pensione cointestato", "pensione conto cointestato"], ["Stipendio sul conto cointestato", "/blog/stipendio-conto-cointestato-2027-cosa-cambia", "guida"]),
  // 3/12/2026: Fondo "Valore nuovi nati" (legge di bilancio 2027, art. 58)
  ...gruppo(
    ["valore nuovi nati", "fondo nuovi nati", "salvadanaio inps", "salvadanaio neonati", "salvadanaio", "100 euro neonati", "100 euro all'anno bambini", "conto neonati inps", "salvadanaio nuovi nati", "100 euro nuovi nati"],
    ["Fondo Valore nuovi nati 2027: il salvadanaio INPS", "/blog/fondo-valore-nuovi-nati-2027-100-euro-salvadanaio-inps", "guida"],
  ),
  ...gruppo(["bonus mamme", "bonus mamma", "bonus mamme lavoratrici"], ["Nuovo bonus mamme", "/blog/nuovo-bonus-mamme-2026-domanda-inps-31-dicembre", "guida"]),
  ...gruppo(["assegno di maternita del comune", "assegno maternita comune", "maternita comune"], ["Assegno di maternità dei Comuni", "/blog/assegno-maternita-comune-2026-roma", "guida"]),
  ...gruppo(
    ["colf", "badante", "badanti", "lavoro domestico", "domestica", "babysitter", "baby sitter", "assumere badante", "contributi colf", "assumere colf"],
    ["Colf e badanti: assunzione e contributi", "/colf-badanti", "servizio", true],
    ["Calcolo costo colf e badante", "/calcolo-costo-colf-badante", "calcolatore"],
  ),
  ...gruppo(["costo colf", "costo badante", "calcolo colf", "calcolo badante", "calcolo stipendio badante", "calcolo contributi colf", "quanto costa una badante", "stipendio badante"], ["Calcolo costo colf e badante", "/calcolo-costo-colf-badante", "calcolatore"]),
  ...gruppo(["tfr colf", "calcolo tfr colf", "calcolo tfr badante", "tfr badante", "liquidazione badante", "liquidazione colf"], ["Calcolo TFR colf e badanti", "/calcolo-tfr-colf-badanti", "calcolatore"]),
  ...gruppo(["cessazione colf", "cessazione badante", "cessazione lavoro domestico", "cessazione rapporto di lavoro domestico", "comunicazione cessazione inps", "chiudere rapporto badante", "inps cessazione colf"], ["Cessazione lavoro domestico: comunicazione INPS", "/blog/cessazione-rapporto-colf-badante-comunicazione-inps-come-fare", "guida"]),
  ...gruppo(["morte datore di lavoro", "morte datore di lavoro badante", "morte assistito badante", "decesso datore di lavoro domestico", "eredi badante", "badante morte assistito"], ["Morte del datore di lavoro di colf e badanti", "/blog/morte-datore-lavoro-colf-badante-cosa-devono-fare-eredi", "guida"]),
  ...gruppo(["busta paga colf", "busta paga badante", "prospetto paga colf", "prospetto paga badante", "calcolo busta paga colf", "calcolo busta paga badante", "busta paga badanti"], ["Busta paga di colf e badanti", "/blog/busta-paga-colf-badante-prospetto-paga-come-si-fa", "guida"]),
  ...gruppo(["malattia colf", "malattia badante", "infortunio colf", "infortunio badante", "malattia colf chi paga", "ccnl colf malattia", "inail colf"], ["Malattia e infortunio di colf e badanti", "/blog/malattia-infortunio-colf-badante-chi-paga-quanti-giorni", "guida"]),
  ...gruppo(["licenziamento colf", "licenziamento badante", "licenziare badante", "licenziare colf", "preavviso colf", "preavviso badante", "dimissioni colf", "dimissioni badante"], ["Licenziamento e dimissioni di colf e badanti", "/blog/licenziamento-dimissioni-colf-badante-preavviso-tfr", "guida"]),

  // Pensioni
  ...gruppo(["assegno ordinario di invalidita", "assegno ordinario invalidita", "aoi", "assegno invalidita inps lavoro", "trattenuta assegno invalidita", "assegno invalidita e lavoro", "rinnovo assegno invalidita", "conferma assegno invalidita", "requisiti assegno invalidita"], ["Assegno ordinario di invalidità: requisiti, rinnovo e riduzioni", "/blog/assegno-ordinario-invalidita-lavoro-riduzione-trattenuta-2027", "guida"]),
  ...gruppo(["contributi figurativi maternita", "maternita fuori rapporto di lavoro", "accredito maternita", "contributi maternita pensione", "maternita senza lavoro contributi"], ["Contributi per la maternità avuta quando non lavoravi", "/blog/contributi-figurativi-maternita-fuori-rapporto-lavoro-domanda", "guida"]),
  ...gruppo(["pensione minima", "minimo pensione", "trattamento minimo", "integrazione al minimo", "minima"], ["Pensione minima 2027: importo e aumenti", "/blog/pensione-minima-2027-quanto-aumenta", "guida"]),
  ...gruppo(
    ["pensione di reversibilita", "reversibilita", "reversibile", "pensione del marito", "pensione della moglie", "reversibilta", "riversibilita", "pensione ai superstiti"],
    ["Pensione di reversibilità: quanto spetta", "/blog/pensione-reversibilita-quanto-spetta-domanda", "guida"],
    ["Pensioni: il patronato", "/pensioni", "servizio", true],
  ),
  ...gruppo(["assegno di vedovanza", "vedovanza", "vedova", "vedovo"], ["Assegno di vedovanza: ti spetta?", "/assegno-vedovanza", "calcolatore"]),
  ...gruppo(["assegno sociale", "pensione sociale"], ["Assegno sociale: importo e requisiti", "/blog/assegno-sociale-2026-importo-requisiti-domanda", "guida"]),
  ...gruppo(["cedolino", "cedolino pensione", "cedolino inps", "cedolini", "obis m"], ["Cedolino della pensione: come leggerlo", "/blog/cedolino-pensione-novembre-dicembre-2026-come-leggerlo", "guida"]),
  ...gruppo(["lavori condominio pagati da un condomino", "condominio detrazione 50", "lavori parti comuni detrazione", "spese condominiali pagate da me", "principio di diritto 4 2026"], ["Lavori in condominio pagati da un solo condòmino: detrazione al 50%", "/blog/lavori-condominio-pagati-da-un-condomino-detrazione-50-principio-4-2026", "guida"]),
  ...gruppo(["quattordicesima dicembre", "quattordicesima a dicembre"], ["Cedolino pensione dicembre 2026: tredicesima, quattordicesima e 154,94 €", "/blog/cedolino-pensione-novembre-dicembre-2026-come-leggerlo", "guida"]),
  ...gruppo(["154 euro", "importo aggiuntivo", "bonus 154", "tredicesima", "tredicesima pensione"], ["Bonus 154,94 euro sulla pensione di dicembre", "/blog/importo-aggiuntivo-154-euro-pensione-dicembre-2026", "guida"]),
  ...gruppo(["quota 64", "pensione a 64 anni", "pensione 64 anni", "pensione anticipata 64", "uscita a 64 anni", "38 anni di contributi", "39 anni di contributi"], ["Quota 64 nel 2027: requisiti e domanda", "/blog/quota-64-pensione-anticipata-2027-requisiti", "guida"]),
  ...gruppo(["aumento pensioni", "rivalutazione", "rivalutazione pensioni", "perequazione"], ["Rivalutazione pensioni 2027", "/blog/rivalutazione-pensioni-2027-aumento-gennaio-fasce", "guida"]),
  ...gruppo(["ape sociale", "ape"], ["APE sociale: la domanda", "/blog/ape-sociale-2026-ultima-scadenza-30-novembre", "guida"]),
  ...gruppo(
    ["pensione", "pensioni", "andare in pensione", "quando vado in pensione", "calcolo pensione", "stima pensione", "simulatore pensione", "simulazione pensione", "calcolatore pensione", "pensione anticipata", "pensione di vecchiaia", "requisiti pensione", "ecocert", "estratto contributivo", "estratto conto inps", "contributi inps"],
    ["Pensioni: il patronato", "/pensioni", "servizio", true],
    ["Stima della pensione dall'estratto INPS", "/stima-pensione", "calcolatore"],
    ["Requisiti pensione 2027", "/blog/requisiti-pensione-2027-vecchiaia-anticipata", "guida"],
  ),
  ...gruppo(["red", "modello red", "icric", "iclav", "accas", "invciv", "dichiarazione reddituale"], ["Modello RED, ICRIC, ICLAV e ACC.AS/PS", "/red-invciv", "servizio", true]),
  ...gruppo(["pagamenti inps", "quando paga inps", "date pagamento inps", "calendario pagamenti"], ["Pagamenti INPS del mese", "/pagamenti-inps", "servizio"]),

  // Invalidità e disabilità
  ...gruppo(
    ["104", "legge 104", "l104", "handicap", "invalidita", "invalidita civile", "disabilita", "disabile", "verbale invalidita", "pensione di invalidita", "aggravamento", "invalidi", "invalido"],
    ["Invalidità civile e legge 104", "/invalidita-104", "servizio", true],
    ["Legge 104 comma 1 o comma 3: che differenza c'è", "/blog/legge-104-comma-1-comma-3-differenza-benefici", "guida"],
  ),
  ...gruppo(["percentuale invalidita", "calcolo invalidita", "calcolo percentuale invalidita", "tabella invalidita", "tabelle invalidita", "tabella percentuali invalidita", "percentuali invalidita", "punteggio invalidita", "calcolo riduzionistico", "formula riduzionistica", "tabella ministeriale invalidita", "invalidita patologie", "percentuale invalidita malattia", "elenco patologie invalidita", "cosa portare visita invalidita", "punti invalidita", "punti di invalidita", "quanta invalidita ho", "quanti punti invalidita", "calcolatore invalidita", "simulatore invalidita", "stima invalidita"], ["Calcolo della percentuale di invalidità civile", "/calcolo-percentuale-invalidita", "calcolatore"]),
  ...gruppo(["percentuale invalidita diabete", "punti invalidita diabete", "invalidita diabete", "diabete invalidita", "diabete tipo 2 invalidita", "diabete tipo 1 invalidita", "tabella invalidita diabete"], ["Percentuale di invalidità per il diabete", "/blog/percentuale-invalidita-diabete-tabella-punti", "guida"]),
  ...gruppo(["percentuale invalidita infarto", "punti invalidita infarto", "invalidita infarto", "invalidita cuore", "percentuale invalidita cuore", "invalidita scompenso cardiaco", "invalidita pacemaker", "invalidita valvola cardiaca"], ["Percentuale di invalidità per infarto e cuore", "/blog/percentuale-invalidita-cuore-infarto-tabella-punti", "guida"]),
  ...gruppo(["congedo oncologico", "congedo malattie oncologiche", "congedo 24 mesi", "congedo tumore", "contributi volontari congedo", "legge 106 2025", "congedo invalidita 74"], ["Congedo fino a 24 mesi per tumore o invalidità al 74%: i contributi", "/blog/congedo-malattie-oncologiche-24-mesi-contributi-volontari", "guida"]),
  ...gruppo(["percentuale invalidita tumore", "punti invalidita tumore", "invalidita tumore", "invalidita cancro", "invalidita chemioterapia", "invalidita oncologica"], ["Percentuale di invalidità per il tumore", "/blog/percentuale-invalidita-tumore-tabella-punti-cosa-spetta", "guida"]),
  ...gruppo(["percentuale invalidita depressione", "punti invalidita depressione", "invalidita depressione", "invalidita ansia", "percentuale invalidita ansia", "invalidita disturbo ansioso"], ["Percentuale di invalidità per depressione e ansia", "/blog/percentuale-invalidita-depressione-ansia-tabella-punti-cosa-spetta", "guida"]),
  ...gruppo(["protesi anca invalidita", "protesi ginocchio invalidita", "protesi invalidita", "punti invalidita protesi", "percentuale invalidita protesi", "protesi anca", "protesi ginocchio"], ["Percentuale di invalidità con protesi d'anca o di ginocchio", "/blog/protesi-anca-ginocchio-percentuale-invalidita", "guida"]),
  ...gruppo(["ernia del disco invalidita", "ernia disco invalidita", "mal di schiena invalidita", "sciatica invalidita", "scoliosi invalidita", "percentuale invalidita schiena", "punti invalidita ernia"], ["Percentuale di invalidità per ernia del disco e schiena", "/blog/ernia-del-disco-schiena-percentuale-invalidita", "guida"]),
  ...gruppo(["invalidita cosa spetta", "invalidita 67", "invalidita 74", "invalidita 80", "invalidita 100", "invalidita 46", "invalidita 34", "benefici invalidita civile", "cosa spetta con invalidita"], ["Invalidità 2026: cosa spetta con 34, 46, 67, 74 e 100%", "/blog/invalidita-2026-cosa-spetta-34-46-67-74-100", "guida"]),
  ...gruppo(["certificato medico invalidita", "certificato medico introduttivo", "certificato introduttivo", "costo certificato invalidita", "certificato 104", "medico certificatore", "costo pratica 104", "costo pratica invalidita"], ["Certificato medico per l'invalidità: quanto costa e chi lo fa", "/blog/certificato-medico-invalidita-civile-quanto-costa-chi-lo-fa", "guida"], ["Invalidità civile e legge 104", "/invalidita-104", "servizio"]),
  ...gruppo(["aggravamento invalidita", "aggravamento", "aggravamento 104", "domanda di aggravamento", "revisione invalidita"], ["Aggravamento dell'invalidità: quando e come chiederlo", "/blog/aggravamento-invalidita-civile-quando-come-chiederlo", "guida"]),
  ...gruppo(["ricorso invalidita", "invalidita respinta", "verbale invalidita respinto", "ricorso 104", "domanda invalidita respinta", "accertamento tecnico preventivo"], ["Invalidità respinta o percentuale bassa: cosa fare", "/blog/invalidita-civile-respinta-percentuale-bassa-ricorso-cosa-fare", "guida"]),
  ...gruppo(["comma 3", "104 comma 3", "comma 1", "104 grave", "articolo 3 comma 3"], ["Legge 104 comma 1 o comma 3: che differenza c'è", "/blog/legge-104-comma-1-comma-3-differenza-benefici", "guida"]),
  ...gruppo(
    ["caregiver", "caregiver familiare", "care giver", "assisto un familiare", "assistere un familiare", "familiare disabile"],
    ["Caregiver familiare: permessi e aiuti", "/caregiver", "servizio", true],
    ["Legge caregiver 2027: cosa prevede", "/blog/legge-caregiver-familiare-ddl-senato-contributo", "guida"],
    ["Contributo caregiver 2027: ti spetta?", "/calcolo-contributo-caregiver", "calcolatore"],
  ),
  ...gruppo(["contributo caregiver", "bonus caregiver", "caregiver 400 euro", "caregiver 1200 euro", "caregiver 91 ore", "caregiver prevalente", "domanda caregiver inps", "piattaforma caregiver", "requisiti caregiver", "calcolo contributo caregiver"], ["Contributo caregiver 2027: ti spetta?", "/calcolo-contributo-caregiver", "calcolatore"], ["Legge caregiver 2027: cosa prevede", "/blog/legge-caregiver-familiare-ddl-senato-contributo", "guida"]),
  ...gruppo(["legge caregiver", "legge caregiver approvata", "legge caregiver 2027", "ddl caregiver", "caregiver senato", "riconoscimento caregiver"], ["Legge caregiver 2027: cosa prevede", "/blog/legge-caregiver-familiare-ddl-senato-contributo", "guida"], ["Contributo caregiver 2027: ti spetta?", "/calcolo-contributo-caregiver", "calcolatore"]),
  ...gruppo(["buoni servizio", "buono servizio", "buoni servizio regione lazio", "non autosufficienti", "non autosufficienza", "familylazio", "family lazio", "700 euro badante", "bonus 700 euro", "contributo badante regione lazio", "buoni non autosufficienti"], ["Buoni servizio Lazio 2027 per non autosufficienti: fino a 700 € al mese", "/blog/buoni-servizio-non-autosufficienti-lazio-2027-700-euro", "guida"]),
  ...gruppo(
    ["cude", "contrassegno", "contrassegno disabili", "pass disabili", "tagliando disabili", "parcheggio disabili", "permesso disabili"],
    ["CUDE: il contrassegno disabili", "/cude", "servizio", true],
    ["Contrassegno CUDE: cosa cambia", "/blog/contrassegno-disabili-cude-novita-10-anni-riforma", "guida"],
  ),
  ...gruppo(["disability card", "carta europea disabilita", "carta disabilita"], ["Disability Card: chi può averla", "/disability-card", "servizio"]),
  ...gruppo(["esenzione ticket", "ticket", "codice esenzione"], ["Esenzione ticket per invalidità e 104", "/blog/esenzione-ticket-invalidita-104-lazio-codici", "guida"]),
  ...gruppo(["trasporto disabili", "trasporto disabili roma"], ["Trasporto disabili a Roma", "/blog/trasporto-disabili-roma-lista-attesa-2027-domanda", "guida"]),
  ...gruppo(
    ["accompagnamento", "accompagno", "indennita di accompagnamento", "indennita accompagnamento", "assegno di accompagnamento"],
    ["Indennità di accompagnamento 2026", "/blog/indennita-accompagnamento-2026-requisiti-importo-domanda", "guida", true],
    ["Invalidità civile e legge 104", "/invalidita-104", "servizio"],
  ),
  ...gruppo(["ciechi civili", "cieco civile", "cieco assoluto", "cieco parziale", "ventesimista", "ventesimisti", "ipovedente", "ipovedenti", "non vedente", "non vedenti", "sordo", "sordi", "sordo civile", "sordi civili", "sordita", "pensione ai sordi", "indennita di comunicazione", "sordocieco", "sordocecita"], ["Ciechi civili e sordi civili 2026", "/blog/ciechi-sordi-civili-2026-importi-requisiti", "guida"]),
  ...gruppo(["indennita di frequenza", "indennita frequenza", "indennita mensile di frequenza", "frequenza minori", "assegno di frequenza disabili", "minori disabili scuola"], ["Indennità di frequenza per minori con disabilità", "/blog/indennita-frequenza-minori-disabilita-2026", "guida"]),
  ...gruppo(["collocamento mirato", "legge 68", "legge 68 99", "categorie protette", "collocamento obbligatorio", "assunzioni obbligatorie", "iscrizione liste collocamento", "lavoro disabili", "quota disabili azienda", "centro per l impiego invalidi", "graduatoria collocamento mirato", "avviso avviamento disabili", "graduatoria legge 68 roma"], ["Collocamento mirato (legge 68/99)", "/blog/collocamento-mirato-legge-68-come-iscriversi-roma", "guida"]),

  // Successioni
  ...gruppo(["successione in ritardo", "successione scaduta", "successione dopo 12 mesi", "successione tardiva", "sanzione successione", "successione mai fatta"], ["Successione in ritardo: cosa rischi e come rimediare", "/blog/successione-in-ritardo-dopo-12-mesi-sanzioni", "guida"]),
  ...gruppo(["piu eredi", "eredi non d accordo", "erede non firma", "quote eredita", "casa con piu eredi", "comunione ereditaria"], ["Successione con più eredi: chi la presenta e chi paga", "/blog/successione-piu-eredi-chi-la-presenta-chi-paga", "guida"]),
  ...gruppo(["vendere casa ereditata", "vendita casa ereditata", "accettazione eredita", "accettazione tacita"], ["Vendere casa ereditata: cosa serve dopo la successione", "/blog/vendere-casa-ereditata-dopo-successione-cosa-serve", "guida"]),
  ...gruppo(["voltura catastale", "voltura casa", "costo voltura", "casa intestata al nonno"], ["Voltura catastale per successione: costo e come si fa", "/blog/voltura-catastale-successione-costo-come-si-fa", "guida"]),
  ...gruppo(["rinuncia eredita", "rinunciare all eredita", "eredita con debiti", "beneficio d inventario"], ["Rinuncia all'eredità: come si fa, costi e tempi", "/blog/rinuncia-eredita-come-si-fa-costi-tempi", "guida"]),
  ...gruppo(["volture decesso", "voltura decesso", "voltura per morte", "volture dopo morte", "voltura luce decesso", "voltura gas decesso", "voltura acqua decesso", "intestare bollette", "cambio intestazione bollette", "cambio intestatario", "tari defunto", "tari decesso", "auto defunto", "auto ereditata", "passaggio auto eredi", "cosa fare dopo un decesso", "pratiche dopo un decesso"], ["Volture dopo un decesso: la lista completa", "/volture-dopo-decesso", "servizio"]),
  ...gruppo(["serve la successione", "devo fare la successione", "verifica successione", "esonero successione"], ["Ti serve la successione? Verifica in un minuto", "/successioni#verifica", "calcolatore"]),
  ...gruppo(
    ["successione", "successioni", "eredita", "eredi", "erede", "dichiarazione di successione", "morto un familiare", "e morto", "morto", "morta", "deceduto", "decesso", "defunto", "voltura", "volture", "succesione"],
    ["Successione: ce ne occupiamo noi", "/successioni", "servizio", true],
    ["Volture dopo un decesso: la lista completa", "/volture-dopo-decesso", "servizio"],
    ["Calcolo imposte di successione", "/calcolo-imposte-successione", "calcolatore"],
  ),
  ...gruppo(["calcolo successione", "calcolo imposte successione", "imposte di successione", "tasse di successione", "imposta di successione", "calcolatore successione"], ["Calcolo imposte di successione", "/calcolo-imposte-successione", "calcolatore"]),
  ...gruppo(
    ["successione nipote", "successione nipoti", "zio nipote", "successione zio", "successione fratello", "successione fratelli", "successione cugino", "successione convivente", "franchigia successione", "aliquote successione", "tasse successione figli", "successione coniuge"],
    ["Tasse di successione per parenti: figli, fratelli, nipoti", "/blog/tasse-successione-parenti-coniuge-figli-fratelli-nipoti", "guida"],
    ["Calcolo imposte di successione", "/calcolo-imposte-successione", "calcolatore"],
  ),
  ...gruppo(
    ["successione notaio", "notaio successione", "successione caf o notaio", "serve il notaio", "costo notaio successione", "testamento olografo", "pubblicazione testamento"],
    ["Successione: serve il notaio o basta il CAF?", "/blog/successione-caf-o-notaio-quando-serve", "guida"],
    ["Successione: ce ne occupiamo noi", "/successioni", "servizio", true],
  ),

  // Auto e documenti
  ...gruppo(
    ["bollo auto", "bollo", "calcolo bollo", "calcolo bollo auto", "tassa automobilistica", "esenzione bollo", "bollo disabili", "bollo 80 kw", "bollo macchina"],
    ["Calcolo bollo auto Lazio ed esenzioni", "/calcolo-bollo-auto", "calcolatore"],
    ["Esenzione bollo auto per disabili nel Lazio", "/blog/esenzione-bollo-auto-disabili-lazio-requisiti-domanda", "guida"],
  ),
  ...gruppo(["carta identita over 70", "carta d identita 70 anni", "carta identita settantenni", "carta identita anziani", "carta identita illimitata", "carta identita validita illimitata", "cie illimitata", "cie over 70", "rinnovo carta identita dopo 70 anni"], ["Carta d'identità dopo i 70 anni: chi non rinnova più", "/blog/carta-identita-over-70-validita-illimitata-cie", "guida"]),
  ...gruppo(
    ["carta d identita", "carta di identita", "carta identita", "cie", "carta d identita elettronica", "documento di identita", "carta identita cartacea", "carta identita vecchia", "carta identita di carta", "carta identita scaduta", "rinnovo carta identita", "open day cie", "agenda cie", "prenotare cie", "costo cie", "documento provvisorio"],
    ["Carta d'identità cartacea: cosa cambia", "/blog/carta-identita-cartacea-31-gennaio-2027-cie-open-day-roma", "guida"],
  ),
  ...gruppo(
    ["voto fuori sede", "fuori sede", "votare fuori sede", "elettori fuori sede", "voto studenti fuori sede", "votare dove vivo", "voto caregiver", "elezioni 2027"],
    ["Voto fuori sede 2027: domanda entro il 31 dicembre", "/blog/voto-fuori-sede-2027-domanda-31-dicembre-studenti-lavoratori-caregiver", "guida"],
  ),
  ...gruppo(
    ["send", "raccomandata", "avviso send", "notifica digitale", "raccomandata online", "avviso di giacenza", "raccomandata send"],
    ["Raccomandata SEND: la ritiriamo noi", "/raccomandata-send", "servizio", true],
  ),
  ...gruppo(["pec", "posta certificata", "posta elettronica certificata", "cambio residenza", "utenze", "certificati"], ["Servizi vari: PEC, utenze, certificati", "/servizi/servizi-vari", "servizio", true]),

  // Ufficio
  ...gruppo(
    ["orari", "caf aperto", "aperto", "aperti", "orario", "dove siete", "indirizzo", "telefono", "numero di telefono", "sabato", "aperto sabato", "come arrivare", "dove si trova", "chiuso", "contatti", "numero"],
    ["Orari, indirizzo e telefono", "/info", "servizio"],
  ),
  ...gruppo(
    ["prezzi", "prezzo", "quanto costa", "costo", "costi", "tariffe", "tariffa", "quanto si paga", "gratis", "listino", "quanto costano"],
    ["Prezzi dei servizi", "/prezzi", "servizio"],
  ),
  ...gruppo(
    ["prenotare", "prenota", "prenotazione", "appuntamento", "fissare un appuntamento", "prendere appuntamento", "prenotarsi"],
    ["Prenota un appuntamento", "/prenota", "servizio"],
  ),
  ...gruppo(["documenti", "cosa portare", "che documenti servono", "documenti da portare"], ["Documenti da portare per ogni pratica", "/cosa-portare", "servizio"]),
  ...gruppo(["tessera", "tesseramento", "iscrizione", "associarsi"], ["Tessera: 30 euro l'anno per la famiglia", "/tesseramento", "servizio"]),

  // Malattie senza voce nella tabella (SENZA_VOCE di invalidita-guida-dati.ts, 30/11/2026): il calcolo spiega cosa fare.
  // ADHD (30/11/2026): prima la guida (indennità di frequenza, 104), poi il calcolo.
  ...gruppo(
    ["adhd", "adhd invalidita", "adhd 104", "adhd legge 104", "adhd indennita di frequenza", "adhd percentuale invalidita", "deficit di attenzione", "iperattivita"],
    ["ADHD e invalidità civile: indennità di frequenza e 104", "/blog/adhd-invalidita-civile-indennita-frequenza-104", "guida"],
    ["Calcolo della percentuale di invalidità civile", "/calcolo-percentuale-invalidita", "calcolatore"],
  ),
  ...gruppo(
    ["dsa", "dislessia", "fibromialgia", "long covid"],
    ["Calcolo della percentuale di invalidità civile", "/calcolo-percentuale-invalidita", "calcolatore"],
  ),

  ...gruppo(
    ["aumenti contratto", "rinnovo contratto", "arretrati contratto", "detassazione aumenti", "imposta sostitutiva 5", "tassa 5 per cento aumenti", "aumento busta paga 2026"],
    ["Aumenti del contratto 2026 tassati al 5%, arretrati compresi", "/blog/aumenti-contratto-2026-tassa-5-per-cento-arretrati", "guida"],
  ),

  // 7/12/2026: domande di Search Console (piano numeri del 7/12)
  ...gruppo(["assegno unico gennaio", "assegno unico gennaio 2027", "pagamento assegno unico gennaio", "isee scaduto assegno unico", "calendario assegno unico", "calendario assegno unico 2027", "date assegno unico 2027", "assegno unico febbraio 2027"], ["Assegno unico 2027: date di pagamento e quanto prendi", "/blog/assegno-unico-gennaio-2027-pagamento-importo-isee", "guida"]),
  ...gruppo(["pensione gennaio", "pensione gennaio 2027", "pagamento pensione gennaio", "cedolino gennaio", "cedolino pensione gennaio 2027"], ["Pensione gennaio 2027: data di pagamento, aumento e cedolino", "/blog/pensione-gennaio-2027-data-pagamento-cedolino", "guida"]),
  ...gruppo(["somma aggiuntiva", "somma aggiuntiva naspi", "somma non imponibile", "bonus naspi", "somma aggiuntiva cassa integrazione"], ["Somma aggiuntiva NASpI 2026: quando arriva e quanto è", "/blog/somma-non-imponibile-naspi-cassa-integrazione-2026", "guida"]),
  ...gruppo(["c2 storico", "c2 storico online", "portale lazio lavoro", "sil regione lazio", "certificato stato di disoccupazione"], ["C2 storico online nel Lazio: come richiederlo", "/blog/c2-storico-lazio-come-richiederlo-online", "guida"]),
  ...gruppo(["isee quando non conviene", "isee non conviene", "isee non obbligatorio", "conviene fare isee", "isee alto", "senza isee"], ["ISEE: quando non conviene farlo", "/blog/isee-quando-non-conviene-farlo", "guida"], ["ISEE gratis: lo facciamo noi", "/isee", "servizio", true]),
  ...gruppo(["isee 2027 documenti", "documenti isee 2027", "a che anno si riferisce isee", "quando fare isee 2027"], ["ISEE 2027: a che anno si riferisce, quando farlo e documenti", "/blog/isee-2027-documenti-quando-rinnovare-roma", "guida"]),
  ...gruppo(["scadenza tari", "tari 2027", "esenzione tari", "bonus tari", "rate tari roma"], ["TARI Roma: scadenze, esenzione e bonus sociale", "/blog/tari-roma-esenzione-bonus-sociale-riduzioni", "guida"]),
  ...gruppo(["festivita badanti", "festivita colf", "festivi badante", "ferie badante"], ["Badante convivente 2026: orari, riposi, festività", "/blog/badante-convivente-2026-orari-riposi-ferie-vitto-alloggio", "guida"]),

  ...gruppo(
    ["voucher sport", "voucher sport lazio", "voucher sportivo", "bonus sport figli", "graduatoria voucher sport", "sport e salute voucher"],
    ["Voucher Sport Lazio 2026: scorrimento della graduatoria", "/blog/voucher-sport-lazio-2026-scorrimento-graduatoria-come-controllare", "guida"],
  ),

  ...gruppo(
    ["treni gratis giovani", "natale in tour", "lazio in tour", "bella x noi", "bellaxnoi", "carta giovani lazio", "cotral gratis", "bus gratis giovani"],
    ["Treni e bus gratis per i giovani nel Lazio a Natale 2026", "/blog/treni-bus-gratis-giovani-lazio-natale-2026-carta-bella-x-noi", "guida"],
  ),

  // Zone servite (19/12/2026): chi cerca "caf" più il quartiere va alla pagina della zona.
  ...gruppo(
    ["caf vigne nuove", "patronato vigne nuove", "caf vignenuove", "caf a vigne nuove"],
    ["CAF e patronato Vigne Nuove: orari e come arrivare", "/zone/caf-patronato-vigne-nuove", "servizio", true],
  ),
  ...gruppo(
    ["caf tufello", "patronato tufello", "caf conca d'oro", "caf conca doro", "patronato conca d'oro", "caf val melaina"],
    ["CAF e patronato Tufello e Conca d'Oro: orari e come arrivare", "/zone/caf-patronato-tufello-conca-oro", "servizio", true],
  ),
  ...gruppo(
    ["caf bufalotta", "patronato bufalotta", "caf porta di roma", "patronato porta di roma"],
    ["CAF e patronato Bufalotta e Porta di Roma: orari e come arrivare", "/zone/caf-patronato-bufalotta-porta-di-roma", "servizio", true],
  ),
  ...gruppo(
    ["caf fidene", "patronato fidene", "caf serpentara", "patronato serpentara", "caf nuovo salario", "patronato nuovo salario", "caf colle salario"],
    ["CAF e patronato Fidene, Serpentara e Nuovo Salario: orari e come arrivare", "/zone/caf-patronato-fidene-serpentara-nuovo-salario", "servizio", true],
  ),
  ...gruppo(
    ["caf talenti", "patronato talenti", "caf montesacro", "patronato montesacro"],
    ["CAF e patronato Talenti e Montesacro: orari e come arrivare", "/zone/caf-patronato-talenti-montesacro", "servizio", true],
  ),
  ...gruppo(
    ["caf labaro", "patronato labaro", "successione labaro", "badante labaro", "colf labaro"],
    ["CAF e patronato Labaro: successioni e colf anche a distanza", "/zone/caf-patronato-labaro", "servizio", true],
  ),

  ...gruppo(
    ["assicurazione casalinghe", "inail casalinghe", "infortuni domestici", "assicurazione infortuni domestici", "polizza casalinghe", "24 euro inail", "assicurazione inail casa"],
    ["Assicurazione casalinghe INAIL 2027: 24 euro entro il 31 gennaio", "/blog/assicurazione-casalinghe-inail-2027-24-euro-31-gennaio", "guida"],
  ),
  ...gruppo(
    ["opposizione spese sanitarie", "spese sanitarie precompilata", "sistema ts opposizione", "togliere spese mediche 730", "privacy spese sanitarie", "opposizione 730"],
    ["Opposizione alle spese sanitarie nel 730/2027: date e come fare", "/blog/opposizione-spese-sanitarie-precompilata-730-2027-come-fare", "guida"],
  ),

  // Visure e documenti: guide del 22/12/2026
  ...gruppo(["visura catastale", "visure catastali", "visura catasto", "visura catastale gratis"], ["Visura catastale gratis online: come richiederla", "/blog/visura-catastale-gratis-online-come-richiederla", "guida"]),
  ...gruppo(["foglio particella subalterno", "dati catastali", "rendita catastale", "categoria catastale", "foglio e particella"], ["Foglio, particella, subalterno e rendita: dove trovarli", "/blog/foglio-particella-subalterno-dove-trovarli-rendita", "guida"]),
  ...gruppo(["immobili intestati defunto", "immobili defunto", "case del defunto", "immobili intestati"], ["Immobili di un defunto: come sapere quali aveva", "/blog/immobili-intestati-defunto-come-scoprirli-successione", "guida"]),
  ...gruppo(["ispezione ipotecaria", "ipoteca", "ipoteche", "casa pignorata", "pignoramento casa", "conservatoria", "ipoteca mutuo estinto"], ["Come sapere se una casa ha un'ipoteca o è pignorata", "/blog/ipoteca-casa-come-sapere-ispezione-ipotecaria", "guida"]),
  ...gruppo(["planimetria", "planimetria catastale", "piantina casa"], ["Planimetria catastale: come richiederla", "/blog/planimetria-catastale-come-richiederla-delega", "guida"]),
  ...gruppo(["fermo amministrativo", "fermo amministrativo auto", "ganasce fiscali", "auto con fermo"], ["Fermo amministrativo auto: verifica e come toglierlo", "/blog/fermo-amministrativo-auto-come-verificare-targa", "guida"]),
  ...gruppo(["protesti", "protestato", "sono protestato", "visura protesti", "cambiale protestata", "assegno protestato"], ["Sono protestato? Come saperlo", "/blog/sono-protestato-come-saperlo-visura-protesti", "guida"]),
  ...gruppo(["centrale rischi", "centrale dei rischi", "segnalazione banca d italia", "cattivo pagatore"], ["Centrale Rischi Banca d'Italia: come richiederla gratis", "/blog/centrale-rischi-banca-italia-come-richiederla-gratis", "guida"]),
  ...gruppo(["visura camerale", "camera di commercio", "registro imprese", "visura ditta"], ["Visura camerale: ordinaria, storica e quando è gratis", "/blog/visura-camerale-ordinaria-storica-differenza-gratis", "guida"]),
  ...gruppo(["case popolari", "casa popolare", "bando case popolari", "alloggi popolari", "erp roma", "bando erp", "graduatoria case popolari"], ["Case popolari Roma: nuovo bando a gennaio 2027", "/blog/case-popolari-roma-nuovo-bando-2027-cosa-cambia", "guida"]),

  ...gruppo(
    ["addizionale comunale", "addizionale comunale roma", "addizionale irpef roma", "addizionale comunale 2027", "addizionale irpef comunale"],
    ["Addizionale comunale IRPEF Roma 2027: aliquote ed esenzione", "/blog/addizionale-comunale-irpef-roma-2027-aliquote-esenzione", "guida"],
  ),

  // Calcolatori: tenere IN FONDO. A parità di punti vince la voce che viene prima, quindi
  // "calcolo naspi" porta a /calcolo-naspi e "calcolo" da solo (o "quanto mi spetta") a /calcolatori.
  ...gruppo(
    ["calcolatori", "calcolatore", "calcolatori gratuiti", "calcolo", "calcolare", "calcola", "simulatore", "simulazione", "quanto mi spetta", "quanto prendo", "quanto spetta", "stima", "calcolo online", "calcolatore online"],
    ["Calcolatori gratuiti: tutti gli strumenti", "/calcolatori", "calcolatore"],
  ),
];

/** Pagine mostrate quando la ricerca non trova nulla e nessuna parola somiglia a quelle sopra. */
export const SUGGERITE_DEFAULT: VoceRicerca[] = [
  { parole: [], titolo: "ISEE gratis: lo facciamo noi", url: "/isee", tipo: "servizio", prenota: true },
  { parole: [], titolo: "Prezzi dei servizi", url: "/prezzi", tipo: "servizio" },
  { parole: [], titolo: "Prenota un appuntamento", url: "/prenota", tipo: "servizio" },
  { parole: [], titolo: "Orari, indirizzo e telefono", url: "/info", tipo: "servizio" },
];
