/**
 * Voci delle Linee guida INPS per l'accertamento degli stati invalidanti usate da /calcolo-percentuale-invalidita per le malattie
 * che la tabella del DM Sanità 5/2/1992 non ha (pressione alta, artrosi, ernia e schiena, tiroide, apnee, insufficienza renale…) e
 * per l'udito (la tabella del DM è solo un'immagine nella stampa della Gazzetta).
 *
 * Regole (23/12/2026):
 * - la tabella di legge è il DM 1992: queste voci si usano SOLO dove il DM non ha una voce, e la pagina lo scrive ("indicazione INPS");
 * - ogni voce ha la pagina del PDF (`p`), il codice ICD-9 della riga e min/max copiati dalla riga. Controllo automatico contro
 *   vault/riferimenti/linee-guida-inps-invalidita/testo.txt: python3 sito/scripts/controllo-invalidita-inps.py;
 * - le classi con "le complicanze vanno valutate a parte" hanno fasce molto larghe: qui c'è solo la classe di base e la nota lo dice.
 * PDF: https://www.inps.it/content/dam/inps-site/pdf/istituto/struttura-organizzativa/1444KEY-linee_guida_accertamento_degli_stati_invalidanti.pdf
 *
 * Udito: tabella dei deficit uditivi a p. 94, criteri a p. 93. Torna con i punti fissi del DM 1992 (sordità totale di un orecchio 15%,
 * dei due orecchi 58,5%, fino a 59; oltre 275 dB sull'orecchio migliore 65%, voce 4004). La riduzione di 9 punti per la protesi
 * è già dentro la tabella (DM 1992, apparato uditivo, punto 2): non si toglie due volte. Il testo del DM scrive 245 dB dove la voce 4004 e le linee guida scrivono 275: qui vale 275.
 * Bipolare: la voce più vicina del DM sono i disturbi ciclotimici (2201-2203), che le linee guida tengono separati: qui resta a parte.
 */
import type { Condizione } from "~/data/invalidita-guida-dati";

export interface VoceInps {
  c: string;
  /** Riga della tabella INPS, in minuscolo. */
  t: string;
  /** Nome semplice (nel conto del risultato). */
  s: string;
  lo: number;
  hi: number;
  /** Pagina del PDF. */
  p: number;
  icd: string;
  /** Gruppo del DM (GRUPPI di src/lib/invalidita.ts) dello stesso apparato; -1 = pelle (nessun gruppo nel DM). */
  g: number;
}

const v = (c: string, icd: string, p: number, g: number, lo: number, hi: number, s: string, t: string): VoceInps => ({ c, icd, p, g, lo, hi, s, t });

// Gruppi del DM
const CUORE = 0, RESPIRO = 1, DIGERENTE = 2, RENI = 3, ORMONI = 4, GAMBE = 5, SCHIENA = 7, CERVELLO = 8, NERVI = 9, MENTE = 10, RIPRODUTTIVO = 18, IMMUNITARIO = 20;
export const PELLE = -1;

