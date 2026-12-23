// Voci della pagina /volture-dopo-decesso (23/12/2026). Decisioni di Antonio (23/12/2026): nella successione sono comprese solo dichiarazione, volture catastali e carte per la banca;
// le altre attività si verificano e si concordano a parte (`chi: "parte"`); acqua e veicoli l'ufficio non li fa.
// Fonti verificate il 23/12/2026: ARERA (atlante per il consumatore, voltura luce, gas e acqua), AMA (Ta.Ri., attivazione e cessazione),
// ACI (passaggio di proprietà per successione), Agenzia delle Entrate (canone TV, modello RLI, guida affitti), codice civile artt. 476 e 1130.
// Prezzi: solo quelli di /prezzi; per le altre voci "ti diciamo il costo prima".
export interface Voce { id: string; chip: string; t: string; noi: boolean; chi: "successione" | "patronato" | "parte" | "tu"; quando: string; cosa: string; serve: string[]; link?: [string, string] }

export const CHI: Record<Voce["chi"], string> = { successione: "Compresa nella successione", patronato: "Gratis con il patronato", parte: "Possiamo farla noi, a parte", tu: "Lo fai tu" };

export const VOCI: Voce[] = [
  { id: "casa", chip: "Casa, box o terreno", t: "Casa: voltura al Catasto", noi: true, chi: "successione", quando: "Con la successione, entro 12 mesi dal decesso",
    cosa: "La casa passa a nome degli eredi con la dichiarazione di successione. La voltura si chiede nella stessa pratica: poi controlliamo che sia andata a buon fine.",
    serve: ["Documenti e codici fiscali degli eredi", "Indirizzo degli immobili: le visure le facciamo noi"], link: ["/successioni#verifica", "Ti serve la successione?"] },
  { id: "luce", chip: "Luce", t: "Luce: voltura", noi: true, chi: "parte", quando: "Appena sai chi resta nella casa",
    cosa: "La fornitura continua e cambia solo l'intestatario. Si chiede al venditore attuale, o a uno nuovo se vuoi cambiare. Con il mercato libero il costo dipende dal contratto.",
    serve: ["Una bolletta recente", "Documento e codice fiscale di chi si intesta la luce", "Un titolo sulla casa: basta l'autocertificazione", "IBAN, se vuoi l'addebito sul conto"], link: ["/luce-gas", "Il nostro servizio luce e gas"] },
  { id: "gas", chip: "Gas", t: "Gas: voltura", noi: true, chi: "parte", quando: "Insieme alla luce",
    cosa: "Funziona come per la luce. Il costo dipende dal contratto, e in più c'è il contributo del distributore, che cambia da zona a zona.",
    serve: ["Una bolletta recente e la lettura del contatore", "Documento e codice fiscale di chi si intesta il gas", "IBAN, se vuoi l'addebito sul conto"], link: ["/luce-gas", "Il nostro servizio luce e gas"] },
  { id: "acqua", chip: "Acqua", t: "Acqua: voltura", noi: false, chi: "tu", quando: "Appena sai chi resta nella casa",
    cosa: "Questa non la facciamo noi. La chiedi al gestore dell'acqua: a Roma è Acea Ato 2, numero verde 800 130 331. Se l'intestatario è morto, la voltura è gratuita per l'erede o per chi risiede in quella casa. Il gestore può però chiederti di pagare l'ultima bolletta emessa prima della voltura. Se l'acqua è del condominio non devi fare niente: avvisa l'amministratore.",
    serve: ["Il numero dell'utenza, scritto in bolletta", "La lettura del contatore", "Il tuo documento e la data del decesso"] },
  { id: "tari", chip: "Tassa rifiuti (TARI)", t: "TARI: chiudere e riaprire", noi: true, chi: "parte", quando: "Entro 90 giorni dal cambio",
    cosa: "A Roma la posizione AMA non passa da sola all'erede. Va chiusa quella di chi è mancato e, se qualcuno usa la casa, aperta la nuova.",
    serve: ["L'ultimo avviso AMA", "Data del decesso", "Documento e codice fiscale di chi usa la casa", "Metri quadri e numero di persone"], link: ["/imu-tari", "IMU e TARI: il servizio"] },
  { id: "telefono", chip: "Telefono e internet", t: "Telefono e internet: cambio nome o chiusura", noi: true, chi: "parte", quando: "Prima della prossima bolletta",
    cosa: "Puoi tenere la linea e cambiare il nome, oppure chiuderla. Modulo e costi li decide l'operatore: li controlliamo prima di dirti se possiamo occuparcene.",
    serve: ["Una bolletta o il numero cliente", "Data del decesso", "Documento di chi subentra"] },
  { id: "tv", chip: "Canone TV", t: "Canone TV: evitare di pagarlo due volte", noi: true, chi: "parte", quando: "Se la luce resta a nome di chi è mancato",
    cosa: "Il canone arriva con la bolletta della luce. L'erede può dichiarare all'Agenzia delle Entrate che in quella casa non c'è più la TV, oppure che il canone si paga già su un'altra utenza. La dichiarazione che non c'è la TV vale un anno: per il 2027 va mandata entro il 31 gennaio 2027.",
    serve: ["Codice fiscale di chi è mancato", "La bolletta della luce", "Il documento dell'erede"], link: ["/blog/canone-rai-2027-esenzione-over-75-non-detenzione", "Canone RAI: chi non lo paga"] },
  { id: "affitto", chip: "Contratto d'affitto", t: "Affitto: cambio nome nel contratto", noi: true, chi: "parte", quando: "Appena possibile",
    cosa: "Vale se chi è mancato affittava casa a qualcuno e anche se era in affitto. Nel primo caso il contratto passa agli eredi. Nel secondo può subentrare chi viveva con lui, come il coniuge o un figlio convivente. Si comunica il nuovo nome all'Agenzia delle Entrate con il modello RLI. Su questa comunicazione non si pagano imposte.",
    serve: ["Contratto e ricevuta di registrazione", "Data del decesso", "Documenti di chi subentra"], link: ["/contratti-affitto", "Contratti d'affitto: il servizio"] },
  { id: "condominio", chip: "Condominio", t: "Condominio: avvisare l'amministratore", noi: true, chi: "parte", quando: "Entro 60 giorni dalla variazione",
    cosa: "L'amministratore tiene un registro con i nomi dei proprietari. La variazione va comunicata per iscritto: possiamo prepararti la lettera.",
    serve: ["Nome e contatti dell'amministratore", "Dati degli eredi e della casa"] },
  { id: "auto", chip: "Auto o moto", t: "Auto e moto: passaggio agli eredi", noi: false, chi: "tu", quando: "Prima di rimettere il veicolo in strada",
    cosa: "Questa non la facciamo noi. Si va a uno sportello del PRA, con appuntamento prenotato online. Lì firma e registrazione si fanno insieme. Se la firma viene autenticata altrove, hai 60 giorni per registrare: dopo si pagano sanzione e interessi sull'imposta provinciale. Oltre all'imposta provinciale (IPT) ci sono 27 € di emolumenti ACI, 10,20 € di diritti e i bolli (32 € e 16 €). Chiama anche l'assicurazione prima di guidare.",
    serve: ["Targa e libretto o Documento Unico", "Documenti e codici fiscali di tutti gli eredi", "Dichiarazione che attesta chi sono gli eredi", "Copia del testamento, se c'è"] },
  { id: "banca", chip: "Conto o libretto", t: "Banca e Poste: sbloccare i conti", noi: true, chi: "successione", quando: "Avvisa subito la banca",
    cosa: "La banca blocca il conto e chiede la successione o la dichiarazione di esonero. Prepariamo noi le carte, poi gli eredi firmano in filiale.",
    serve: ["Nome della banca o dell'ufficio postale", "Documenti degli eredi"], link: ["/blog/successione-solo-conto-corrente-esonero-banca", "C'è solo un conto: cosa serve"] },
  { id: "pensione", chip: "Pensione", t: "Pensione: reversibilità", noi: true, chi: "patronato", quando: "Presto: prima la chiedi, prima arriva",
    cosa: "Il coniuge e, in certi casi, i figli possono avere una parte della pensione. Se non ci sono, a volte spetta ai genitori o a fratelli e sorelle. La domanda all'INPS la presenta il nostro patronato ed è gratuita.",
    serve: ["Documento e codice fiscale di chi la chiede", "IBAN", "Dati della pensione di chi è mancato"], link: ["/blog/pensione-reversibilita-quanto-spetta-domanda", "A chi spetta e quanto"] },
  { id: "badante", chip: "Colf o badante", t: "Colf e badante: chiudere o cambiare il contratto", noi: true, chi: "parte", quando: "Presto, e comunque entro 60 giorni dal decesso se il datore di lavoro era chi è mancato",
    cosa: "Se il lavoro finisce, va comunicata all'INPS la fine del rapporto e si pagano le ultime paghe, il preavviso, i contributi e il TFR. Se la persona resta a lavorare, il rapporto va intestato a qualcun altro: scrivici prima e vediamo insieme come fare.",
    serve: ["Contratto e ultime buste paga", "Documento dell'erede", "Data dell'ultimo giorno di lavoro"], link: ["/blog/morte-datore-lavoro-colf-badante-cosa-devono-fare-eredi", "Cosa devono fare gli eredi"] },
];

