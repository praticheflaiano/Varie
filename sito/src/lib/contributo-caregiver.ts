/**
 * Profilo di caregiver familiare e contributo economico (pagina /calcolo-contributo-caregiver, 23/12/2026,
 * richiesta di Antonio: "è stata approvata la legge sui caregiver, produci tutto il necessario").
 *
 * Fonte: Atto Senato n. 2063 (Atto Camera n. 2789), approvato dalla Camera il 14/10/2026 e in via definitiva, senza
 * modifiche, dal Senato il 23/12/2026: legge 29/12/2026 n. 239, GU n. 301 del 29/12/2026, in vigore dal 30/12/2026 (art. 18);
 * testo della Gazzetta controllato il 30/12/2026, articoli 2, 4 e 14 uguali al testo approvato.
 * - art. 2 c. 1: caregiver = maggiorenne che assiste figlio, coniuge, unito civilmente, convivente di fatto, parente o affine entro
 *   il 2° grado (3° grado solo nei casi dell'art. 33 c. 3 L. 104/1992); persona assistita con 104 art. 3 c. 3, accompagnamento o
 *   non autosufficienza certificata;
 * - art. 2 c. 3: chi è pagato per assistere la stessa persona può essere caregiver ma non ha il contributo;
 * - art. 2 c. 5: profili: a) prevalente, convivente, almeno 91 ore a settimana, persona con NON AUTOSUFFICIENZA attestata (il solo
 *   verbale 104 non basta; l'accompagnamento non è nominato: esito prudente; la circ. INPS 135/2026, letta il 1/1/2027, conferma solo che l'accompagnamento degli invalidi civili (L. 18/1980) basta per il riconoscimento, e per il profilo a) e il contributo ripete "persona in condizione di non autosufficienza" senza chiarire); b) convivente, da 30 a meno di 91; c) non convivente, almeno 30; d) da 10 a meno di 30;
 * - art. 4 c. 3 lett. e): il non convivente ha la residenza nello stesso comune, in uno limitrofo o entro 40 km (nessuna eccezione per i
 *   genitori); art. 2 c. 4 e art. 3 c. 2: fino a tre caregiver, più di uno solo se convivono con l'assistito; i genitori sono caregiver del
 *   figlio anche se non conviventi;
 * - art. 14: dal 2027, solo profilo a), non lavora o ha redditi da lavoro fino a 3.000 € lordi l'anno, ISEE fino a 25.000 €; importo
 *   deciso ogni trimestre, massimo 1.200 €; fino a 15.000 € di ISEE uguale per tutti, poi × (25.000 − ISEE) / 10.000; sopra i 15.000 €
 *   non si paga se nel trimestre fa 30 € o meno; per ciascun assistito fino a due; decorre dalla data della domanda.
 * Scelta del calcolatore: mostra solo il MASSIMO possibile per una persona assistita; l'importo vero lo fissa ogni trimestre un decreto
 * in base alle domande. Il tetto si applica all'importo base, prima della riduzione per l'ISEE.
 */

export const CAREGIVER = {
  maxTrimestre: 1200,
  iseePieno: 15000,
  iseeMax: 25000,
  redditoMax: 3000,
  minimoTrimestre: 30,
  orePrevalente: 91,
} as const;
export const AGGIORNATO_CAREGIVER = "31/12/2026";

/** Massimo del contributo in un trimestre, per una persona assistita, con quell'ISEE. */
export function massimoTrimestre(isee: number): number {
  if (!(isee >= 0) || isee > CAREGIVER.iseeMax) return 0;
  if (isee <= CAREGIVER.iseePieno) return CAREGIVER.maxTrimestre;
  const m = Math.round(((CAREGIVER.maxTrimestre * (CAREGIVER.iseeMax - isee)) / (CAREGIVER.iseeMax - CAREGIVER.iseePieno)) * 100) / 100;
  return m <= CAREGIVER.minimoTrimestre ? 0 : m;
}

export type Legame = "coniuge" | "figlio" | "secondo" | "affine" | "terzo" | "altro";
export type Certificato = "accompagnamento" | "non-autosufficiente" | "104" | "nessuno";
export type Casa = "insieme" | "vicino" | "lontano";
export type Ore = "meno10" | "10-29" | "30-90" | "91";
export type Lavoro = "no" | "poco" | "si" | "pagato";
export type Profilo = "prevalente" | "convivente" | "non convivente" | "con meno di 30 ore";

export interface Risposte { legame: Legame; certificato: Certificato; casa: Casa; ore: Ore; lavoro: Lavoro; isee?: number }
export interface Esito {
  /** null = con queste risposte la legge non riconosce il caregiver (o manca prima il certificato). */
  profilo: Profilo | null;
  /** Perché il profilo manca, o cosa va controllato prima. */
  note: string[];
  /** "si" = requisiti a posto; "isee" = manca solo l'ISEE; "certificato" = va attestata la non autosufficienza; "no" = non spetta. */
  contributo: "si" | "isee" | "certificato" | "no";
  /** Perché il contributo non spetta. */
  motivi: string[];
  massimo: number;
  tutele: string[];
}

