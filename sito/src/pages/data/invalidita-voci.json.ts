import { vociPubbliche } from "~/lib/invalidita-guida";

/**
 * Elenco delle voci del DM 5/2/1992 con nome semplice e parole comuni, senza percentuali (29/11/2026).
 * Lo legge la funzione della chat di /calcolo-percentuale-invalidita (repo domande-disoccupazione-web, api/trova-invalidita.ts).
 */
export function GET() {
  return new Response(JSON.stringify({ aggiornato: "2026-11-29", voci: vociPubbliche() }), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
