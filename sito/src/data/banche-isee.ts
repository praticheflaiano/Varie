/**
 * Guida "Saldo e giacenza media, banca per banca" (/saldo-giacenza-mutuo-isee), richiesta da Antonio il 23/12/2026.
 * Ogni percorso viene dalla pagina ufficiale della banca (campo `fonti`, con la data di lettura): niente percorsi da blog o a memoria.
 * Banche cercate il 23/12/2026 senza una pagina ufficiale con il percorso: Mediolanum, BBVA, Widiba, Mediobanca Premier, Popolare di Sondrio.
 * Ricontrollo ogni gennaio: riga in docs/aggiornamenti-programmati.md.
 */
export interface FonteBanca { t: string; u: string; letta: string }
export interface BancaIsee {
  id: string;
  nome: string;
  /** Altri nomi con cui la gente la cerca (filtro della pagina). */
  alias?: string;
  /** Nome del documento da cercare. */
  documento: string;
  /** Passi per saldo e giacenza. */
  passi: string[];
  /** Mutuo residuo, solo se lo dice la banca. */
  mutuo?: string;
  nota?: string;
  fonti: FonteBanca[];
}

const D10 = "10/12/2026";
const D23 = "23/12/2026";

export const BANCHE_ISEE: BancaIsee[] = [
  {
    id: "poste", nome: "Poste Italiane", alias: "bancoposta postepay evolution libretto buoni postali",
    documento: "Certificazione ISEE, oppure Certificazione Consistenze Patrimoniali",
    passi: [
      "Entra su poste.it, cerca \"Rilascio Certificazione per dichiarazione ISEE\" e premi \"Richiedi online\".",
      "Conferma con le tue credenziali e il secondo fattore.",
      "Se la scarichi nel 2026, scegli le Consistenze Patrimoniali con l'anno 2025. Nel 2027 scegli la certificazione per l'ISEE 2027: le Consistenze Patrimoniali del 2027 riportano il 2026.",
      "Scarica il PDF e controlla che ci sia scritto 31/12/2025.",
    ],
    nota: "Comprende conto, libretti, Postepay con IBAN, buoni e fondi. I buoni cartacei emessi prima del 2005 non ci sono: portali a parte. Per un figlio minorenne si chiede in ufficio postale, con il tuo documento e il suo codice fiscale.",
    fonti: [{ t: "Poste Italiane, certificazione ISEE", u: "https://www.poste.it/prodotti/rilascio-certificazione-ai-fini-isee.html", letta: D10 }],
  },
  {
    id: "intesa-sanpaolo", nome: "Intesa Sanpaolo", alias: "banca intesa san paolo",
    documento: "Giacenza ai fini ISEE",
    passi: ["App: apri Archivio, poi Documenti e pagamenti.", "Internet banking: apri Archivio, poi Documenti.", "Cerca \"Giacenza ai fini ISEE\", che la banca invia ogni anno."],
    mutuo: "Il documento con gli interessi pagati riporta anche il capitale residuo al 31 dicembre: arriva di norma tra marzo e aprile. Se non lo trovi, chiedi un duplicato con \"Parla con noi\". Se non hai il conto con la banca, chiedilo in filiale.",
    fonti: [
      { t: "Intesa Sanpaolo, domande sui conti", u: "https://www.intesasanpaolo.com/content/internetbanking/it/faq/common/faqHome/conti.privati.html", letta: D10 },
      { t: "Intesa Sanpaolo, domande sui mutui", u: "https://www.intesasanpaolo.com/content/internetbanking/it/faq/common/faqHome/mutui.privati.html", letta: D23 },
    ],
  },
  {
    id: "unicredit", nome: "UniCredit", alias: "uni credit",
    documento: "Attestazione ISEE",
    passi: ["Entra nell'area personale e apri Documenti.", "Scegli \"Attestazione ISEE\" e premi Richiedi.", "Seleziona il conto, \"Saldo\" e \"Giacenza media\" e l'anno 2025."],
    nota: "Se hai chiuso il conto durante l'anno, usa i documenti ricevuti alla chiusura.",
    fonti: [{ t: "UniCredit, Banca via Internet", u: "https://www.unicredit.it/it/privati/servizi-digitali/tutti-i-servizi/banca-online/banca-via-internet.html", letta: D10 }],
  },
  {
    id: "banco-bpm", nome: "Banco BPM", alias: "popolare milano youweb youapp webank",
    documento: "Documento ISEE",
    passi: ["YouApp: apri Altro, poi Documenti, poi ISEE.", "YouWeb: apri Documenti, poi Contabili e comunicazioni.", "Webank: dall'app apri Altro, Documenti, ISEE. Dal sito apri Sportello, Il mio conto, Rendicontazione, Estratto conto e contabili."],
    fonti: [{ t: "Banco BPM, giacenza media", u: "https://www.bancobpm.it/magazine/privati/vita-quotidiana/giacenza-media-conto-corrente/", letta: D10 }],
  },
  {
    id: "bper", nome: "BPER Banca", alias: "popolare emilia romagna",
    documento: "Certificazione ISEE",
    passi: ["App: tocca Profilo, in alto a sinistra, e apri Documenti. Smart Web: apri Documenti in alto.", "Usa il filtro \"Tipo documento\" e scegli Certificazione ISEE.", "Nel filtro \"Periodo\" parti da dicembre 2025."],
    mutuo: "App: menu Prodotti, Mutui, scegli il mutuo e apri \"Certificazione Interessi\". Smart Web: Mutui e prestiti, Mutui, \"Richiesta certificazione\". Se il debito residuo non c'è, guarda il piano di ammortamento.",
    fonti: [
      { t: "BPER, domande sui documenti", u: "https://www.bper.it/faq/documenti", letta: D10 },
      { t: "BPER, domande sui mutui", u: "https://www.bper.it/faq/mutui", letta: D23 },
    ],
  },
  {
    id: "monte-dei-paschi", nome: "Monte dei Paschi di Siena", alias: "mps montepaschi",
    documento: "Dati bancari per segnalazioni ai fini ISEE",
    passi: ["Dal sito: Comunicazioni, Documenti, Documenti Online.", "Dall'app: Menu, Documenti, Documenti Online.", "Controlla l'anno: il documento riporta i dati di due anni prima. Quello del 2026 ha il 2024, quello del 2027 avrà il 2025. Per l'ISEE 2027 scarica quello del 2027, oppure chiedi in filiale i dati del 2025."],
    nota: "Comprende tutti i tuoi rapporti, anche cointestati. Assistenza: filiale o 800 603 030 (opzione 2).",
    fonti: [{ t: "Banca MPS, pagina ISEE", u: "https://www.mps.it/supporto/comunicazioni/isee.html", letta: D23 }],
  },
  {
    id: "bnl", nome: "BNL", alias: "bnp paribas nazionale del lavoro",
    documento: "Documento con saldo e giacenza media del 2025",
    passi: ["Sito: Area Clienti, Documenti, Documenti online.", "App BNL: tocca Altro nella barra in basso, poi Documenti online.", "Se non trovi il documento, chiedilo in filiale."],
    mutuo: "Area Clienti: Documenti, Documenti online, Mutui e prestiti. App: Altro, Doc, Documenti ricevuti, Mutui e prestiti. La certificazione degli interessi riporta anche il capitale residuo al 31 dicembre. Arriva di norma tra marzo e aprile, per posta se non hai attivato i documenti digitali.",
    nota: "La pagina di BNL non dice il nome del documento per l'ISEE: se hai un dubbio, chiedi alla banca.",
    fonti: [
      { t: "BNL, Documenti online", u: "https://bnl.it/it/Individui-e-Famiglie/Internet-e-Mobile/Documenti-online", letta: D23 },
      { t: "BNL, certificazione interessi del mutuo (PDF)", u: "https://bnl.it/rsc/BNL_interessi_passivi.pdf", letta: D23 },
    ],
  },
  {
    id: "hello-bank", nome: "Hello bank!", alias: "hellobank bnl",
    documento: "Estratto conto al 31 dicembre",
    passi: ["Nell'Area Riservata apri \"Il mio profilo e i miei documenti\".", "Scegli Documenti online, poi Conti correnti.", "Apri l'estratto conto del 31 dicembre 2025: la giacenza media per l'ISEE è lì dentro."],
    fonti: [{ t: "Hello bank!, giacenza media per l'ISEE", u: "https://hellobank.it/it/faq/conto/gestione-3", letta: D23 }],
  },
  {
    id: "credit-agricole", nome: "Crédit Agricole", alias: "credit agricole",
    documento: "Certificazione annuale della giacenza media",
    passi: ["Entra nell'home banking e apri la sezione dei documenti o delle certificazioni.", "Scarica la certificazione annuale del 2025.", "In alternativa chiedila in filiale."],
    fonti: [{ t: "Crédit Agricole, giacenza media", u: "https://www.credit-agricole.it/guide/giacenza-media-del-conto-corrente-come-si-calcola", letta: D23 }],
  },
  {
    id: "credem", nome: "Credem", alias: "credito emiliano",
    documento: "Saldo e giacenza media",
    passi: ["Entra nell'internet banking.", "Scarica i documenti per l'ISEE con saldo al 31 dicembre 2025 e giacenza media del 2025.", "Se hai titoli o fondi, prendi anche il loro valore al 31 dicembre 2025."],
    mutuo: "Si scarica sempre dall'internet banking: è la quota che restava da pagare al 31 dicembre 2025.",
    fonti: [{ t: "Credem, ISEE 2027 e giacenza media", u: "https://www.credem.it/content/credem/it/scopri-credem-banca/scopri-credem-banca/magazine/risparmio/calcolo-isee-2027-documenti-giacenza-media.html", letta: D23 }],
  },
  {
    id: "bcc", nome: "BCC con Relax Banking", alias: "bcc roma credito cooperativo iccrea banca di credito cooperativo",
    documento: "Estratto Conto Capitale al 31/12",
    passi: ["App Relax Banking: Menù in basso a destra, poi Documenti.", "Sito Relax Banking: menù Documenti, scegli il conto e il periodo, poi Cerca.", "Apri l'Estratto Conto Capitale al 31/12/2025: trovi la voce \"Giacenza ISEE\" e il \"Saldo finale\"."],
    mutuo: "La guida della BCC di Roma spiega anche dove trovare la situazione del mutuo.",
    nota: "I passi sono quelli della BCC di Roma. Le BCC sono banche diverse tra loro: se nella tua non li trovi, chiedi in filiale.",
    fonti: [{ t: "BCC di Roma, documenti per l'ISEE (PDF)", u: "https://www.bccroma.it/doc2/scaricadoc.asp?iDocumentoID=2221485&iAllegatoID=0", letta: D23 }],
  },
  {
    id: "banca-etica", nome: "Banca Etica", alias: "inbank",
    documento: "Prospetto giacenze medie e saldi utile ai fini DSU",
    passi: ["Entra nell'Area Clienti e cerca il prospetto per la DSU.", "Per le prepagate Ricarica ed EVO: portale Inbank, Documenti, Documenti informativi."],
    mutuo: "Il capitale residuo è nello stesso prospetto.",
    nota: "Assistenza: 800 893 233 o assistenza@bancaetica.com.",
    fonti: [{ t: "Banca Etica, documenti per l'ISEE", u: "https://www.bancaetica.it/isee-documenti/", letta: D23 }],
  },
  {
    id: "sella", nome: "Banca Sella", alias: "sella",
    documento: "Certificazione ISEE",
    passi: ["App Sella: Profilo, poi Certificazioni.", "Internet banking: Inbox, poi \"Certificazioni ISEE e mutuo\"."],
    mutuo: "Internet banking: Inbox, \"Certificazioni ISEE e mutuo\". Controlla che ci sia il debito residuo al 31 dicembre 2025.",
    nota: "È gratis e riunisce tutti i tuoi conti. Per un figlio con Sella Junior si scarica dalla sua app: Profilo, Certificazione ISEE.",
    fonti: [{ t: "Banca Sella, ISEE e giacenza media", u: "https://www.sella.it/web/helpcenter/conti/isee-e-giacenza-media", letta: D23 }],
  },
  {
    id: "fineco", nome: "Fineco", alias: "finecobank",
    documento: "Sintesi conto per ISEE",
    passi: ["Entra nel sito Fineco e apri Il mio conto.", "Apri Documenti e contratti.", "Scarica \"Sintesi conto per ISEE\"."],
    mutuo: "Nella stessa sezione apri \"Documentazione mutui\" e controlla il debito residuo al 31 dicembre 2025.",
    fonti: [{ t: "Fineco, documenti ed estratto conto", u: "https://help.finecobank.com/it/il-conto-fineco/Documenti-contratti-ed-estratto-conto.html", letta: D23 }],
  },
  {
    id: "ing", nome: "ING", alias: "conto arancio ing direct",
    documento: "Riepilogo dati per calcolo ISEE",
    passi: ["App: icona della campanella, Documenti, Documenti Periodici.", "Sito: il tuo profilo in alto a destra, Documenti, Documenti Periodici.", "Premi \"Vedi tutti i documenti periodici\", poi Altri documenti."],
    mutuo: "Il capitale residuo di Mutuo Arancio al 31 dicembre è nello stesso documento.",
    nota: "Comprende i prodotti attivi al 31 dicembre. Se hai chiuso un conto durante il 2025, chiedi i dati alla banca.",
    fonti: [{ t: "ING, dati per l'ISEE", u: "https://www.ing.it/faq/altre-informazioni/dove-trovare-informazioni-dsu-per-calcolo-isee.html", letta: D23 }],
  },
  {
    id: "isybank", nome: "isybank", alias: "isy bank",
    documento: "Comunicazione con la giacenza media ai fini ISEE",
    passi: ["Cerca tra le comunicazioni della banca quella con la giacenza media ai fini ISEE del 2025.", "Se non la trovi, compila il modulo ufficiale e segna \"saldo e giacenza media ai fini ISEE\", anno 2025.", "Invialo a documenti@isybank.com con documento d'identità e tessera sanitaria."],
    fonti: [
      { t: "isybank, domande sul conto", u: "https://www.isybank.com/it/domande-frequenti/conto-corrente.html", letta: D23 },
      { t: "isybank, modulo per i documenti (PDF)", u: "https://www.isybank.com/content/dam/isybank/tattico/resources/doc/richiesta_documentazione_bancaria_r003_01_23.pdf", letta: D23 },
    ],
  },
  {
    id: "findomestic", nome: "Findomestic", alias: "findomestic banca",
    documento: "Estratto conto di dicembre",
    passi: ["Entra nell'app o nell'Area Clienti.", "Apri \"Estratto conto e Documenti\" del tuo conto.", "Scarica l'estratto conto di dicembre 2025: riporta la giacenza media. Esce a gennaio."],
    fonti: [{ t: "Findomestic, giacenza media per l'ISEE", u: "https://www.findomestic.it/supporto/conto-corrente/scopri-dove-trovare-il-calcolo-della-giacenza-media-per-la-certificazione-isee", letta: D23 }],
  },
  {
    id: "hype", nome: "HYPE", alias: "hype",
    documento: "Giacenza media",
    passi: ["Nell'app, dalla Home, apri il Profilo in alto a sinistra.", "Scorri fino a Documenti e tocca \"Giacenza media\".", "Scegli il 2025. Per salvarla tocca \"Documento informativo\"."],
    nota: "Se hai chiuso il conto, HYPE manda estratto conto e giacenza media per email il mese dopo la chiusura.",
    fonti: [{ t: "HYPE, giacenza media", u: "https://support.hype.it/privati/notices/come-consultare-la-giacenza-media-di-hype", letta: D23 }],
  },
  {
    id: "revolut", nome: "Revolut", alias: "revolut",
    documento: "Giacenza media annua",
    passi: ["Nell'app apri il Profilo in alto a sinistra, poi Conto.", "Apri Documenti e tocca \"Giacenza media annua\".", "Scegli il 2025 e premi Genera: il PDF riporta anche il saldo al 31 dicembre."],
    fonti: [{ t: "Revolut, giacenza media annua", u: "https://help.revolut.com/it-IT/help/profile-and-plan/managing-my-account/average-annual-balance/", letta: D23 }],
  },
  {
    id: "n26", nome: "N26", alias: "number26",
    documento: "Giacenza media annua",
    passi: ["Nell'app tocca le tue iniziali, poi \"Dettagli del conto\".", "Scegli \"Scarica l'estratto conto\", poi \"Giacenza media annua\".", "Scarica quella del 2025. Se non riporta il saldo al 31 dicembre, prendi anche l'estratto conto di dicembre 2025."],
    nota: "Il documento vale anche senza firma o timbro. Se non hai più accesso al conto, scrivi alla chat di N26.",
    fonti: [{ t: "N26, giacenza media annua", u: "https://support.n26.com/it-it/conto-e-informazioni-personali/estratti-conto-e-ricevute-bancarie/come-posso-richiedere-la-giacenza-media", letta: D23 }],
  },
];

/** Testo da mandare alla banca quando il percorso non si trova. */
export const RICHIESTA_BANCA = `Buongiorno, per l'ISEE 2027 mi serve un documento con:
- saldo al 31 dicembre 2025 e giacenza media del 2025 di tutti i miei conti, libretti, carte con IBAN e depositi, anche cointestati o chiusi nel 2025;
- valore al 31 dicembre 2025 di titoli, fondi e polizze;
- debito residuo del mutuo al 31 dicembre 2025, se presente.
Mi dite dove posso scaricarlo o come posso riceverlo? Grazie.`;
