// Domande e regole della verifica "Ti serve la successione?" (componente ui/VerificaSuccessione.astro).
// Fonti: D.Lgs. 346/1990, art. 28 c. 7 (esonero) e art. 31 (12 mesi); istruzioni AdE Fascicolo 1, quadro EF (tasse fisse).
// Dal 1/1/2027 le stesse regole passano nel nuovo testo unico: ricontrollare (docs/aggiornamenti-programmati.md).
export interface Risposte {
  data?: string;
  eredi?: "retta" | "altri" | "nonso";
  case?: "no" | "una" | "piu" | "molte" | "nonso";
  valore?: "sotto" | "sopra" | "nonso";
  testamento?: "no" | "si" | "nonso";
  casi?: string[];
}
export interface Esito { tipo: "serve" | "non-serve" | "da-vedere"; titolo: string; perche: string; spesa: string[]; attenzioni: string[]; documenti: string[] }
interface Domanda { id: keyof Risposte; t: string; nota?: string; tipo?: "data" | "piu"; op?: [string, string][]; se?: (r: Risposte) => boolean }

export const DOMANDE: Domanda[] = [
  { id: "case", t: "Chi è mancato aveva case, box o terreni?", nota: "Conta anche una quota, per esempio metà casa, o l'usufrutto.", op: [["no", "No, nessuno"], ["una", "Sì, una casa (anche con box o cantina)"], ["piu", "Sì, due o tre immobili"], ["molte", "Sì, quattro o più"], ["nonso", "Non lo so"]] },
  { id: "eredi", t: "Chi sono gli eredi?", op: [["retta", "Solo marito o moglie, figli, nipoti diretti o genitori"], ["altri", "Anche fratelli, nipoti di zii, cugini, conviventi o altri"], ["nonso", "Non lo so ancora"]] },
  { id: "valore", t: "Quanto valeva in tutto quello che ha lasciato?", nota: "Conti, libretti, investimenti, crediti, quote di società: basta un'idea del totale. Se un conto era cointestato, conta solo la parte di chi è mancato.", op: [["sotto", "Fino a 100.000 €"], ["sopra", "Più di 100.000 €"], ["nonso", "Non lo so"]], se: (r) => r.case === "no" && r.eredi === "retta" },
  { id: "data", t: "Quando è avvenuto il decesso?", nota: "Serve per dirti entro quando va presentata.", tipo: "data" },
  { id: "testamento", t: "C'è un testamento?", op: [["no", "No"], ["si", "Sì"], ["nonso", "Non lo so"]] },
  { id: "casi", t: "C'è qualcosa di questo?", nota: "Puoi sceglierne più di uno, o nessuno.", tipo: "piu", op: [["debiti", "Possibili debiti"], ["minori", "Un erede minorenne o con amministratore di sostegno"], ["estero", "Un erede o un bene all'estero"], ["accordo", "Gli eredi non sono d'accordo"]] },
];

/** Stesso giorno, dodici mesi dopo (29 febbraio -> 28 febbraio). */
export function scadenza(iso: string): Date {
  const [a, m, g] = iso.split("-").map(Number);
  const d = new Date(a + 1, m - 1, g);
  return d.getMonth() === m - 1 ? d : new Date(a + 1, m, 0);
}
export const dataIt = (d: Date) => d.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }).replace(/^1 /, "1° ");