export const FAQ = [
  { question: "Cosa bisogna volturare quando muore un familiare?", answer: "Di solito casa al Catasto, luce, gas, acqua e TARI. Poi, se c'erano, contratto d'affitto, telefono, auto e canone TV. Conti e pensione non si volturano, ma hanno pratiche loro." },
  { question: "Quali volture fate voi?", answer: "Nella successione sono comprese le <strong>volture catastali</strong> delle case. Luce, gas, TARI, telefono, affitto e le altre voci possiamo farle <strong>a parte</strong>: verifichiamo il tuo caso e concordiamo il costo prima. Non facciamo la voltura dell'<strong>acqua</strong> e il passaggio di <strong>auto e moto</strong>." },
  { question: "Quanto costano le volture dopo un decesso?", answer: "La voltura della casa è compresa nella successione con immobili, che costa <strong>600 €</strong> tutto compreso. Senza immobili la successione costa <strong>350 €</strong>. Imposte e bolli sono a parte. Luce, gas, TARI e le altre pratiche non sono comprese: si concordano a parte, con il costo detto prima. <a href='/prezzi'>Tutti i prezzi</a>." },
  { question: "Chi può chiedere la voltura di luce e gas?", answer: "Chi si intesta la fornitura, per esempio il coniuge o un figlio. Deve dimostrare, anche con un'autocertificazione, di avere un titolo sulla casa: proprietà, possesso o detenzione regolare." },
  { question: "Se ci sono bollette non pagate, le paga l'erede?", answer: "L'erede non è considerato estraneo al debito: il venditore può chiedergli le bollette arretrate di chi è mancato. Vale anche per chi viveva con lui in quella casa. Se i debiti sono tanti, parlane con noi prima di accettare l'eredità." },
  { question: "Voglio rinunciare all'eredità: posso fare le volture?", answer: "Aspetta e chiedi prima. Alcuni atti possono valere come accettazione dell'eredità (art. 476 del codice civile), e dopo non si può più rinunciare. <a href='/blog/rinuncia-eredita-come-si-fa-costi-tempi'>Rinuncia all'eredità: come si fa</a>." },
  { question: "Si può fare tutto a distanza?", answer: "La successione sì, da tutta Italia. Per le altre pratiche scrivici su WhatsApp: ti diciamo quali si fanno a distanza e per quali conviene venire in ufficio." },
];