export const VOCI_INPS: VoceInps[] = [
  // Cuore e circolazione
  v("I-iper-1", "401", 28, CUORE, 0, 10, "Pressione alta controllata", "ipertensione arteriosa non complicata I stadio OMS"),
  v("I-iper-2", "401", 28, CUORE, 11, 20, "Pressione alta non controllata dai farmaci", "ipertensione arteriosa non complicata non controllata dalla terapia medica"),
  v("I-iper-3", "402", 28, CUORE, 21, 30, "Pressione alta con primi segni al cuore", "ipertensione arteriosa con iniziale impegno cardiaco"),
  v("I-iper-4", "402", 28, CUORE, 31, 50, "Cuore affaticato dalla pressione alta, grado medio", "cardiopatia ipertensiva con impegno cardiaco di grado medio"),
  v("I-iper-5", "402", 28, CUORE, 51, 70, "Cuore affaticato dalla pressione alta, grado medio-severo", "cardiopatia ipertensiva con impegno cardiaco di grado medio-severo"),
  v("I-iper-6", "402", 28, CUORE, 71, 80, "Cuore affaticato dalla pressione alta, grado severo", "cardiopatia ipertensiva con impegno cardiaco di grado severo"),
  v("I-iper-7", "402", 28, CUORE, 81, 100, "Cuore scompensato per la pressione alta", "cardiopatia ipertensiva scompensata"),
  v("I-arit-1", "427", 26, CUORE, 11, 33, "Aritmia lieve", "aritmie di grado lieve"),
  v("I-arit-2", "427", 26, CUORE, 34, 50, "Aritmia di grado lieve-medio", "aritmie di grado lieve-medio"),
  v("I-arit-3", "427", 26, CUORE, 51, 70, "Aritmia medio-grave", "aritmie medio-gravi"),
  v("I-arit-4", "427", 26, CUORE, 71, 80, "Aritmia grave", "aritmie gravi"),
  v("I-arit-5", "427", 26, CUORE, 81, 100, "Aritmia gravissima", "aritmie gravissime"),
  v("I-arto-1", "440.20", 28, CUORE, 5, 5, "Arterie delle gambe chiuse, senza dolore", "arteriopatia ostruttiva cronica periferica silente"),
  // Le distanze sono quelle della tabella (pp. 28-29); le classi descritte a pp. 24-25 usano 200 e 100 metri.
  v("I-arto-2", "440.21", 28, CUORE, 11, 20, "Arterie delle gambe chiuse, dolore dopo molta strada", "arteriopatia ostruttiva cronica periferica con claudicazione lieve (> 500 m)"),
  v("I-arto-3", "440.21", 29, CUORE, 21, 40, "Arterie delle gambe chiuse, dolore tra 200 e 500 metri", "arteriopatia ostruttiva cronica periferica con claudicazione moderata (200-500 m)"),
  v("I-arto-4", "440.21", 29, CUORE, 41, 60, "Arterie delle gambe chiuse, dolore prima di 200 metri", "arteriopatia ostruttiva cronica periferica con claudicazione severa (< 200 m)"),
  v("I-arto-5", "440.22", 29, CUORE, 61, 70, "Arterie delle gambe chiuse, dolore anche a riposo", "arteriopatia ostruttiva cronica periferica con ischemia cronica e dolore a riposo senza lesioni trofiche"),
  v("I-arto-6", "440.23", 29, CUORE, 71, 80, "Arterie delle gambe chiuse, dolore a riposo e ferite", "arteriopatia ostruttiva cronica periferica con ischemia cronica e dolore a riposo con lesioni trofiche"),
  v("I-arto-7", "440.24", 29, CUORE, 81, 100, "Arterie delle gambe chiuse, ferite estese o gangrena", "arteriopatia ostruttiva cronica periferica con ischemia cronica e dolore a riposo con lesioni trofiche estese o gangrena"),
  v("I-vari-1", "454", 29, CUORE, 10, 10, "Varici senza disturbi", "varici asintomatiche"),
  v("I-vari-2", "454.1", 29, CUORE, 11, 20, "Varici con problemi alla pelle, senza ulcere", "varici con complicazioni cutanee (senza ulcere)"),
  v("I-vari-3", "454.2", 29, CUORE, 21, 40, "Varici con ulcere", "varici con complicazioni cutanee (con ulcere)"),
  v("I-vari-4", "459.13", 30, CUORE, 41, 50, "Esiti di flebite con ulcere", "sindrome postflebitica superficiale o profonda con complicazioni cutanee (con ulcere)"),
  v("I-aneu-1", "441", 28, CUORE, 21, 30, "Aneurisma dell'aorta operato bene", "aneurisma dell'aorta toracica o addominale - stadio I"),
  v("I-aneu-2", "441", 28, CUORE, 31, 40, "Aneurisma dell'aorta piccolo", "aneurisma dell'aorta toracica o addominale - stadio II"),
  v("I-aneu-3", "441", 28, CUORE, 41, 50, "Aneurisma dell'aorta grande o con dolore", "aneurisma dell'aorta toracica o addominale - stadio III"),
  v("I-aneu-4", "441", 28, CUORE, 51, 70, "Aneurisma dell'aorta che comprime altri organi", "aneurisma dell'aorta toracica o addominale - stadio IV"),
  v("I-aneu-5", "441", 28, CUORE, 71, 80, "Aneurisma dell'aorta dal torace all'addome", "aneurisma dell'aorta toracica o addominale - stadio V"),
  // Respiro
  v("I-osas-1", "478.2", 33, RESPIRO, 31, 40, "Apnee notturne in cura con farmaci o apparecchio in bocca", "OSAS in trattamento farmacologico o con MAS"),
  v("I-osas-2", "478.2", 33, RESPIRO, 41, 50, "Apnee notturne gravi con la CPAP", "OSAS grave in trattamento alternativo con A/B/C-PAP"),
  // Digerente
  v("I-refl-1", "530.11", 36, DIGERENTE, 10, 10, "Reflusso con ernia iatale", "esofagite da reflusso gastro-esofageo in ernia jatale"),
  v("I-refl-2", "530.11", 36, DIGERENTE, 11, 20, "Esofago di Barrett", "esofago di Barrett in base all'estensione e all'istologia"),
  v("I-epat-1", "571.40", 37, DIGERENTE, 11, 20, "Epatite cronica B o C, fibrosi F0", "epatite cronica HBV-HCV correlata (Metavir F0)"),
  v("I-epat-2", "571.40", 37, DIGERENTE, 21, 30, "Epatite cronica B o C, fibrosi F1", "epatite cronica HBV-HCV correlata (Metavir F1)"),
  v("I-epat-3", "571.40", 37, DIGERENTE, 31, 40, "Epatite cronica B o C, fibrosi F2", "epatite cronica HBV-HCV correlata (Metavir F2)"),
  v("I-epat-4", "571.40", 37, DIGERENTE, 41, 50, "Epatite cronica B o C, fibrosi F3", "epatite cronica HBV-HCV correlata (Metavir F3)"),
  v("I-epat-5", "571.40", 37, DIGERENTE, 51, 60, "Epatite cronica B o C, fibrosi F4", "epatite cronica HBV-HCV correlata (Metavir F4)"),
  v("I-cirr-a", "571.9", 36, DIGERENTE, 51, 60, "Cirrosi, classe A di Child-Pugh", "cirrosi epatica classe A di Child-Pugh (punteggio 5-6)"),
  v("I-cirr-b", "571.9", 36, DIGERENTE, 61, 80, "Cirrosi, classe B di Child-Pugh", "cirrosi epatica classe B di Child-Pugh (punteggio 7-9)"),
  v("I-cirr-c", "571.9", 36, DIGERENTE, 81, 100, "Cirrosi, classe C di Child-Pugh", "cirrosi epatica classe C di Child-Pugh (punteggio > 9)"),
  v("I-tfeg-1", "996.82", 37, DIGERENTE, 60, 60, "Trapianto di fegato senza complicanze", "trapianto di fegato non complicato"),
  v("I-celi-1", "579.00", 37, DIGERENTE, 10, 10, "Celiachia che va bene con la dieta", "celiachia in dieta glutino-priva"),
  v("I-celi-2", "579.00", 37, DIGERENTE, 41, 50, "Celiachia che non risponde alla dieta", "celiachia refrattaria alla dieta glutino-priva, III classe, BMI 17,5-16"),
  v("I-inco-f", "787.60", 38, DIGERENTE, 50, 50, "Incontinenza fecale", "incontinenza sfintere anale"),
  v("I-erni-1", "553.00", 38, DIGERENTE, 10, 10, "Ernia inguinale o ombelicale", "ernia inguinale, crurale, epigastrica, ombelicale, ipogastrica non complicata"),
  v("I-erni-2", "553.20", 38, DIGERENTE, 10, 10, "Laparocele piccolo", "laparocele < 10 x 10 cm"),
  v("I-erni-3", "553.20", 38, DIGERENTE, 11, 20, "Laparocele grande", "laparocele > 10 x 10 cm"),
  // Reni e vescica
  v("I-irc-1", "585", 41, RENI, 11, 30, "Insufficienza renale, stadio 1", "insufficienza renale cronica con VFG > 90 ml/min (stadio I)"),
  v("I-irc-2", "585", 41, RENI, 31, 40, "Insufficienza renale, stadio 2", "insufficienza renale cronica con VFG fra 60 e 89 ml/min (stadio II)"),
  v("I-irc-3", "585", 41, RENI, 41, 60, "Insufficienza renale, stadio 3", "insufficienza renale cronica con VFG fra 30 e 59 ml/min (stadio III)"),
  v("I-irc-4", "585", 41, RENI, 61, 70, "Insufficienza renale, stadio 4", "insufficienza renale cronica con VFG fra 15 e 29 ml/min (stadio IV)"),
  v("I-irc-5", "585", 41, RENI, 71, 80, "Insufficienza renale, stadio 5 senza dialisi", "insufficienza renale cronica con VFG < 15 ml/min (stadio V)"),
  v("I-inco-1", "625.6", 41, RENI, 10, 10, "Incontinenza urinaria iniziale", "incontinenza urinaria iniziale (da sforzo, da urgenza)"),
  v("I-inco-2", "788.30", 41, RENI, 41, 50, "Incontinenza urinaria totale", "incontinenza urinaria totale"),
  // Ormoni
  v("I-ipot-1", "244", 50, ORMONI, 10, 10, "Ipotiroidismo compensato con la cura", "ipotiroidismo in buon compenso con terapia sostitutiva"),
  v("I-ipot-2", "244", 50, ORMONI, 11, 15, "Ipotiroidismo non del tutto compensato", "ipotiroidismo in compenso non ottimale con terapia sostitutiva per patologie concomitanti"),
  v("I-iprt-1", "242", 50, ORMONI, 10, 10, "Ipertiroidismo compensato con i farmaci", "ipertiroidismo in compenso con terapia farmacologica"),
  v("I-iprt-2", "242", 50, ORMONI, 30, 30, "Ipertiroidismo attivo non controllato", "ipertiroidismo in fase attiva non controllabile farmacologicamente in attesa di trattamento radicale"),
  v("I-gozz", "241", 50, ORMONI, 5, 5, "Noduli alla tiroide o gozzo", "gozzo nodulare non tossico"),
  v("I-obes-1", "278.00", 52, ORMONI, 20, 20, "Obesità (BMI 35-39)", "obesità con BMI 35-39"),
  v("I-obes-2", "278.01", 52, ORMONI, 31, 40, "Obesità grave (BMI 40 o più)", "obesità grave con BMI ≥ 40"),
  // Schiena
  v("I-lomb-1", "724.8", 57, SCHIENA, 11, 20, "Schiena bassa molto limitata nei movimenti", "limitazione di 2/3 dei movimenti del rachide lombare in presenza o meno di interessamento radicolare documentato"),
  v("I-lomb-2", "724.8", 57, SCHIENA, 15, 25, "Schiena bassa operata con placche e viti", "anchilosi lombare o artrodesi lombare in funzione del numero di metameri interessati"),
  v("I-lomb-3", "724.8", 57, SCHIENA, 26, 35, "Schiena bassa operata con placche e viti, con danno al nervo", "anchilosi lombare o artrodesi lombare con interessamento radicolare accertato"),
  v("I-cerv-1", "723", 57, SCHIENA, 11, 20, "Collo molto limitato nei movimenti", "limitazione di 2/3 dei movimenti del rachide cervicale in presenza o meno di interessamento radicolare documentato"),
  v("I-cerv-2", "723", 57, SCHIENA, 21, 30, "Collo operato con placche e viti, o bloccato", "anchilosi cervicale o artrodesi cervicale in posizione favorevole"),
  v("I-cerv-3", "723", 57, SCHIENA, 31, 40, "Collo operato o bloccato, con danno al nervo", "anchilosi cervicale o artrodesi cervicale in posizione favorevole con interessamento radicolare documentato"),
  // Articolazioni
  v("I-artr-1", "715", 139, GAMBE, 5, 20, "Artrosi, limitazione lieve", "artrosi (score funzionale 1-3)"),
  v("I-artr-2", "715", 139, GAMBE, 21, 50, "Artrosi, limitazione media", "artrosi (score funzionale 4-7)"),
  v("I-artr-3", "715", 139, GAMBE, 51, 80, "Artrosi, limitazione forte", "artrosi (score funzionale 8-10)"),
  v("I-artr-4", "715", 139, GAMBE, 81, 100, "Artrosi, limitazione molto forte", "artrosi (score funzionale 11-13)"),
  v("I-lega-1", "717.8", 59, GAMBE, 5, 10, "Ginocchio instabile per un legamento rotto", "lassità di ginocchio da rottura parziale o totale di un crociato o di un collaterale, non ricostruito"),
  v("I-lega-2", "717.8", 59, GAMBE, 20, 20, "Ginocchio instabile che ha bisogno del tutore", "instabilità di ginocchio con necessità di tutore per rottura completa di più legamenti"),
  // Cervello e muscoli
  v("I-mci", "310.1", 70, MENTE, 30, 40, "Decadimento cognitivo lieve", "deterioramento cognitivo lieve"),
  v("I-sm-1", "340", 70, CERVELLO, 34, 40, "Sclerosi multipla, EDSS 1-2", "sclerosi multipla EDSS 1-2"),
  v("I-sm-2", "340", 70, CERVELLO, 41, 60, "Sclerosi multipla, EDSS 2,5-3,5", "sclerosi multipla EDSS 2,5-3,5"),
  v("I-sm-3", "340", 70, CERVELLO, 61, 80, "Sclerosi multipla, EDSS 4-5", "sclerosi multipla EDSS 4-5"),
  v("I-sm-4", "340", 70, CERVELLO, 81, 90, "Sclerosi multipla, EDSS 5,5", "sclerosi multipla EDSS 5,5"),
  v("I-sm-5", "340", 70, CERVELLO, 100, 100, "Sclerosi multipla, EDSS 6 o più", "sclerosi multipla EDSS pari o superiore a 6"),
  v("I-miop-1", "359.9", 73, NERVI, 30, 50, "Malattia dei muscoli con segni minimi", "miopatie con segni muscolari minimi grado 2 MDRS"),
  v("I-miop-2", "359.9", 73, NERVI, 51, 70, "Malattia dei muscoli, mani e piedi deboli", "miopatie con ipostenia distale grado 3 MDRS"),
  v("I-miop-3", "359.9", 73, NERVI, 71, 90, "Malattia dei muscoli, spalle e cosce deboli", "miopatie con ipostenia prossimale grado 4 MDRS"),
  v("I-miop-4", "359.9", 73, NERVI, 91, 100, "Malattia dei muscoli, debolezza grave", "miopatie con grave astenia prossimale grado 5 MDRS"),
  v("I-duch", "359.1", 73, NERVI, 100, 100, "Distrofia di Duchenne", "distrofia di Duchenne"),
  // Mente
  v("I-bip1-1", "296.7", 91, MENTE, 51, 60, "Disturbo bipolare I, lieve", "disturbo bipolare I, deficit lieve"),
  v("I-bip1-2", "296.7", 91, MENTE, 61, 80, "Disturbo bipolare I, moderato", "disturbo bipolare I, deficit moderato"),
  v("I-bip1-3", "296.7", 91, MENTE, 100, 100, "Disturbo bipolare I, grave", "disturbo bipolare I, deficit grave"),
  v("I-bip2-1", "296.8", 91, MENTE, 45, 45, "Disturbo bipolare II, lieve", "disturbo bipolare II e disturbo bipolare SAI, deficit lieve"),
  v("I-bip2-2", "296.8", 91, MENTE, 60, 60, "Disturbo bipolare II, moderato", "disturbo bipolare II e disturbo bipolare SAI, deficit moderato"),
  v("I-bip2-3", "296.8", 91, MENTE, 75, 75, "Disturbo bipolare II, grave", "disturbo bipolare II e disturbo bipolare SAI, deficit grave"),
  v("I-dist", "300.4", 91, MENTE, 31, 40, "Disturbo distimico", "disturbo distimico"),
  v("I-pers-1", "301.1", 92, MENTE, 25, 35, "Disturbo di personalità borderline, paranoide o schizotipico", "disturbo di personalità borderline"),
  v("I-pers-2", "301", 92, MENTE, 10, 10, "Altro disturbo di personalità", "altri disturbi di personalità"),
  v("I-anor-1", "307.1", 92, MENTE, 35, 35, "Anoressia nervosa, deficit lieve", "anoressia nervosa, deficit lieve"),
  v("I-anor-2", "307.1", 92, MENTE, 45, 45, "Anoressia nervosa, deficit moderato", "anoressia nervosa, deficit moderato"),
  v("I-anor-3", "307.1", 92, MENTE, 75, 100, "Anoressia nervosa, deficit grave", "anoressia nervosa, deficit grave"),
  v("I-buli", "307.51", 92, MENTE, 20, 20, "Bulimia nervosa", "bulimia nervosa non complicata"),
  // Apparato riproduttivo
  v("I-endo-1", "617.0", 109, RIPRODUTTIVO, 10, 10, "Endometriosi, stadio I o II", "endometriosi stadio I e stadio II"),
  v("I-endo-2", "617.0", 109, RIPRODUTTIVO, 11, 20, "Endometriosi, stadio III o IV", "endometriosi stadio III e stadio IV"),
  v("I-endo-3", "617.0", 109, RIPRODUTTIVO, 21, 30, "Endometriosi, stadio III o IV con complicanze", "endometriosi stadio III e stadio IV con complicanze"),
  // Difese immunitarie
  v("I-sjog", "710.2", 139, IMMUNITARIO, 5, 5, "Sindrome di Sjögren", "malattia di Sjogren"),
  v("I-conn", "710.9", 138, IMMUNITARIO, 20, 20, "Connettivite senza danni agli organi", "altre connettiviti in assenza di segni di compromissione d'organo"),
  v("I-vasc", "446", 139, IMMUNITARIO, 20, 20, "Vasculite senza danni agli organi", "vasculiti in assenza di segni di compromissione d'organo"),
  // Pelle
  v("I-psor-1", "696.1", 147, PELLE, 0, 20, "Psoriasi su meno del 20% della pelle", "psoriasi con interessamento < 20% superficie cutanea"),
  v("I-psor-2", "696.1", 147, PELLE, 21, 30, "Psoriasi di mani e piedi", "psoriasi palmo-plantare"),
  v("I-psor-3", "696.1", 147, PELLE, 31, 40, "Psoriasi delle pieghe e dei genitali", "psoriasi delle regioni perianale, genitale e delle pieghe cutanee (oltre 3 localizzazioni)"),
  v("I-psor-4", "696.1", 147, PELLE, 41, 50, "Psoriasi su più del 20% della pelle", "psoriasi con interessamento > 20% superficie cutanea"),
  v("I-psor-5", "696.1", 147, PELLE, 81, 100, "Psoriasi pustolosa generalizzata o eritrodermica", "psoriasi pustolosa recidivante generalizzata o psoriasi eritrodermica esfoliativa"),
  v("I-psar-1", "696.0", 147, PELLE, 51, 70, "Artrite psoriasica, movimenti poco limitati", "psoriasi con artrite: deficit motorio di grado lieve"),
  v("I-psar-2", "696.0", 147, PELLE, 71, 100, "Artrite psoriasica, movimenti molto limitati", "psoriasi con artrite: deficit motorio di grado grave"),
  v("I-derm-1", "691", 147, PELLE, 0, 10, "Dermatite atopica cronica", "dermatite atopica cronica / lichen simplex cronico"),
  v("I-derm-3", "692", 147, PELLE, 0, 10, "Dermatite da contatto cronica o eczema", "dermatite cronicizzata da contatto ed altri eczemi"),
  v("I-derm-2", "692", 147, PELLE, 10, 20, "Dermatite da contatto con ricadute gravi e frequenti", "dermatiti da contatto con gravi e frequenti riacutizzazioni"),
];

