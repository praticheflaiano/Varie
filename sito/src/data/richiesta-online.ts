/**
 * Scelte della pagina /richiesta ("Fallo online" della home e di /prenota). Richiesta di Antonio del 23/12/2026:
 * chi vuole una pratica che ha già il suo percorso online (NASpI, dimissioni, successione…) deve andare lì e mandare subito
 * la domanda, non finire nel modulo generico ad aspettare un operatore.
 * Un servizio nuovo con un modulo suo: aggiungerlo a SUBITO e toglierlo da SCRIVICI.
 * Nessun prezzo qui (solo "gratis" dove lo dice /prezzi).
 */
import { ACQUISTI_ONLINE_ATTIVI, BOOKING, DOCUMENTI_ONLINE_ATTIVO } from "~/consts";

export interface Scelta { id: string; nome: string; testo: string; href: string }

/** Pratiche con il loro percorso online: si apre la pagina del servizio, già sul punto giusto. */
export const SUBITO: Scelta[] = [
  { id: "naspi", nome: "Domanda di disoccupazione (NASpI)", testo: "Compili il modulo e carichi i documenti. La domanda è gratis, senza SPID.", href: "/naspi#richiesta-online" },
  { id: "anticipo-naspi", nome: "Anticipo NASpI", testo: "Per chi prende la NASpI e apre un'attività: compili il modulo e carichi la partita IVA. Gratis.", href: "/anticipo-naspi#richiesta-anticipo" },
  { id: "dimissioni", nome: "Dimissioni", testo: "Compili il mandato, paghi con carta e le inviamo noi. Anche senza SPID.", href: "/dimissioni-online#mandato" },
  { id: "successione", nome: "Successione", testo: "Rispondi a poche domande e vedi subito se serve, entro quando e con quali documenti.", href: "/successioni#verifica" },
  ...(DOCUMENTI_ONLINE_ATTIVO ? [{ id: "documenti", nome: "Visure e certificati", testo: "Catasto, ipoteche, PRA, Camera di Commercio: ordini e ricevi il PDF.", href: "/documenti-online" }] : []),
  { id: "stima-pensione", nome: "Calcolo della pensione", testo: "Carichi l'estratto conto INPS e ti diciamo quando e con quanto puoi uscire.", href: "/stima-pensione" },
  { id: "assegno-unico", nome: "Assegno Unico", testo: "Domanda o variazione. Si parte da WhatsApp: ci mandi i documenti dal telefono.", href: ACQUISTI_ONLINE_ATTIVI ? "/assegno-unico#online" : "/assegno-unico#da-casa" },
  { id: "730", nome: "Modello 730", testo: "Si parte da WhatsApp: ci mandi le spese dal telefono e controlliamo ogni detrazione.", href: "/730#da-casa" },
  { id: "siisl", nome: "SIISL dopo la NASpI", testo: "Curriculum e Patto di attivazione digitale: lo compiliamo noi.", href: ACQUISTI_ONLINE_ATTIVI ? "/siisl#online" : "/siisl" },
];

/** Pratiche che si fanno solo o soprattutto in ufficio: qui non si raccoglie una richiesta che poi non parte. */
export const IN_UFFICIO: Scelta[] = [
  { id: "isee", nome: "ISEE", testo: "Scegli giorno e ora", href: BOOKING.isee2027 },
  { id: "red", nome: "RED e INVCIV", testo: "Cosa portare e come prenotare", href: "/red-invciv" },
  { id: "adi", nome: "Assegno di Inclusione e SFL", testo: "Requisiti e documenti", href: "/adi-sfl" },
];

/** Tutto il resto: modulo generico, con l'argomento già scritto nel messaggio. La chiave è anche lo slug della pagina servizio
 *  (`/richiesta?servizio=<chiave>` dal pulsante "Fai tutto online" di ServiceLanding). */
export const SCRIVICI: Record<string, { nome: string; elenco?: boolean }> = {
  pensioni: { nome: "Domanda di pensione", elenco: true },
  "invalidita-104": { nome: "Invalidità e legge 104", elenco: true },
  "colf-badanti": { nome: "Colf e badanti", elenco: true },
  "contratti-affitto": { nome: "Contratto d'affitto", elenco: true },
  "imu-tari": { nome: "IMU e TARI", elenco: true },
  "cartelle-rateizzazione": { nome: "Cartelle e rate", elenco: true },
  "luce-gas": { nome: "Luce e gas", elenco: true },
  "bollo-auto": { nome: "Esenzione bollo auto", elenco: true },
  tessera: { nome: "Tessera", elenco: true },
  "adi-sfl": { nome: "Assegno di Inclusione e SFL" },
  "bonus-famiglia": { nome: "Bonus famiglia" },
  caregiver: { nome: "Caregiver familiare" },
  cude: { nome: "Contrassegno CUDE" },
  "disability-card": { nome: "Disability Card" },
  "raccomandata-send": { nome: "Raccomandata SEND" },
  "red-invciv": { nome: "RED e INVCIV" },
  siisl: { nome: "SIISL" },
  altro: { nome: "Un'altra cosa", elenco: true },
};
