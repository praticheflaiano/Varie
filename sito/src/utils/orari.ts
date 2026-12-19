/**
 * Orari e chiusure in forma di frase, letti da HOURS e CLOSURES di consts.ts (mai scritti a mano).
 * Usati dalle FAQ delle pagine zona ("è aperto oggi?", "il sabato?").
 */
import { HOURS, CLOSURES } from "~/consts";

type Giorno = (typeof HOURS)[number];
const fascia = (h: Giorno) =>
  h.open ? [`${h.open}-${h.close}`, ...(h.afternoon ? [`${h.afternoon.open}-${h.afternoon.close}`] : [])].join(" e ") : "";

/** "dal lunedì al giovedì 9:30-13:00 e 15:30-18:00 e il venerdì 9:30-14:00" (giorni consecutivi con gli stessi orari). */
export function orariFrase(): string {
  const gruppi: { da: string; a: string; f: string }[] = [];
  for (const h of HOURS) {
    if (!h.open) continue;
    const f = fascia(h).replace(/\b0(\d:)/g, "$1");
    const ultimo = gruppi[gruppi.length - 1];
    if (ultimo && ultimo.f === f) ultimo.a = h.day.toLowerCase();
    else gruppi.push({ da: h.day.toLowerCase(), a: h.day.toLowerCase(), f });
  }
  return gruppi
    .map((g) => (g.da === g.a ? `il <strong>${g.da} ${g.f}</strong>` : `dal <strong>${g.da} al ${g.a} ${g.f}</strong>`))
    .join(" e ");
}

/** "sabato e domenica" (giorni senza orario). */
export function giorniChiusi(): string {
  return HOURS.filter((h) => !h.open).map((h) => h.day.toLowerCase()).join(" e ");
}

/** Chiusure straordinarie non ancora finite alla data della build, come frase (stringa vuota se non ce ne sono). */
export function chiusureFrase(): string {
  const oggi = new Date().toISOString().slice(0, 10);
  const prossime = CLOSURES.filter((c) => c.to >= oggi);
  if (!prossime.length) return "";
  return `Chiusure straordinarie: ${prossime.map((c) => c.breve).join("; ")}.`;
}