const LGP = (p: string) => `INPS, Linee guida per l'accertamento degli stati invalidanti, ${p}`;
const o = (codice: string, testo: string, nota?: string) => ({ codice, testo, ...(nota ? { nota } : {}) });
const COMPLICANZE = "Se la malattia ha danneggiato altri organi, la commissione valuta anche quelli: aggiungili come malattie a parte.";
const SENZA_LIMITI = (cosa: string) => `Le linee guida INPS danno una percentuale solo quando ${cosa}. Sotto questo livello il calcolo non può stimarla.`;

/** Condizioni con le voci INPS: stessa forma di CONDIZIONI (src/data/invalidita-guida-dati.ts), unite lì. */
export const CONDIZIONI_INPS: Condizione[] = [
  {
    id: "pressione", area: "cuore", nome: "Pressione alta (ipertensione)",
    parole: ["pressione alta", "ipertensione", "ipertensione arteriosa", "iperteso", "ipertesa", "cardiopatia ipertensiva"],
    domanda: "Come va la pressione e cosa dice l'ecocardiogramma?",
    opzioni: [
      o("I-iper-1", "Con le pastiglie va bene e il cuore è a posto"),
      o("I-iper-2", "Resta alta anche con le pastiglie, ma il cuore è a posto"),
      o("I-iper-3", "Il cuore comincia a risentirne: ipertrofia lieve (impegno cardiaco iniziale)"),
      o("I-iper-4", "Cardiopatia ipertensiva di grado medio"),
      o("I-iper-5", "Cardiopatia ipertensiva di grado medio-severo (frazione di eiezione sotto il 45%)"),
      o("I-iper-6", "Cardiopatia ipertensiva severa (per esempio frazione di eiezione tra 30 e 40%)"),
      o("I-iper-7", "Cardiopatia ipertensiva scompensata (frazione di eiezione sotto il 30%)"),
    ],
    spieg: { semplice: "La pressione alta da sola pesa poco. Conta molto di più se ha affaticato il cuore.", commissione: "Le linee guida INPS guardano l'elettrocardiogramma e l'ecocardiogramma: ispessimento del cuore e frazione di eiezione. Coronarie e altri organi danneggiati si valutano insieme.", portare: ["Ecocardiogramma recente, con la frazione di eiezione", "Elettrocardiogramma ed elenco dei farmaci per la pressione"], fonti: [LGP("p. 22 (stadiazione) e p. 28 (tabella)")] },
  },
  {
    id: "aritmia", area: "cuore", nome: "Aritmia e fibrillazione atriale",
    parole: ["aritmia", "aritmie", "fibrillazione atriale", "fibrillazione", "flutter atriale", "extrasistoli", "tachicardia", "defibrillatore", "icd"],
    domanda: "Quale descrizione somiglia di più alla tua situazione?",
    opzioni: [
      o("I-arit-1", "L'aritmia si vede all'elettrocardiogramma, ma è occasionale e il cuore è sano (o l'ablazione è riuscita)"),
      o("I-arit-2", "Ho il defibrillatore (ICD) messo per prevenzione: non è mai scattato e non ho disturbi"),
      o("I-arit-3", "L'aritmia mi ha fatto svenire e prendo farmaci, oppure è tornata dopo l'ablazione"),
      o("I-arit-4", "Continua nonostante farmaci o pacemaker, e mi sento spesso svenire"),
      o("I-arit-5", "È quasi continua, le cure non funzionano e il cuore pompa molto poco"),
    ],
    avviso: "Se hai il pacemaker, scegli «Pacemaker o aritmia grave»: non aggiungere tutte e due.",
    spieg: { semplice: "Il cuore batte in modo irregolare. Conta quanto spesso succede, se provoca svenimenti e se le cure funzionano.", commissione: "Le linee guida INPS guardano l'elettrocardiogramma, l'Holter, l'ecocardiogramma e i risultati di farmaci, ablazione, pacemaker o defibrillatore.", portare: ["Elettrocardiogramma e Holter", "Ecocardiogramma recente", "Referti di ablazione, pacemaker o defibrillatore"], fonti: [LGP("p. 17 (stadiazione) e p. 26 (tabella)")] },
  },
  {
    id: "arteriopatia", area: "cuore", nome: "Arterie delle gambe chiuse (arteriopatia)",
    parole: ["arteriopatia", "arteriopatia periferica", "claudicatio", "claudicazione", "aocp", "arterie delle gambe"],
    domanda: "Dopo quanta strada ti devi fermare per il dolore alle gambe?",
    opzioni: [
      o("I-arto-1", "Non ho dolore: si vede solo agli esami"),
      o("I-arto-2", "Dopo più di 500 metri"),
      o("I-arto-3", "Tra 200 e 500 metri"),
      o("I-arto-4", "Prima di 200 metri"),
      o("I-arto-5", "Mi fanno male anche da fermo, senza ferite"),
      o("I-arto-6", "Mi fanno male da fermo e ho ferite che non guariscono"),
      o("I-arto-7", "Ferite estese o gangrena"),
    ],
    spieg: { semplice: "Alle gambe arriva poco sangue: camminando viene dolore e bisogna fermarsi.", commissione: "Le linee guida INPS guardano la distanza che riesci a camminare prima del dolore, l'eco-color-Doppler e l'indice caviglia-braccio.", portare: ["Eco-color-Doppler delle arterie delle gambe", "Visita del chirurgo vascolare, con la distanza di cammino"], fonti: [LGP("pp. 24-25 (classi) e pp. 28-29 (tabella)")] },
  },
  {
    id: "varici", area: "cuore", nome: "Varici e insufficienza venosa",
    parole: ["varici", "vene varicose", "insufficienza venosa", "flebite", "ulcere alle gambe", "sindrome postflebitica", "trombosi venosa"],
    domanda: "Come stanno le gambe?",
    opzioni: [
      o("I-vari-1", "Ho le varici, ma senza disturbi"),
      o("I-vari-2", "La pelle è cambiata (scura, indurita, eczema), senza ulcere"),
      o("I-vari-3", "Ho ulcere"),
      o("I-vari-4", "Ho avuto una flebite o una trombosi e mi sono rimaste le ulcere"),
    ],
    spieg: { semplice: "Le vene delle gambe non riportano bene il sangue. Contano soprattutto le ulcere.", commissione: "Le linee guida INPS guardano le complicazioni della pelle, la presenza di ulcere e quali vene sono coinvolte.", portare: ["Eco-color-Doppler delle vene delle gambe", "Visita del chirurgo vascolare"], fonti: [LGP("p. 25 (classi) e pp. 29-30 (tabella)")] },
  },
  {
    id: "aneurisma", area: "cuore", nome: "Aneurisma dell'aorta",
    parole: ["aneurisma", "aneurisma aorta", "aneurisma dell'aorta", "aneurisma addominale"],
    domanda: "Com'è l'aneurisma?",
    opzioni: [
      o("I-aneu-1", "Operato con una protesi, e ora sto bene"),
      o("I-aneu-2", "Piccolo, circa 4 cm"),
      o("I-aneu-3", "Più di 6 cm, oppure con dolore non occasionale"),
      o("I-aneu-4", "Comprime altri organi, oppure dà disturbi al cuore o ad altre arterie"),
      o("I-aneu-5", "Va dal torace all'addome"),
    ],
    spieg: { semplice: "L'aorta, la grande arteria che parte dal cuore, è dilatata.", commissione: "Le linee guida INPS guardano grandezza, sede, dolore e risultato dell'intervento.", portare: ["Angio-TC o ecografia dell'aorta", "Lettera di dimissione dell'intervento, se sei stato operato"], fonti: [LGP("p. 23 (stadiazione) e p. 28 (tabella)")] },
  },
  {
    id: "apnee", area: "respiro", nome: "Apnee notturne (OSAS)",
    parole: ["apnee notturne", "apnee", "osas", "cpap", "apnea del sonno"],
    domanda: "Come le curi?",
    opzioni: [
      o("I-osas-1", "Con farmaci o con un apparecchio in bocca"),
      o("I-osas-2", "Sono gravi e uso la CPAP di notte"),
    ],
    spieg: { semplice: "Durante il sonno il respiro si ferma più volte: di giorno viene sonno e stanchezza.", commissione: "Le linee guida INPS guardano la gravità e il tipo di cura (apparecchio in bocca o CPAP).", portare: ["Polisonnografia", "Prescrizione della CPAP o dell'apparecchio"], fonti: [LGP("p. 33 (tabella)")] },
  },
  {
    id: "reflusso", area: "digerente", nome: "Reflusso, ernia iatale, esofago di Barrett",
    parole: ["reflusso", "reflusso gastroesofageo", "ernia iatale", "barrett", "esofagite"],
    domanda: "Cosa dice la gastroscopia?",
    opzioni: [o("I-refl-1", "Reflusso con ernia iatale"), o("I-refl-2", "Esofago di Barrett")],
    spieg: { semplice: "L'acido dello stomaco risale nell'esofago.", commissione: "Le linee guida INPS guardano la gastroscopia e, per l'esofago di Barrett, estensione e biopsia.", portare: ["Gastroscopia con biopsia"], fonti: [LGP("p. 36 (tabella)")] },
  },
  {
    id: "epatite-virale", area: "digerente", nome: "Epatite cronica B o C",
    parole: ["epatite b", "epatite c", "hcv", "hbv", "epatite cronica b", "epatite cronica c"],
    domanda: "Che grado di fibrosi c'è scritto nel fibroscan o nella biopsia?",
    opzioni: [
      o("I-epat-1", "F0: nessuna fibrosi"), o("I-epat-2", "F1: fibrosi lieve"), o("I-epat-3", "F2: fibrosi moderata"),
      o("I-epat-4", "F3: fibrosi grave"), o("I-epat-5", "F4: cirrosi"),
    ],
    avviso: "Se nei referti c'è scritto «epatite cronica attiva», scegli quella voce: è nella tabella di legge.",
    spieg: { semplice: "Il virus dell'epatite rovina piano piano il fegato. La fibrosi dice quanto.", commissione: "Le linee guida INPS guardano la fibrosi, misurata con il fibroscan (elastometria) o con la biopsia.", portare: ["Fibroscan (elastometria) o biopsia del fegato", "Ecografia del fegato ed esami del sangue"], fonti: [LGP("p. 34 (criteri) e p. 37 (tabella)")] },
  },
  {
    id: "trapianto-fegato", area: "digerente", nome: "Trapianto di fegato",
    parole: ["trapianto di fegato", "trapianto fegato", "trapiantato di fegato"],
    domanda: "Com'è andata dopo il trapianto?",
    opzioni: [
      o("I-tfeg-1", "Bene, senza complicanze"),
      { testo: "Ho avuto complicanze che sono rimaste", nota: "Con complicanze le linee guida INPS vanno dal 61% al 100%, secondo quali sono: portaci i referti e li guardiamo insieme." },
    ],
    spieg: { semplice: "Dopo il trapianto servono farmaci contro il rigetto per tutta la vita.", commissione: "Le linee guida INPS danno una percentuale fissa se non ci sono complicanze; le complicanze si valutano in più.", portare: ["Lettera di dimissione del trapianto", "Ultimi controlli del centro trapianti"], fonti: [LGP("p. 37 (tabella)")] },
  },
  {
    id: "celiachia", area: "digerente", nome: "Celiachia", parole: ["celiachia", "celiaco", "celiaca", "intolleranza al glutine"],
    domanda: "Come va con la dieta senza glutine?",
    opzioni: [o("I-celi-1", "Bene"), o("I-celi-2", "Non basta: resto malnutrito e molto sotto peso")],
    spieg: { semplice: "Il glutine danneggia l'intestino. Con la dieta di solito passa.", commissione: "Le linee guida INPS guardano se la dieta funziona e lo stato di nutrizione.", portare: ["Diagnosi di celiachia", "Ultima visita del gastroenterologo, con peso e altezza"], fonti: [LGP("p. 34 (criteri) e p. 37 (tabella)")] },
  },
  {
    id: "ernia-addome", area: "digerente", nome: "Ernia inguinale, ombelicale o laparocele", parole: ["ernia inguinale", "ernia ombelicale", "ernia addominale", "laparocele", "ernia crurale"],
    domanda: "Che ernia è?",
    opzioni: [o("I-erni-1", "Inguinale, crurale, ombelicale o epigastrica, senza complicanze"), o("I-erni-2", "Laparocele (ernia sulla cicatrice) più piccolo di 10 x 10 cm"), o("I-erni-3", "Laparocele più grande di 10 x 10 cm")],
    spieg: { semplice: "Una parte dell'intestino spinge attraverso la parete della pancia.", commissione: "Le linee guida INPS guardano il tipo e la grandezza.", portare: ["Visita del chirurgo o ecografia della parete addominale"], fonti: [LGP("p. 38 (tabella)")] },
  },
  {
    id: "insufficienza-renale", area: "reni", nome: "Insufficienza renale cronica (senza dialisi)",
    parole: ["insufficienza renale", "insufficienza renale cronica", "irc", "creatinina alta", "nefropatia", "reni che funzionano poco"],
    domanda: "Che stadio o che filtrato (VFG, GFR) c'è scritto negli esami?",
    opzioni: [
      o("I-irc-1", "Stadio 1: filtrato oltre 90, ma con un danno ai reni accertato dal nefrologo"), o("I-irc-2", "Stadio 2: diagnosi di insufficienza renale, filtrato tra 60 e 89"), o("I-irc-3", "Stadio 3: tra 30 e 59"),
      o("I-irc-4", "Stadio 4: tra 15 e 29"), o("I-irc-5", "Stadio 5: sotto 15, senza dialisi"),
    ],
    avviso: "Se fai la dialisi scegli invece la voce «Dialisi permanente».",
    spieg: { semplice: "I reni puliscono sempre meno il sangue. Il filtrato (VFG o GFR) dice quanto funzionano.", commissione: "Le linee guida INPS guardano il filtrato, calcolato dalla creatinina, e se la malattia sta peggiorando.", portare: ["Creatinina e filtrato (VFG/GFR) recenti", "Ultima visita del nefrologo"], fonti: [LGP("pp. 39-40 (stadi) e p. 41 (tabella)")] },
  },
  {
    id: "incontinenza", area: "reni", nome: "Incontinenza urinaria", parole: ["incontinenza", "incontinenza urinaria", "pannoloni", "perdite di urina"],
    domanda: "Quanto è forte?",
    opzioni: [o("I-inco-1", "Perdite quando faccio uno sforzo o quando ho urgenza"), o("I-inco-2", "Totale: non la controllo più")],
    spieg: { semplice: "Non si riesce a trattenere l'urina.", commissione: "Le linee guida INPS distinguono tra incontinenza iniziale e totale.", portare: ["Visita dell'urologo o del ginecologo", "Esame urodinamico, se l'hai fatto"], fonti: [LGP("p. 41 (tabella)")] },
  },
  {
    id: "incontinenza-fecale", area: "digerente", nome: "Incontinenza fecale", parole: ["incontinenza fecale", "incontinenza anale", "perdite di feci"],
    domanda: "Cosa dice la visita del proctologo?",
    opzioni: [o("I-inco-f", "Incontinenza dello sfintere anale accertata")],
    spieg: { semplice: "Non si riescono a trattenere le feci.", commissione: "Le linee guida INPS danno una percentuale fissa.", portare: ["Visita del proctologo", "Manometria o ecografia dello sfintere, se le hai fatte"], fonti: [LGP("p. 38 (tabella)")] },
  },
  {
    id: "tiroide", area: "ormoni", nome: "Tiroide (ipotiroidismo, ipertiroidismo, noduli)",
    parole: ["tiroide", "ipotiroidismo", "ipertiroidismo", "hashimoto", "tiroidite", "basedow", "eutirox", "noduli alla tiroide", "gozzo"],
    domanda: "Qual è la tua situazione?",
    opzioni: [
      o("I-ipot-1", "Ipotiroidismo (anche Hashimoto): con la pastiglia i valori sono a posto"),
      o("I-ipot-2", "Ipotiroidismo: anche con la pastiglia i valori non sono del tutto a posto, per altre malattie"),
      o("I-iprt-1", "Ipertiroidismo (anche Basedow): con i farmaci va bene"),
      o("I-iprt-2", "Ipertiroidismo attivo: i farmaci non bastano e aspetto intervento o iodio"),
      o("I-gozz", "Solo noduli o gozzo, la tiroide funziona"),
    ],
    spieg: { semplice: "La tiroide lavora troppo o troppo poco. Quasi sempre si corregge con i farmaci, per questo pesa poco.", commissione: "Le linee guida INPS guardano il TSH, l'ecografia e se la cura funziona.", portare: ["Esami TSH, FT3 e FT4 recenti", "Ecografia della tiroide"], fonti: [LGP("p. 46 (criteri) e p. 50 (tabella)")] },
  },
  {
    id: "obesita", area: "ormoni", nome: "Obesità", parole: ["obesita", "obesità", "obeso", "obesa", "sovrappeso grave", "bmi"],
    domanda: "Qual è il tuo indice di massa corporea (BMI)? È il peso in chili diviso due volte per l'altezza in metri.",
    opzioni: [
      { testo: "Sotto 35", nota: SENZA_LIMITI("il BMI è almeno 35") },
      o("I-obes-1", "Tra 35 e 39"),
      { codice: "7105", testo: "Tra 35 e 40, e ho l'artrosi per il peso", nota: "Questa voce comprende già l'artrosi: non aggiungerla a parte." },
      o("I-obes-2", "40 o più"),
    ],
    spieg: { semplice: "Il peso è molto più alto del giusto e affatica cuore, respiro e articolazioni.", commissione: "Conta l'indice di massa corporea. Artrosi, apnee e altre complicanze si valutano a parte e insieme.", portare: ["Visita con peso, altezza e BMI"], fonti: [LGP("p. 47 (criteri) e p. 52 (tabella)"), "DM Sanità 5/2/1992, voce 7105"] },
  },
  {
    id: "ernia-disco", area: "schiena", nome: "Ernia del disco, mal di schiena, artrosi della schiena (parte bassa)",
    parole: ["ernia del disco", "ernie del disco", "ernia al disco", "ernie", "ernia lombare", "mal di schiena", "lombalgia", "sciatica", "discopatia", "discopatie", "protrusioni", "protrusione", "stenosi lombare", "artrosi della schiena", "lombosciatalgia", "sciatalgia"],
    domanda: "Quanto riesci a muovere la parte bassa della schiena?",
    opzioni: [
      { testo: "Fa male, ma mi piego e mi giro abbastanza", nota: "Per la sola limitazione dei movimenti le linee guida INPS danno una percentuale quando se ne sono persi circa due terzi. Se hai una diagnosi di artrosi, aggiungi «Artrosi»." },
      o("I-lomb-1", "Molto poco: ho perso circa due terzi dei movimenti"),
      o("I-lomb-2", "Mi hanno messo placche e viti (artrodesi)"),
      o("I-lomb-3", "Placche e viti, e in più un danno al nervo visto con l'elettromiografia"),
    ],
    avviso: "Schiena bassa bloccata del tutto? Scegli «Schiena o collo bloccati». Hai una diagnosi di artrosi? Aggiungi anche «Artrosi».",
    spieg: { semplice: "Il dolore da solo non basta: conta quanto la schiena si muove e se c'è un danno ai nervi.", commissione: "Le linee guida INPS guardano quanto movimento hai perso alla visita, gli interventi e l'eventuale danno alle radici dei nervi. Quello che si vede nella risonanza, da solo, spesso non basta.", portare: ["Risonanza o TC della schiena", "Elettromiografia, se l'hai fatta", "Visita dell'ortopedico, del neurochirurgo o del fisiatra con i movimenti misurati"], fonti: [LGP("p. 53 (criteri) e p. 57 (tabella)")] },
  },
  {
    id: "cervicale", area: "schiena", nome: "Cervicale (ernia, artrosi del collo)",
    parole: ["cervicale", "ernia cervicale", "ernie cervicali", "artrosi cervicale", "cervicalgia", "cervicobrachialgia", "artrosi del collo"],
    domanda: "Quanto riesci a muovere il collo?",
    opzioni: [
      { testo: "Fa male, ma lo giro abbastanza", nota: "Per la sola limitazione dei movimenti le linee guida INPS danno una percentuale quando se ne sono persi circa due terzi. Se hai una diagnosi di artrosi, aggiungi «Artrosi»." },
      o("I-cerv-1", "Molto poco: ho perso circa due terzi dei movimenti"),
      o("I-cerv-2", "Mi hanno messo placche e viti (artrodesi), oppure è bloccato in posizione normale"),
      o("I-cerv-3", "Placche e viti o collo bloccato, e in più un danno al nervo documentato"),
    ],
    spieg: { semplice: "Il dolore da solo non basta: conta quanto il collo si muove e se c'è un danno ai nervi.", commissione: "Le linee guida INPS guardano quanto movimento hai perso, gli interventi e l'eventuale danno alle radici dei nervi.", portare: ["Risonanza del collo", "Elettromiografia delle braccia, se l'hai fatta", "Visita dell'ortopedico o del neurochirurgo"], fonti: [LGP("p. 53 (criteri) e p. 57 (tabella)")] },
  },
  {
    // Le tre domande sul punteggio funzionale (mani, gambe, schiena) stanno in src/lib/invalidita-percorso.ts.
    id: "artrosi", area: "gambe", nome: "Artrosi",
    parole: ["artrosi", "gonartrosi", "coxartrosi", "rizoartrosi", "artrosi ginocchia", "artrosi alle mani", "artrosi anca", "artrosi diffusa", "poliartrosi"],
    domanda: "Quanto ti limita l'artrosi?",
    opzioni: [o("I-artr-1", "Poco"), o("I-artr-2", "Abbastanza"), o("I-artr-3", "Molto"), o("I-artr-4", "Moltissimo")],
    spieg: { semplice: "Le articolazioni sono consumate: fanno male e si muovono meno.", commissione: "Le linee guida INPS danno un punteggio da 0 a 13 a quanto l'artrosi limita mani e braccia (0-5), cammino (0-5) e schiena (0-3). Le articolazioni con la protesi si valutano con la voce della protesi.", portare: ["Radiografie delle articolazioni", "Visita dell'ortopedico o del fisiatra con i movimenti misurati"], fonti: [LGP("pp. 136-137 (punteggio e classi) e p. 139 (tabella)")] },
  },
  {
    id: "legamenti", area: "gambe", nome: "Legamenti del ginocchio rotti", parole: ["crociato", "legamento crociato", "legamenti", "collaterale"],
    domanda: "Com'è il ginocchio?",
    opzioni: [o("I-lega-1", "Un legamento rotto e non ricostruito"), o("I-lega-2", "Più legamenti rotti: mi serve il tutore")],
    avviso: "Se il ginocchio è rigido o instabile oltre il 50%, scegli «Ginocchio bloccato o rigido».",
    spieg: { semplice: "Il ginocchio cede perché uno o più legamenti sono rotti.", commissione: "Le linee guida INPS guardano quanti legamenti sono rotti e se serve il tutore.", portare: ["Risonanza del ginocchio", "Visita dell'ortopedico"], fonti: [LGP("p. 59 (tabella)")] },
  },
  {
    id: "muscoli", area: "nervi", nome: "Malattie dei muscoli (miopatia, distrofia)",
    parole: ["miopatia", "distrofia", "distrofia muscolare", "miotonia", "malattia dei muscoli"],
    domanda: "Dove sei debole?",
    opzioni: [
      o("I-miop-1", "Segni minimi, forza quasi normale"),
      o("I-miop-2", "Mani e piedi deboli"),
      o("I-miop-3", "Spalle e cosce deboli: fatico ad alzarmi o a fare le scale"),
      o("I-miop-4", "Spalle e cosce molto deboli: riesco appena a sollevare braccia o gambe, o non ci riesco"),
      o("I-duch", "Distrofia di Duchenne"),
    ],
    spieg: { semplice: "I muscoli perdono forza piano piano.", commissione: "Le linee guida INPS guardano la forza (scala MDRS) e come riesci ad alzarti, salire le scale e camminare.", portare: ["Visita del neurologo con la forza misurata", "Elettromiografia, biopsia o esame genetico"], fonti: [LGP("p. 65 (criteri) e p. 73 (tabella)")] },
  },
  {
    id: "bipolare", area: "mente", nome: "Disturbo bipolare",
    parole: ["bipolare", "disturbo bipolare", "bipolarismo", "maniaco depressivo", "maniacale", "psicosi maniaco depressiva"],
    domanda: "Che tipo e che gravità ci sono scritti nella relazione dello psichiatra?",
    opzioni: [
      o("I-bip2-1", "Tipo II (o non specificato): lieve, tra una crisi e l'altra sto bene"),
      o("I-bip2-2", "Tipo II (o non specificato): moderato, sto bene solo in parte"),
      o("I-bip2-3", "Tipo II (o non specificato): grave"),
      o("I-bip1-1", "Tipo I: lieve, tra una crisi e l'altra sto bene"),
      o("I-bip1-2", "Tipo I: moderato, cura continua, sto bene solo in parte"),
      o("I-bip1-3", "Tipo I: grave, crisi molto frequenti o cure che non funzionano"),
    ],
    spieg: { semplice: "L'umore passa da periodi molto alti a periodi molto bassi.", commissione: "Le linee guida INPS guardano il tipo (I o II), la frequenza delle crisi, i ricoveri, le cure e quanto stai bene tra una crisi e l'altra.", portare: ["Relazione dello psichiatra con diagnosi, tipo e gravità", "Lettere di dimissione dei ricoveri", "Elenco dei farmaci"], fonti: [LGP("pp. 82-87 (criteri) e p. 91 (tabella)")] },
  },
  {
    id: "distimia", area: "mente", nome: "Distimia (depressione lieve ma continua)", parole: ["distimia", "distimico", "disturbo distimico", "depressione persistente"],
    domanda: "Cosa c'è scritto nella relazione dello specialista?",
    opzioni: [o("I-dist", "Disturbo distimico (distimia)")],
    spieg: { semplice: "Una depressione meno intensa, ma che dura da anni.", commissione: "Le linee guida INPS danno una fascia propria al disturbo distimico.", portare: ["Relazione dello psichiatra"], fonti: [LGP("p. 87 (criteri) e p. 91 (tabella)")] },
  },
  {
    id: "personalita", area: "mente", nome: "Disturbo di personalità", parole: ["disturbo di personalita", "disturbo di personalità", "borderline", "disturbo borderline"],
    domanda: "Quale c'è scritto nella relazione dello psichiatra?",
    opzioni: [o("I-pers-1", "Borderline, paranoide o schizotipico"), o("I-pers-2", "Un altro")],
    avviso: "Se hai anche una schizofrenia, un disturbo bipolare o una depressione maggiore, la commissione valuta solo quello.",
    spieg: { semplice: "Un modo di sentire e di stare con gli altri che crea difficoltà stabili.", commissione: "Le linee guida INPS valutano questi disturbi solo quando sono isolati, cioè senza una psicosi schizofrenica o affettiva (come il disturbo bipolare).", portare: ["Relazione dello psichiatra"], fonti: [LGP("p. 88 (criteri) e pp. 91-92 (tabella)")] },
  },
  {
    id: "alimentari", area: "mente", nome: "Disturbi alimentari", parole: ["anoressia", "bulimia", "disturbi alimentari", "disturbo alimentare"],
    domanda: "Cosa c'è scritto nella relazione dello specialista?",
    opzioni: [
      o("I-buli", "Bulimia nervosa, senza complicanze"),
      o("I-anor-1", "Anoressia nervosa, deficit lieve"),
      o("I-anor-2", "Anoressia nervosa, deficit moderato"),
      o("I-anor-3", "Anoressia nervosa, deficit grave"),
    ],
    spieg: { semplice: "Il rapporto con il cibo è una sofferenza e la salute ne risente.", commissione: "Le linee guida INPS guardano lo stato di salute, gli esami e i ricoveri, e consigliano una revisione periodica.", portare: ["Relazione del centro per i disturbi alimentari o dello psichiatra"], fonti: [LGP("pp. 87-88 (criteri) e p. 92 (tabella)")] },
  },
  {
    id: "endometriosi", area: "riproduttivo", nome: "Endometriosi", parole: ["endometriosi", "adenomiosi ed endometriosi"],
    domanda: "Che stadio c'è scritto nei referti?",
    opzioni: [o("I-endo-1", "Stadio I o II (minima o lieve)"), o("I-endo-2", "Stadio III o IV (moderata o grave)"), o("I-endo-3", "Stadio III o IV con complicanze")],
    spieg: { semplice: "Un tessuto simile a quello dell'utero cresce fuori dall'utero e provoca dolore.", commissione: "Le linee guida INPS guardano lo stadio della classificazione americana (ASRM) e le complicanze.", portare: ["Visita del ginecologo con lo stadio", "Referto dell'intervento o della risonanza"], fonti: [LGP("p. 108 (criteri) e p. 109 (tabella)")] },
  },
  {
    id: "connettivite", area: "immunitario", nome: "Connettivite, vasculite, sindrome di Sjögren",
    parole: ["connettivite", "connettivite indifferenziata", "connettivite mista", "vasculite", "sjogren", "sjögren", "sindrome di sjogren"],
    domanda: "Quale c'è scritta nella diagnosi?",
    opzioni: [o("I-sjog", "Sindrome di Sjögren", COMPLICANZE), o("I-conn", "Connettivite, senza danni agli organi", COMPLICANZE), o("I-vasc", "Vasculite, senza danni agli organi", COMPLICANZE)],
    avviso: "La poliarterite nodosa ha una voce sua nella tabella di legge: cercala per nome.",
    spieg: { semplice: "Le difese del corpo attaccano i tessuti.", commissione: "Le linee guida INPS guardano se sono coinvolti altri organi (reni, polmoni, cuore, nervi).", portare: ["Visita del reumatologo", "Esami degli autoanticorpi"], fonti: [LGP("p. 137 (classi) e pp. 138-139 (tabella)")] },
  },
  {
    id: "psoriasi", area: "pelle", nome: "Psoriasi", parole: ["psoriasi"],
    domanda: "Dove e quanto è estesa? Il palmo della mano è circa l'1% della pelle.",
    opzioni: [
      o("I-psor-1", "Su meno del 20% della pelle"), o("I-psor-2", "Su palmi delle mani e piante dei piedi"),
      o("I-psor-3", "Nelle pieghe della pelle, genitali o zona anale (più di 3 zone)"), o("I-psor-4", "Su più del 20% della pelle"),
      o("I-psor-5", "Pustolosa generalizzata o eritrodermica"),
    ],
    spieg: { semplice: "Chiazze rosse con squame bianche che tornano nel tempo.", commissione: "Le linee guida INPS guardano quanta pelle è colpita, la forma e gli effetti delle cure.", portare: ["Visita del dermatologo con l'estensione (BSA o PASI)", "Elenco delle cure"], fonti: [LGP("p. 146 (criteri) e p. 147 (tabella)")] },
  },
  {
    id: "artrite-psoriasica", area: "pelle", nome: "Artrite psoriasica", parole: ["artrite psoriasica", "psoriasi artropatica", "artropatia psoriasica"],
    domanda: "Quanto ti limita nei movimenti?",
    opzioni: [o("I-psar-1", "Poco (deficit motorio lieve)"), o("I-psar-2", "Molto (deficit motorio grave)")],
    spieg: { semplice: "La psoriasi colpisce anche le articolazioni, con dolore e gonfiore.", commissione: "Le linee guida INPS guardano quanto l'artrite limita i movimenti.", portare: ["Visita del reumatologo", "Radiografie, ecografie o risonanze delle articolazioni"], fonti: [LGP("p. 146 (criteri) e p. 147 (tabella)")] },
  },
  {
    id: "dermatite", area: "pelle", nome: "Dermatite ed eczema", parole: ["dermatite", "dermatite atopica", "eczema", "dermatite da contatto"],
    domanda: "Quale c'è scritta nella diagnosi?",
    opzioni: [o("I-derm-1", "Dermatite atopica cronica"), o("I-derm-3", "Dermatite da contatto cronica o altro eczema"), o("I-derm-2", "Dermatite da contatto, con ricadute gravi e frequenti")],
    spieg: { semplice: "La pelle è infiammata, con prurito e arrossamenti.", commissione: "Le linee guida INPS guardano durata, ricadute ed estensione.", portare: ["Visita del dermatologo", "Test allergologici, se li hai fatti"], fonti: [LGP("p. 146 (criteri) e p. 147 (tabella)")] },
  },
];

