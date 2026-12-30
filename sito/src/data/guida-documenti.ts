// "Quale documento ti serve?" su /documenti-online: dalla situazione della persona ai documenti giusti, in ordine
// (Antonio, 22/12/2026: renderlo facile). Solo testi: nomi, prezzi e tempi li prende la pagina da documenti-online.ts e
// prezzi-documenti.ts. Ogni situazione ha il suo indirizzo: /documenti-online#per-<id> (lo usano gli articoli).
import { DOCUMENTI_ONLINE } from "./documenti-online";
import { PACCHETTI_ATTIVI } from "../consts";

export type Situazione = {
  id: string;
  icona: string;
  /** Come lo direbbe la persona. */
  voce: string;
  titolo: string;
  passi: { slug: string; perche: string }[];
  nota?: string;
};

export const SITUAZIONI: Situazione[] = [
  {
    id: "successione", icona: "lucide:users", voce: "Devo fare una successione",
    titolo: "Per una successione",
    passi: [
      { slug: "ricerca-immobili", perche: "Parti da qui se non sai quali case o terreni aveva: basta il codice fiscale del defunto." },
      { slug: "visura-catastale", perche: "Dà i dati di ogni immobile da scrivere nella dichiarazione: rendita, quote, foglio e particella." },
      { slug: "ispezione-ipotecaria", perche: "Serve per ritrovare l'atto con cui l'immobile era arrivato al defunto e vedere se c'è un'ipoteca." },
      { slug: "veicoli-intestati", perche: "Dice quali auto e moto erano a suo nome." },
    ],
    nota: `Preferisci che ci pensiamo noi a tutto? <a href="/successioni">La successione te la prepariamo noi</a>: dichiarazione e volture comprese.`,
  },
  {
    id: "comprare-casa", icona: "lucide:house", voce: "Voglio comprare una casa",
    titolo: "Prima di comprare una casa",
    passi: [
      { slug: "ispezione-ipotecaria", perche: "Il controllo più importante: dice se sulla casa ci sono ipoteche o pignoramenti." },
      { slug: "visura-catastale", perche: "Dice a chi è intestata la casa, con quali quote, categoria e rendita." },
    ],
    nota: "La planimetria chiedila a chi vende: la può avere solo l'intestatario o chi ha la sua delega.",
  },
  {
    id: "vendere-affittare", icona: "lucide:key-round", voce: "Vendo o affitto casa mia",
    titolo: "Per vendere o affittare casa tua",
    passi: [
      { slug: "visura-catastale", perche: "Contiene i dati catastali da scrivere nell'atto o nel contratto." },
      { slug: "planimetria-catastale", perche: "È il disegno della casa: per vendere deve corrispondere a com'è davvero." },
    ],
  },
  {
    id: "imu-isee", icona: "lucide:calculator", voce: "Mi servono rendita e dati catastali",
    titolo: "Per IMU, 730, ISEE e contratti",
    passi: [
      { slug: "visura-catastale", perche: "C'è tutto: rendita, categoria, foglio, particella e subalterno. Se non li conosci, scegli la visura per persona." },
    ],
  },
  {
    id: "terreno-lavori", icona: "lucide:land-plot", voce: "Ho un terreno o devo fare lavori",
    titolo: "Per terreni, confini e lavori",
    passi: [
      { slug: "estratto-di-mappa", perche: "Mostra la forma del terreno e le particelle intorno." },
      { slug: "elaborato-planimetrico", perche: "Mostra come è diviso un edificio: appartamenti, box, cantine e parti comuni." },
      { slug: "planimetria-catastale", perche: "È il disegno della singola casa." },
    ],
    nota: "Se ti segue un tecnico, chiedigli prima quale documento gli serve.",
  },
  {
    id: "auto-usata", icona: "lucide:car-front", voce: "Compro un'auto o una moto usata",
    titolo: "Prima di comprare un'auto o una moto usata",
    passi: [
      { slug: "visura-pra", perche: "Dice chi è il proprietario e se ci sono un fermo amministrativo o un'ipoteca." },
      { slug: "visura-bolli-auto", perche: "Dice quali bolli risultano pagati e quali no." },
    ],
  },
  {
    id: "impresa", icona: "lucide:briefcase", voce: "Mi servono i dati di un'impresa",
    titolo: "Per controllare un'impresa o partecipare a un bando",
    passi: [
      { slug: "visura-camerale", perche: "Basta quasi sempre: sede, attività, titolare o soci e se l'impresa è attiva." },
      { slug: "certificato-camerale", perche: "Solo se chi te lo chiede vuole un certificato e non una visura." },
      { slug: "bilancio-impresa", perche: "Per vedere i conti depositati da una società." },
    ],
  },
  {
    id: "debiti", icona: "lucide:scale", voce: "Voglio sapere se risulto protestato o segnalato",
    titolo: "Per sapere cosa risulta a tuo nome",
    passi: [
      { slug: "visura-protesti", perche: "Dice se hai assegni o cambiali protestati." },
      { slug: "centrale-rischi", perche: "Dice quali debiti e ritardi hanno segnalato banche e finanziarie. Alla Banca d'Italia puoi chiederla da solo, gratis." },
    ],
  },
];

// Pacchetti, quando sono accesi: primo passo delle situazioni a cui servono.
const PACCHETTO_PER: Record<string, { slug: string; perche: string }> = {
  successione: { slug: "pacchetto-eredita", perche: "Ricerca in tutta Italia e visura insieme. Se poi la successione la fai con noi, quello che hai pagato lo togliamo dal prezzo." },
  "comprare-casa": { slug: "pacchetto-casa-sicura", perche: "I due controlli che contano, insieme: di chi è la casa e se ci sono ipoteche o pignoramenti." },
  impresa: { slug: "pacchetto-impresa", perche: "Per controllare una srl o una spa prima di lavorarci: storia, ultimo bilancio e protesti dell'amministratore." },
};
if (PACCHETTI_ATTIVI) for (const s of SITUAZIONI) if (PACCHETTO_PER[s.id]) s.passi.unshift(PACCHETTO_PER[s.id]);

const slug = new Set(DOCUMENTI_ONLINE.map((d) => d.slug));
const mancanti = SITUAZIONI.flatMap((s) => s.passi.filter((p) => !slug.has(p.slug)).map((p) => `${s.id}: ${p.slug}`));
if (mancanti.length) throw new Error(`guida-documenti: documento inesistente (${mancanti.join(", ")})`);