export function verificaCaregiver(r: Risposte): Esito {
  const vuoto: Esito = { profilo: null, note: [], contributo: "no", motivi: [], massimo: 0, tutele: [] };
  if (r.legame === "altro") return { ...vuoto, note: ["La legge riconosce solo i familiari: coniuge, partner, figli, parenti e affini. Amici e vicini restano fuori."] };
  if (r.certificato === "nessuno") return { ...vuoto, note: ["Prima serve un certificato della persona che assisti: handicap grave della legge 104 (articolo 3, comma 3), indennità di accompagnamento o non autosufficienza. Si parte dalla domanda di invalidità."] };
  if (r.ore === "meno10") return { ...vuoto, note: ["La legge parte da 10 ore di assistenza a settimana."] };
  if (r.casa === "lontano" && r.legame !== "figlio") return { ...vuoto, note: ["Se non vivete insieme, devi avere la residenza nello stesso comune, in uno confinante o in uno entro 40 km."] };

  const note: string[] = [];
  if (r.legame === "terzo") note.push("Per i parenti di terzo grado il riconoscimento vale solo nei casi in cui la legge 104 dà già i permessi: va controllato.");
  const insieme = r.casa === "insieme";
  let profilo: Profilo;
  if (r.ore === "10-29") profilo = "con meno di 30 ore";
  else if (!insieme) profilo = "non convivente";
  else if (r.ore === "30-90") profilo = "convivente";
  else profilo = "prevalente";
  if (profilo === "prevalente" && r.certificato === "104") note.push("Per il profilo prevalente il verbale della legge 104 da solo non basta: la non autosufficienza deve risultare da un certificato.");
  if (profilo === "prevalente" && r.certificato === "accompagnamento") note.push("Per il profilo prevalente serve la non autosufficienza certificata. La legge non dice chiaramente se l'accompagnamento basta: lo verifica l'INPS.");
  if (profilo === "prevalente" || profilo === "convivente") note.push("Le ore devono risultare dal progetto di vita o dal PAI.");
  if (r.casa === "lontano") note.push("I genitori sono caregiver anche se non vivono con il figlio. Se abiti oltre i 40 km, lo verifica l'INPS.");
  else if (!insieme && r.legame !== "figlio") note.push("Se non vivi con la persona assistita puoi essere l'unico caregiver indicato: più di uno è ammesso solo se vivono con lei.");

  const motivi: string[] = [];
  if (profilo !== "prevalente") motivi.push(insieme ? "servono almeno 91 ore di assistenza a settimana, circa 13 al giorno" : r.ore === "91" ? "bisogna vivere con la persona assistita" : "bisogna vivere con la persona assistita e seguirla per almeno 91 ore a settimana");
  if (r.lavoro === "si") motivi.push("i redditi da lavoro non possono superare 3.000 € lordi l'anno");
  if (r.lavoro === "pagato") motivi.push("chi è pagato per assistere la stessa persona non può averlo");
  let massimo = CAREGIVER.maxTrimestre as number;
  if (r.isee !== undefined) {
    massimo = massimoTrimestre(r.isee);
    if (r.isee > CAREGIVER.iseeMax) motivi.push("l'ISEE deve essere al massimo di 25.000 €");
    else if (massimo === 0) motivi.push("con questo ISEE l'importo sarebbe di 30 € o meno a trimestre, e sotto quella cifra non si paga");
  }

  const tutele = ["certificato dell'INPS con il tuo profilo", "partecipazione al progetto di vita o al PAI della persona che assisti e diritto a essere informato dai servizi"];
  if (profilo !== "con meno di 30 ore") tutele.push("ferie e riposi ceduti dai colleghi, come dirà il tuo contratto collettivo", "riconoscimento delle competenze, anche come crediti a scuola e all'università");
  if (insieme && (profilo === "prevalente" || profilo === "convivente")) tutele.push("se sei dipendente: puoi chiedere orario diverso o lavoro agile, hai la priorità per il part-time e il diritto di tornare al tempo pieno", "sostegno psicologico, sostituzione in caso di emergenza e altri aiuti per la tua salute, nei limiti delle risorse");
  if (r.legame === "figlio") tutele.push("se lavori e tuo figlio è minorenne: dal 2027, congedo parentale fino ai suoi 18 anni");

  const contributo = motivi.length ? "no" : r.certificato !== "non-autosufficiente" ? "certificato" : r.isee === undefined ? "isee" : "si";
  return { profilo, note, contributo, motivi, massimo: motivi.length ? 0 : massimo, tutele };
}