/**
 * Cosa dicono le linee guida INPS per malattie che HANNO una voce nel DM 1992: il conto usa la voce del DM, questa riga si mostra accanto
 * alla domanda e nel conto, perché la commissione INPS può guardare anche questi criteri. Chiave del percorso → testo.
 */
export const NOTE_INPS: Record<string, string> = {
  "c:bpco": "Le linee guida INPS usano la spirometria: con FEV1 tra 71 e 80% danno 11-20%, tra 51 e 60% danno 36-50%, tra 31 e 40% danno 71-80%. Con una BPCO lieve la percentuale può essere più bassa di questa stima (p. 32).",
  "c:protesi-gamba": "Le linee guida INPS danno il 25% per una protesi d'anca o di ginocchio che funziona bene (p. 59): la percentuale può essere più bassa di questa stima.",
  "v:9303": "Le linee guida INPS dividono l'artrite reumatoide in 4 classi, dal 20% al 100%, secondo quanto limita mani, gambe e schiena (p. 138).",
  "c:parkinson": "Le linee guida INPS usano la scala di Hoehn e Yahr: stadio 1 dal 40 al 50%, stadio 1,5 dal 51 al 60%, stadio 2-2,5 dal 61 al 70%, stadio 3 dal 71 al 90%, stadi 4 e 5 dal 91 al 100% (p. 70).",
  "c:depressione": "Se nella relazione c'è scritto «depressione maggiore, episodio ricorrente», le linee guida INPS danno valori più alti: 51-60% con deficit lieve, 61-80% moderato, 100% grave (p. 90).",
  "c:demenza": "Le linee guida INPS danno valori più alti per Alzheimer e demenza vascolare: 81-90% con punteggio CDR 1, 100% da CDR 2 (p. 70).",
  "v:7004": "Le linee guida INPS dividono la spondilite anchilosante in 4 classi, dall'11% al 100%, secondo quanto limita i movimenti (p. 138).",
};

