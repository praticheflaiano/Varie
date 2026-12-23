/**
 * Chat di /calcolo-percentuale-invalidita (29/11/2026): la persona racconta le sue malattie, la funzione
 * api/trova-invalidita (repo domande-disoccupazione-web, chiave OpenRouter già lì) propone codici della tabella
 * del DM 1992. L'AI non calcola percentuali: il calcolo resta stima() di src/lib/invalidita.ts.
 * Da praticheflaiano.it si chiama /api/invalidita/trova, girato dal vercel.json di produzione.
 */

export const CHAT_ENDPOINT = "/api/invalidita/trova";
/** Massimo di caratteri per messaggio e di messaggi della persona in una conversazione (uguali nella funzione). */
export const CHAT_MAX_CARATTERI = 600;
export const CHAT_MAX_MESSAGGI = 6;
export const CHAT_AVVISO =
  "Non scrivere nome, cognome o codice fiscale. Quello che scrivi lo legge un servizio di intelligenza artificiale solo per riconoscere le malattie; non lo salviamo.";

export interface MessaggioChat {
  ruolo: "utente" | "ai";
  testo: string;
}

export interface RispostaChat {
  risposta: string;
  domanda?: string;
  voci: { codice: string; perche: string }[];
  fuori_tabella?: boolean;
  /** Risposta nuova (v: 2, dal 23/12/2026): malattie del percorso con la gravità già detta. Se manca, si usano `voci`. */
  malattie?: { id: string; opzioni?: string[]; certa: boolean }[];
}

/** Manda la conversazione alla funzione e restituisce la risposta; lancia un errore se non risponde entro 25 secondi. */
export async function chiediVoci(messaggi: MessaggioChat[]): Promise<RispostaChat> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const res = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ v: 2, messaggi: messaggi.map((m) => ({ ruolo: m.ruolo, testo: m.testo.slice(0, CHAT_MAX_CARATTERI) })) }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const r = (await res.json()) as RispostaChat;
    if (!r || typeof r.risposta !== "string" || (!Array.isArray(r.voci) && !Array.isArray(r.malattie))) throw new Error("risposta non valida");
    return { ...r, voci: r.voci ?? [] };
  } finally {
    clearTimeout(timer);
  }
}