export function valuta(r: Risposte): Esito {
  const immobili = r.case === "una" || r.case === "piu" || r.case === "molte";
  const casi = r.casi ?? [];
  let tipo: Esito["tipo"], titolo: string, perche: string;
  if (immobili) { tipo = "serve"; titolo = "Sì, la dichiarazione serve"; perche = "Quando c'è un immobile, anche solo una quota, la dichiarazione di successione va sempre presentata. Con la stessa pratica si chiede la voltura al Catasto."; }
  else if (r.eredi === "altri") { tipo = "serve"; titolo = "Sì, la dichiarazione serve"; perche = "L'esonero vale solo se ereditano marito o moglie e parenti in linea retta. Con altri eredi va presentata anche senza case."; }
  else if (r.valore === "sopra") { tipo = "serve"; titolo = "Sì, la dichiarazione serve"; perche = "Sopra i 100.000 € la dichiarazione va presentata anche se non ci sono case e gli eredi sono coniuge e figli."; }
  else if (r.case === "no" && r.eredi === "retta" && r.valore === "sotto") { tipo = "non-serve"; titolo = "Di solito no, non serve"; perche = "Eredi stretti, fino a 100.000 € e nessun immobile: la legge non la chiede. Alla banca o alle Poste si consegna una dichiarazione scritta di esonero."; }
  else { tipo = "da-vedere"; titolo = "Manca un dato per dirlo"; perche = "Dipende da tre cose: se ci sono immobili, chi eredita e se il totale supera 100.000 €. Lo controlliamo insieme."; }

  const spesa = tipo === "non-serve"
    ? ["Imposta di successione: niente", "Il nostro aiuto con la dichiarazione per la banca: ti diciamo il costo prima"]
    : [
        r.case === "no" ? "Il nostro lavoro: 350 € tutto compreso, perché non ci sono immobili. Si paga una volta sola, anche se gli eredi sono tanti"
          : r.case === "molte" ? "Il nostro lavoro: 600 € tutto compreso; se le proprietà sono molte, preventivo scritto prima di iniziare"
          : immobili ? "Il nostro lavoro: 600 € tutto compreso, una volta sola anche se gli eredi sono tanti"
          : "Il nostro lavoro, tutto compreso: 350 € se non ci sono immobili, 600 € se ci sono",
        ...(immobili ? ["Imposte dello Stato con immobili: di solito almeno 605 €. Il conto preciso te lo mostriamo prima della firma"] : ["Imposte dello Stato: a parte, te le mostriamo prima della firma"]),
        "Acconto di 150 € alla consegna dei documenti, il resto alla consegna della pratica",
      ];

  const attenzioni: string[] = [];
  if (casi.includes("debiti")) attenzioni.push("Debiti: prima di usare soldi o vendere beni del defunto parlane con noi, perché può valere come accettazione dell'eredità.");
  if (r.testamento === "si") attenzioni.push("Testamento: se è scritto a mano, prima lo deve pubblicare un notaio. Poi si allega alla dichiarazione.");
  if (casi.includes("minori")) attenzioni.push("Erede minorenne o tutelato: può accettare solo con beneficio d'inventario e con un'autorizzazione. Meglio muoversi presto.");
  if (casi.includes("estero")) attenzioni.push("Estero: possiamo lavorare a distanza; per i beni all'estero guardiamo insieme cosa va dichiarato.");
  if (casi.includes("accordo")) attenzioni.push("Eredi non d'accordo: la dichiarazione la può presentare anche uno solo, e vale per tutti.");

  const documenti = [
    "Certificato di morte, o data e luogo del decesso",
    "Documenti e codici fiscali degli eredi",
    ...(immobili ? ["Indirizzi di case e terreni: le visure le facciamo noi"] : r.case === "nonso" ? ["Se non sai quali immobili c'erano, li cerchiamo noi con il codice fiscale"] : []),
    "Nome delle banche e delle Poste dove c'erano conti o libretti",
    ...(r.testamento === "si" ? ["Il testamento"] : []),
  ];
  return { tipo, titolo, perche, spesa, attenzioni, documenti };
}

export function messaggio(r: Risposte, e: Esito): string {
  const etichetta = (id: keyof Risposte, v: string) => DOMANDE.find((d) => d.id === id)?.op?.find((o) => o[0] === v)?.[1] ?? v;
  const righe = ["Ciao, ho fatto la verifica sulla successione.", `Risultato: ${e.titolo}`];
  if (r.data && r.data !== "nonso") righe.push(`Decesso: ${r.data.split("-").reverse().join("/")}`);
  if (r.case) righe.push(`Immobili: ${etichetta("case", r.case)}`);
  if (r.eredi) righe.push(`Eredi: ${etichetta("eredi", r.eredi)}`);
  if (r.valore) righe.push(`Valore: ${etichetta("valore", r.valore)}`);
  if (r.testamento) righe.push(`Testamento: ${etichetta("testamento", r.testamento)}`);
  if (r.casi?.length) righe.push(`Da vedere: ${r.casi.map((c) => etichetta("casi", c)).join(", ")}`);
  righe.push("Come possiamo procedere?");
  return righe.join("\n");
}