export const FONTI: [string, string][] = [
  ["ARERA, come si chiede la voltura della luce", "https://www.arera.it/atlante-per-il-consumatore/elettricita/il-contratto/voltura-e-subentro/come-si-richiede-la-voltura"],
  ["ARERA, costo della voltura della luce", "https://www.arera.it/atlante-per-il-consumatore/elettricita/il-contratto/voltura-e-subentro/quanto-costa-effettuare-una-voltura-o-un-subentro"],
  ["ARERA, costo della voltura del gas", "https://www.arera.it/atlante-per-il-consumatore/gas/il-contratto/voltura-e-subentro/quanto-costa-effettuare-una-voltura-o-un-subentro"],
  ["ARERA, bollette non pagate da chi c'era prima", "https://www.arera.it/atlante-per-il-consumatore/gas/il-contratto/voltura-e-subentro/il-venditore-puo-addebitare-la-morosita-del-precedente-intestatario-in-caso-di-subentro-o-di-voltura"],
  ["ARERA, costo della voltura dell'acqua", "https://www.arera.it/atlante-per-il-consumatore/acqua/la-fornitura/voltura-e-subentro/quanto-costa-effettuare-una-voltura-o-un-subentro"],
  ["AMA, attivazione e cessazione Ta.Ri.", "https://www.amaroma.it/it/tari/attivazione-variazione-cessazione"],
  ["ACI, passaggio di proprietà per successione", "https://aci.gov.it/pratica-auto/eredita-passaggio-di-proprieta-per-successione/"],
  ["Agenzia delle Entrate, domande sul canone TV", "https://www.agenziaentrate.gov.it/portale/schede/agevolazioni/canone-tv/faq-canone-tv"],
  ["Fisco Oggi, decesso del locatore", "https://www.fiscooggi.it/portale/-/decesso-locatore-adempimenti"],
  ["Fisco Oggi, decesso dell'inquilino", "https://www.fiscooggi.it/portale/-/subentro-dell-erede-nel-contratto-di-locazione"],
  ["Codice civile, art. 1130 (registro del condominio)", "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:regio.decreto:1942-03-16;262:2~art1130"],
  ["Codice civile, art. 476 (accettazione tacita)", "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:regio.decreto:1942-03-16;262:2~art476"],
  ["Acea, contatti di Acea Ato 2", "https://www.gruppoacea.it/al-servizio-delle-persone/acqua/trova-risolvi/richiedere-un-rimborso"],
  ["INPS, colf e badanti: regole dopo il decesso", "https://inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.06.deleghe-gestione-lavoro-domestico-nuove-regole-post-decesso.html"],
];
