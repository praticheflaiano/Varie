import { malattiePubbliche } from "~/lib/invalidita-percorso";

/**
 * Elenco delle malattie del percorso di /calcolo-percentuale-invalidita con parole comuni e livelli di gravità, senza percentuali (23/12/2026).
 * Lo legge la funzione della chat (repo domande-disoccupazione-web, api/trova-invalidita.ts, richieste con v: 2).
 */
export function GET() {
  return new Response(JSON.stringify({ aggiornato: "2026-12-23", malattie: malattiePubbliche() }), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
