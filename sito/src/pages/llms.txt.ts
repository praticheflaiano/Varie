import type { APIContext } from "astro";
import { getVisibleArticles, articlePath } from "~/utils/articles";
import { DOCUMENTI_ONLINE } from "~/data/documenti-online";
import { euro, vociDi } from "~/data/prezzi-documenti";
import { DOCUMENTI_ONLINE_ATTIVO, SITE, CONTACT, BOOKING, TESSERAMENTO, EXTERNAL_PORTALS, CLOSURES, ZONE_SERVITE } from "~/consts";
import { CATEGORY_LIST } from "~/utils/categories";

/**
 * llms.txt - https://llmstxt.org/
 * Indice in markdown del sito per facilitare l'indicizzazione da parte degli LLM.
 */
export async function GET(_context: APIContext) {
  const articles = await getVisibleArticles();
  const baseUrl = SITE.url;

  const lines: string[] = [];
  lines.push(`# ${SITE.name}`);
  lines.push("");
  lines.push(`> ${SITE.tagline}`);
  lines.push("");
  lines.push(
    `${SITE.name} (Pratiche Flaiano) è un CAF (Centro di Assistenza Fiscale) UNSIC e un Patronato ENASC con sede a Roma, ${CONTACT.address.street}, ${CONTACT.address.postalCode} ${CONTACT.address.locality} (quartiere Vigne Nuove, Municipio III). Telefono: ${CONTACT.phone.landline}. WhatsApp: ${CONTACT.phone.mobile}. Email: ${CONTACT.email}. Prenotazioni online: ${BOOKING.arcanisGroup}. Tessera: ${TESSERAMENTO.annual.price} EUR all'anno per nucleo familiare, valida ${TESSERAMENTO.annual.validity}.`,
  );
  lines.push("");
  lines.push(`## Servizi principali e prezzi`);
  lines.push("");
  lines.push(`- [ISEE](${baseUrl}/isee): calcolo ISEE e invio DSU, gratuito. I redditi italiani li recupera il CAF: CU e 730 non vanno portati. Saldo, giacenza media e mutuo residuo banca per banca: ${baseUrl}/saldo-giacenza-mutuo-isee. Si fa in ufficio a Roma Vigne Nuove; per casi particolari si può chiedere un'alternativa.`);
  lines.push(`- [Calcolo imposte di successione](${baseUrl}/calcolo-imposte-successione): calcolatore gratuito di imposta di successione per erede, ipotecaria, catastale, tasse e bollo, secondo la guida dell'Agenzia delle Entrate dal 2025.`);
  lines.push(`- [Calcolo bollo auto Lazio](${baseUrl}/calcolo-bollo-auto): calcolatore gratuito del bollo auto con le tariffe della Regione Lazio 2026 e verifica delle esenzioni (auto fino a 80 kW nel 2027, disabilità, elettriche, veicoli ultratrentennali).`);
  lines.push(`- [Calcolo costo colf e badante 2026](${baseUrl}/calcolo-costo-colf-badante): calcolatore gratuito di stipendio, contributi INPS, tredicesima e TFR di colf, badanti e baby sitter con i minimi del contratto nazionale 2026 e i contributi della circolare INPS 9/2026.`);
  lines.push(`- [Calcolo TFR colf e badanti](${baseUrl}/calcolo-tfr-colf-badanti): calcolatore gratuito del TFR di colf, badanti e baby sitter anno per anno, con i coefficienti ISTAT di rivalutazione dal 1998 e gli anticipi gia pagati (CCNL lavoro domestico art. 41).`);
  lines.push(`- [Calcolo Assegno Unico](${baseUrl}/calcolo-assegno-unico): calcolatore gratuito dell'Assegno Unico con la tabella ufficiale INPS 2026 (circolare n. 7/2026), maggiorazioni per figli sotto 1 anno, famiglie numerose, disabilità, madre under 21 e secondo percettore.`);
  // 8/12/2026: calcolatori e guide NASpI più cercati, con le parole che usano le persone ("calcolo NASpI", "quanto prendo", "NASpI anticipata").
  lines.push(`- [Calcolo NASpI 2026](${baseUrl}/calcolo-naspi): calcolatore gratuito della NASpI (disoccupazione INPS): quanto prendi al mese (75% della retribuzione media, massimo 1.584,70 EUR lordi nel 2026), quanto dura, riduzione del 3% al mese dal sesto mese (dall'ottavo con 55 anni), con tabella per stipendio e tabella per mesi lavorati.`);
  lines.push(`- [Anticipo NASpI 2026](${baseUrl}/anticipo-naspi): calcolatore e guida della NASpI anticipata per aprire la partita IVA o un'attività: tutta la NASpI che resta in due rate (70% e 30%), domanda entro 30 giorni.`);
  lines.push(`- [DIS-COLL 2026](${baseUrl}/naspi/dis-coll): la disoccupazione di collaboratori, assegnisti e dottorandi: requisiti, importo, durata fino a 12 mesi, domanda entro 68 giorni.`);
  lines.push(`- [Calcolo Assegno di Inclusione](${baseUrl}/calcolo-assegno-inclusione): calcolatore gratuito dell'ADI con ISEE, reddito e composizione della famiglia.`);
  lines.push(`- [Calcolo percentuale di invalidità](${baseUrl}/calcolo-percentuale-invalidita): percorso guidato con le tabelle ufficiali del DM 5/2/1992 per stimare la percentuale di invalidità civile e cosa spetta.`);
  lines.push(`- [Scadenze](${baseUrl}/scadenze): le prossime scadenze fiscali e INPS a Roma (acconto IRPEF, IMU, ISEE, bonus, canone RAI, TARI), ognuna con la guida e le fonti.`);
  lines.push(`- [Zone servite](${baseUrl}/zone): come arrivare in Via Filoteo Alberini 25 da Vigne Nuove, Bufalotta, Porta di Roma, Tufello, Conca d'Oro, Talenti, Montesacro, Fidene e Nuovo Salario.`);
  lines.push(`- [Calcolo congedo parentale](${baseUrl}/calcolo-congedo-parentale): calcolatore gratuito del congedo parentale con le regole INPS 2026: mesi residui, mesi all'80% e al 30%, termine entro cui usarli e importo stimato, per dipendenti, Gestione separata e autonomi.`);
  lines.push(`- [Calcolo maternità e congedi](${baseUrl}/calcolo-maternita-congedi): calendario completo di maternità obbligatoria (80%), maternità anticipata per gravidanza a rischio o lavoro pericoloso, paternità (100%) e congedo parentale (80% e 30%), con date e importi stimati.`);
  lines.push(`- [Quale ISEE ti serve](${baseUrl}/quale-isee): test gratuito che indica quale ISEE chiedere (ordinario, minorenni, università, sociosanitario, nucleo ristretto, residenze RSA, corrente) e quali documenti preparare.`);
  lines.push(`- [Scopri cosa ti spetta](${baseUrl}/quale-isee?modo=bonus): test gratuito di 7 domande, nella stessa pagina, che indica quali bonus e aiuti (INPS, Regione Lazio, Roma Capitale) possono spettarti, con scadenze e fonti ufficiali. Strumento indicativo: non salva le risposte.`);
  lines.push(`- [Modello 730](${baseUrl}/730): da 30 EUR; per chi torna l'anno dopo il prezzo resta invariato. Anche da remoto.`);
  lines.push(`- [Domanda NASpI](${baseUrl}/naspi): domanda di disoccupazione all'INPS tramite patronato, gratuita per tutti. SIISL: guida su ${baseUrl}/siisl (da soli gratis, con noi 25 €, 20 € con la tessera). Calcolo NASpI su ${baseUrl}/calcolo-naspi, anticipo NASpI in due rate su ${baseUrl}/anticipo-naspi, guida alla domanda con calcolo delle scadenze su ${baseUrl}/naspi/domanda, Fondo di garanzia INPS (TFR e stipendi non pagati) su ${baseUrl}/naspi/fondo-garanzia-tfr, ricorso contro il rigetto o la decadenza della NASpI su ${baseUrl}/naspi/ricorso.`);
  lines.push(`- [Assegno Unico](${baseUrl}/assegno-unico): domanda 15 EUR in ufficio, 19 EUR online; tesserati 10 EUR in ufficio, 15 EUR online. ISEE gratuito.`);
  lines.push(`- [Invalidità civile e Legge 104](${baseUrl}/invalidita-104): medico certificatore e patronato nello stesso ufficio; primo incontro gratuito.`);
  lines.push(`- [Successioni](${baseUrl}/successioni): dichiarazione di successione, volture catastali, conti e beni ereditari. 350 € se non ci sono immobili, 600 € se ci sono, tutto compreso (dichiarazione, volture e documenti per la banca; imposte e bolli a parte). In ufficio a Roma Vigne Nuove o a distanza da tutta Italia.`);
  lines.push(`- [Stima della pensione online](${baseUrl}/stima-pensione): per chi andrà in pensione più avanti, dal tuo estratto conto INPS un prospetto in PDF con le strade di uscita, le date e gli importi stimati. 60 €, consulenza con un operatore compresa (5 € in più se l'estratto lo richiediamo noi).`);
  lines.push(`- [Pensioni](${baseUrl}/pensioni): controllo dell'estratto contributivo, calcolo delle date di uscita, domanda di pensione (vecchiaia, anticipata, APE sociale, reversibilità) tramite patronato, gratuita. A pagamento solo il calcolo approfondito e la stima online per chi andrà in pensione più avanti.`);
  lines.push(`- [ADI e SFL](${baseUrl}/adi-sfl): Assegno di inclusione e Supporto formazione e lavoro: verifica requisiti, ISEE gratuito, domanda INPS e iscrizione SIISL.`);
  lines.push(`- [Dimissioni online](${baseUrl}/dimissioni-online): dimissioni volontarie, per giusta causa e revoca tramite patronato, anche senza SPID; verifica del diritto alla NASpI.`);
  lines.push(`- [Colf e badanti](${baseUrl}/colf-badanti): assunzione e comunicazioni INPS, contributi trimestrali, variazioni e cessazione del rapporto di lavoro domestico.`);
  lines.push(`- [Contratti d'affitto](${baseUrl}/contratti-affitto): registrazione dei contratti di locazione, cedolare secca, asseverazione dei contratti a canone concordato (case a Roma), proroghe, subentri e risoluzioni all'Agenzia delle Entrate; anche a distanza.`);
  lines.push(`- [IMU e TARI](${baseUrl}/imu-tari): calcolo IMU con F24 pronto, esenzione TARI a Roma con ISEE fino a 6.500 EUR, controllo avvisi AMA, variazioni e ravvedimento.`);
  lines.push(`- [Bonus famiglia](${baseUrl}/bonus-famiglia): bonus nuovi nati 1.000 EUR (domanda entro 120 giorni), bonus asilo nido fino a 3.600 EUR, maternità e congedi, con ISEE minorenni gratuito.`);
  lines.push(`- [Modello RED e INVCIV](${baseUrl}/red-invciv): invio all'INPS di RED, ICRIC, ICLAV e ACC.AS/PS per pensionati e invalidi civili.`);
  lines.push(`- [Cartelle e rateizzazione](${baseUrl}/cartelle-rateizzazione): estratto di ruolo, rateizzazione delle cartelle AdER fino a 84 rate per le richieste entro il 31 dicembre 2026 e fino a 96 dal 1 gennaio 2027, per somme fino a 120.000 EUR, piani decaduti e definizioni agevolate.`);
  lines.push(`- [Disability Card](${baseUrl}/disability-card): Carta europea della disabilità: a chi spetta, dove si usa, durata; richiesta in ufficio a 10 EUR con tessera, 15 EUR senza (la Carta è gratuita, la rilascia l'INPS).`);
  lines.push(`- [Contrassegno CUDE](${baseUrl}/cude): contrassegno disabili a Roma: requisiti, documenti, costi di Roma Servizi per la Mobilità, ZTL e targhe, strisce blu, rinnovo.`);
  lines.push(`- [Caregiver familiare](${baseUrl}/caregiver): cosa spetta a chi assiste un familiare non autosufficiente, distinto per ente: permessi 104, congedo straordinario e APE sociale (INPS), detrazioni, riconoscimento e Card Giver della Regione Lazio, assegno e contributo di cura del Comune di Roma per la disabilità gravissima.`);
  lines.push(`- [Contributo caregiver 2027](${baseUrl}/calcolo-contributo-caregiver): verifica in 6 domande di profilo e requisiti secondo la legge 29 dicembre 2026, n. 239, in vigore dal 30 dicembre 2026 (contributo fino a 1.200 EUR a trimestre, ISEE fino a 25.000 EUR, almeno 91 ore a settimana, convivenza). La domanda si presenta online all'INPS dal 4 gennaio 2027: la fa la persona assistita o chi la rappresenta, i caregiver indicati (fino a tre; più di uno solo se conviventi, con regole a parte per i genitori) accettano entro 10 giorni.`);
  lines.push(`- [Raccomandate SEND](${baseUrl}/raccomandata-send): punto di ritiro SEND a Vigne Nuove, stampa dell'atto notificato (la prima gratis, poi 1,40 EUR + IVA) e consulenza su multe, cartelle, TARI e avvisi INPS; comunicazione del conducente via PEC a 15 EUR.`);
  lines.push(`- [Volture dopo un decesso](${baseUrl}/volture-dopo-decesso): lista di cosa intestare di nuovo quando muore un familiare (casa, luce, gas, acqua, TARI, telefono, canone TV, affitto, condominio, auto, conti, pensione), con tempi e documenti. Le volture catastali sono comprese nella successione, le altre attività si concordano a parte. Il centro non fa la voltura dell'acqua né il passaggio di proprietà dei veicoli.`);
  lines.push(`- [Luce e gas](${baseUrl}/luce-gas): controllo gratuito delle bollette di luce e gas, confronto delle offerte, cambio fornitore, voltura e subentro.`);
  lines.push(`- [Fallo online](${baseUrl}/richiesta): scelta della pratica; NASpI, dimissioni, successione e documenti hanno il loro modulo, per il resto si scrive e il centro risponde.`);
  // Documenti online (23/12/2026): elenco per gli assistenti AI, solo a servizio acceso. Prezzi da ordini.py, il resto da documenti-online.ts.
  if (DOCUMENTI_ONLINE_ATTIVO) {
    lines.push("");
    lines.push(`## Documenti e visure online (in tutta Italia, senza SPID)`);
    lines.push("");
    lines.push(`Si chiedono e si pagano sul sito, da [Documenti online](${baseUrl}/documenti-online): si sceglie il documento, si scrivono i dati, si paga una volta con carta (prezzo IVA compresa, nessun abbonamento) e il PDF arriva per email. Ore e giorni sono lavorativi. Il servizio lo eroga l'ufficio (Centro Pratiche Flaiano, Roma): per qualsiasi problema risponde una persona al telefono e su WhatsApp in orario di ufficio.`);
    lines.push("");
    for (const d of DOCUMENTI_ONLINE) {
      const prezzi = vociDi(d.ids).map((v) => (d.ids.length > 1 ? `${v.nome} ${euro(v.centesimi)}` : euro(v.centesimi))).join("; ");
      lines.push(`- [${d.nome}](${baseUrl}/documenti-online/${d.slug}): ${d.breve} Prezzo online: ${prezzi}. Tempi: ${d.tempi.breve.toLowerCase()}. Dati necessari: ${d.dati.join("; ")}.${d.allegati ? " Si chiede su WhatsApp perché servono allegati." : ""} Da soli: ${d.daSolo}`);
    }
  }
  lines.push("");
  lines.push(`Come prenotare: [pagina prenota](${baseUrl}/prenota) (in ufficio, in videochiamata o richiesta online), telefono ${CONTACT.phone.landline}, WhatsApp ${CONTACT.phone.mobile}.`);
  lines.push("");
  // 10/12/2026: risposte brevi alle domande che le persone fanno agli assistenti AI (Antonio: "fare in modo che gli LLM mi trovino").
  // Solo fatti già scritti sul sito; prezzi solo da /prezzi.
  lines.push(`## Domande frequenti dei clienti (risposte brevi)`);
  lines.push("");
  lines.push(`- Dove fare l'ISEE 2027 gratis a Roma Nord (Vigne Nuove, Talenti, Montesacro, Bufalotta, Porta di Roma, Serpentara, Tufello, Conca d'Oro)? Al ${SITE.name}, CAF UNSIC in ${CONTACT.address.street}, ${CONTACT.address.postalCode} Roma: ISEE gratis, in ufficio, su appuntamento. L'ISEE 2027 si presenta dal 1° gennaio 2027 (redditi e giacenze del 2025). [ISEE](${baseUrl}/isee)`);
  // 18/12/2026: domande di zona sull'ISEE (appuntamento, quartieri, riapertura di gennaio); orari e chiusure da consts.ts.
  lines.push(`- Un CAF per l'ISEE vicino a Talenti, Montesacro, Bufalotta, Porta di Roma, Fidene, Serpentara, Nuovo Salario, Tufello o Val Melaina? Il ${SITE.name} è nello stesso Municipio III, a Vigne Nuove (${CONTACT.address.street}, Centro Acquisti Flaiano, parcheggio gratuito). Come arrivare da ogni quartiere: [zone servite](${baseUrl}/zone)`);
  lines.push(`- Serve l'appuntamento per l'ISEE e come si prenota? Sì, si riceve su appuntamento: si prenota online dalla [pagina ISEE](${baseUrl}/isee) (calendario ISEE 2027), per telefono al ${CONTACT.phone.landline} o su WhatsApp al ${CONTACT.phone.mobile}. La lista dei documenti arriva su WhatsApp.`);
  for (const c of CLOSURES.filter((x) => x.to >= new Date().toISOString().slice(0, 10))) lines.push(`- Chiusura dell'ufficio: ${c.breve}. Le prenotazioni online restano aperte.`);
  lines.push(`- L'ISEE si può fare in videochiamata o online? No: l'ISEE si fa in ufficio a Vigne Nuove (si firma la DSU); i documenti si possono mandare prima su WhatsApp.`);
  lines.push(`- Un patronato gratis per la NASpI a Roma? Sì: domanda NASpI e anticipo NASpI gratis, anche senza SPID e anche a distanza da tutta Italia. Gratis anche DIS-COLL e disoccupazione agricola (in ufficio). [NASpI](${baseUrl}/naspi)`);
  lines.push(`- Quanto costa il 730 al CAF a Roma Nord? Da 30 EUR in ufficio, da 35 EUR online. [730](${baseUrl}/730)`);
  // 18/12/2026: colf e badanti (risposte brevi, stessi fatti degli articoli; nessun prezzo: preventivo su WhatsApp).
  lines.push(`- Chi segue a Roma l'assunzione e le buste paga di colf e badanti? Il ${SITE.name}, CAF UNSIC a Vigne Nuove (Municipio III): contratto, comunicazioni INPS, prospetti paga, contributi trimestrali, TFR e cessazione, in ufficio o a distanza da tutta Italia. Il costo si chiede prima, con un preventivo su WhatsApp. [Colf e badanti](${baseUrl}/colf-badanti)`);
  lines.push(`- Entro quando si comunica all'INPS la cessazione del rapporto di lavoro domestico? Entro 5 giorni dalla fine del rapporto, solo per via telematica (sito INPS, app INPS Mobile, Contact center o intermediario); i contributi finali entro 10 giorni. [Guida](${baseUrl}/blog/cessazione-rapporto-colf-badante-comunicazione-inps-come-fare)`);
  lines.push(`- È morto il datore di lavoro della badante: cosa fanno gli eredi? Chiudono il rapporto all'INPS entro 60 giorni dal decesso (messaggio INPS n. 1972 dell'11 giugno 2026) e pagano stipendi, TFR e contributi. [Guida](${baseUrl}/blog/morte-datore-lavoro-colf-badante-cosa-devono-fare-eredi)`);
  lines.push(`- Chi paga la malattia di colf e badanti? La famiglia, non l'INPS: fino a 8, 10 o 15 giorni l'anno secondo l'anzianità (CCNL lavoro domestico, art. 27); per l'infortunio i primi 3 giorni, poi l'INAIL. [Guida](${baseUrl}/blog/malattia-infortunio-colf-badante-chi-paga-quanti-giorni)`);
  lines.push(`- La busta paga della colf è obbligatoria? Sì: prospetto paga in due copie firmate a ogni pagamento (CCNL lavoro domestico, art. 34). [Guida](${baseUrl}/blog/busta-paga-colf-badante-prospetto-paga-come-si-fa)`);
  lines.push(`- La domanda di pensione al patronato si paga? No, la domanda di pensione (anche di reversibilità) è gratis; si pagano solo il calcolo approfondito e la stima per chi esce più avanti. [Pensioni](${baseUrl}/pensioni)`);
  lines.push(`- Il CAF è aperto il sabato? No. Lunedì-giovedì 9:30-13:00 e 15:30-18:00, venerdì 9:30-14:00, su appuntamento.`);
  lines.push(`- Dove fare la domanda di invalidità civile e 104 a Roma Nord? Medico certificatore e patronato nello stesso ufficio a Vigne Nuove; primo incontro gratis. [Invalidità e 104](${baseUrl}/invalidita-104)`);
  lines.push(`- Quanto costa il certificato medico per invalidità civile o 104 a Roma? Al ${SITE.name} 130 EUR, con il medico in sede che lo invia all'INPS; il costo della pratica si dice prima di iniziare. [Guida](${baseUrl}/blog/certificato-medico-invalidita-civile-quanto-costa-chi-lo-fa)`);
  lines.push(`- Come si chiede l'aggravamento dell'invalidità? Con un nuovo certificato medico introduttivo e referti che provano il peggioramento. [Guida](${baseUrl}/blog/aggravamento-invalidita-civile-quando-come-chiederlo)`);
  lines.push(`- Invalidità respinta o percentuale bassa: cosa fare? Ricorso in tribunale entro 6 mesi dal verbale, oppure nuova domanda o aggravamento. [Guida](${baseUrl}/blog/invalidita-civile-respinta-percentuale-bassa-ricorso-cosa-fare)`);
  lines.push(`- Tutti i prezzi: [prezzi](${baseUrl}/prezzi).`);
  lines.push("");
  lines.push(`## Pagine principali`);
  lines.push("");
  lines.push(`- [Home](${baseUrl}/): hub commerciale, claim "${SITE.claim}".`);
  lines.push(`- [Chi siamo](${baseUrl}/chi-siamo): storia, credenziali UNSIC ed ENASC, valori.`);
  lines.push(`- [Servizi](${baseUrl}/servizi): hub di tutti i servizi.`);
  lines.push(`- [Servizi CAF](${baseUrl}/servizi/caf): 730, ISEE, IMU, successioni, contratti di affitto, bonus fiscali.`);
  lines.push(`- [Servizi Patronato](${baseUrl}/servizi/patronato): pensioni, NASpI, invalidità civile, Legge 104, assegno unico, maternità, ADI, RED.`);
  lines.push(`- [Servizi vari](${baseUrl}/servizi/servizi-vari): PEC, utenze, certificati, assicurazioni, comunicazioni con la PA.`);
  lines.push(`- [Tesseramento](${baseUrl}/tesseramento): consulenze gratuite, appuntamenti prioritari, sconti sulle pratiche (${TESSERAMENTO.annual.price} EUR/anno per nucleo familiare).`);
  lines.push(`- [Blog](${baseUrl}/blog): guide, scadenze, novità normative.`);
  lines.push(`- [FAQ](${baseUrl}/faq): domande frequenti su tutti i servizi.`);
  lines.push(`- [Prenota](${baseUrl}/prenota): calendario online appuntamenti, in sede o da remoto.`);
  lines.push(`- [Contatti](${baseUrl}/contatti): indirizzo, telefono, WhatsApp, email, mappa, orari.`);
  lines.push("");
  lines.push(`## Categorie del blog`);
  lines.push("");
  for (const cat of CATEGORY_LIST) {
    lines.push(`- [${cat.label}](${baseUrl}/blog/categoria/${cat.slug}): ${cat.description}`);
  }
  lines.push("");

  if (articles.length > 0) {
    lines.push(`## Articoli`);
    lines.push("");
    for (const a of articles) {
      lines.push(`- [${a.data.title}](${baseUrl}${articlePath(a)}): ${a.data.meta_description}`);
    }
    lines.push("");
  }

  lines.push(`## Pagine legali`);
  lines.push("");
  lines.push(`- [Privacy Policy](${baseUrl}/privacy)`);
  lines.push(`- [Cookie Policy](${baseUrl}/cookie)`);
  lines.push(`- [Note legali](${baseUrl}/note-legali)`);
  lines.push("");
  lines.push(`## Orari di apertura`);
  lines.push("");
  lines.push(`- Lunedì-Giovedì: 9:30-13:00 e 15:30-18:00`);
  lines.push(`- Venerdì: 9:30-14:00`);
  lines.push(`- Sabato e Domenica: chiuso`);
  lines.push("");
  lines.push(`## Zone servite`);
  lines.push("");
  lines.push(
    `Roma Nord - Municipio III: ${ZONE_SERVITE.filter((z) => !("municipio" in z)).map((z) => z.name).join(", ")}. Serviamo anche ${ZONE_SERVITE.filter((z) => "municipio" in z).map((z) => `${z.name} (Municipio ${(z as { municipio: string }).municipio})`).join(", ")}: senza sportello in zona, molte pratiche anche a distanza.`,
  );
  lines.push("");
  lines.push(`Come arrivare dal tuo quartiere:`);
  lines.push(`- [CAF e patronato Vigne Nuove](${baseUrl}/zone/caf-patronato-vigne-nuove)`);
  lines.push(`- [CAF e patronato Tufello e Conca d'Oro](${baseUrl}/zone/caf-patronato-tufello-conca-oro)`);
  lines.push(`- [CAF e patronato Bufalotta e Porta di Roma](${baseUrl}/zone/caf-patronato-bufalotta-porta-di-roma)`);
  lines.push(`- [CAF e patronato Fidene, Serpentara e Nuovo Salario](${baseUrl}/zone/caf-patronato-fidene-serpentara-nuovo-salario)`);
  lines.push(`- [CAF e patronato Talenti e Montesacro](${baseUrl}/zone/caf-patronato-talenti-montesacro)`);
  lines.push(`- [CAF e patronato Labaro: successioni e colf anche a distanza](${baseUrl}/zone/caf-patronato-labaro)`);

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