/** Somma delle perdite in dB a 500, 1000 e 2000 Hz: limite alto di ogni fascia della tabella (70-80, 85-95, … 265-275). */
export const UDITO_FASCE = [80, 95, 110, 125, 140, 155, 170, 185, 200, 215, 230, 245, 260, 275];
/** Righe: orecchio peggiore; colonne: orecchio migliore (linee guida INPS, p. 94). */
export const UDITO_TABELLA: number[][] = [
  [0],
  [1, 4.5],
  [2, 6, 9],
  [3, 7, 10, 13.5],
  [4.5, 8, 11, 15, 18],
  [6, 9, 12, 16, 19, 22.5],
  [7, 10, 13.5, 17, 20, 24, 27],
  [8, 11, 15, 18, 21, 25, 28, 31.5],
  [9, 12, 16, 19, 22.5, 26, 29, 33, 36],
  [10, 13.5, 17, 20, 24, 27, 30, 34, 37, 40.5],
  [11, 15, 18, 21, 25, 28, 31.5, 35, 38, 42, 45],
  [12, 16, 19, 22.5, 26, 29, 33, 36, 39, 43, 46, 49.5],
  [13.5, 17, 20, 24, 27, 30, 34, 37, 40.5, 44, 47, 51, 54],
  [15, 18, 21, 25, 28, 31.5, 35, 38, 42, 45, 48, 52, 55, 58.5],
];

/** Percentuale per l'udito: somma dB (500+1000+2000 Hz) dei due orecchi. Oltre 275 dB sull'orecchio migliore: 65% (voce 4004 del DM). */
export function uditoPercentuale(sommaA: number, sommaB: number): { lo: number; hi: number } {
  const [migliore, peggiore] = sommaA <= sommaB ? [sommaA, sommaB] : [sommaB, sommaA];
  if (migliore > 275) return { lo: 65, hi: 65 };
  const fascia = (s: number) => { const i = UDITO_FASCE.findIndex((f) => s <= f); return i < 0 ? UDITO_FASCE.length - 1 : i; };
  if (peggiore < 70) return { lo: 0, hi: 0 };
  const val = UDITO_TABELLA[fascia(peggiore)][fascia(migliore)];
  return { lo: Math.floor(val), hi: Math.ceil(val) };
}
