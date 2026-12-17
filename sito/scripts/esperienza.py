"""Tabella "esperienza degli utenti" per pagina (skill esperienza-utenti).

Uso (dalla radice del repo):
  python3 sito/scripts/esperienza.py <cartella>
La cartella contiene i file salvati da chi esegue il controllo:
  visite.json    risposta di Vercel aggregate_pageviews by=["requestPath"] (pagine vere, senza /_)
  lettura.json   stessa chiamata con filtro startswith(requestPath, '/_lettura/')
  clic.json      filtro startswith(requestPath, '/_clic/')
  contatti.json  filtro startswith(requestPath, '/_contatto/')
  clarity.json   (facoltativo) uscita di `python3 scripts/riassunto.py --giorni 7 --json` di praticheflaiano/statistiche-sito
Scrive su stdout una tabella markdown con le 25 pagine più visitate e i segnali (SOGLIE qui sotto, da calibrare).
/_lettura/ e /_clic/ sono a campione (1 pagina su 4): i conteggi vengono moltiplicati per CAMPIONE."""
import collections
import json
import pathlib
import re
import sys

CAMPIONE = 4
SOGLIE = {
    "meta_min": 35,        # % di letture che arrivano almeno a metà pagina (articoli e guide)
    "uscita_rapida_max": 50,  # % di letture sotto i 15 secondi
    "contatti_min": 1.0,   # contatti ogni 100 visitatori (pagine con almeno 100 visitatori)
    "rabbia_max": 3.0,     # % sessioni Clarity con click di rabbia
    "morti_max": 10.0,     # % sessioni Clarity con click morti
    "ritorno_max": 15.0,   # % sessioni Clarity con ritorno immediato
    "divario_tel_max": 15, # punti di differenza di scorrimento telefono/computer (Clarity)
}


def righe(cartella, nome):
    f = cartella / nome
    if not f.exists():
        return []
    d = json.loads(f.read_text(encoding="utf-8"))
    d = d.get("result", d)
    return d.get("data", d if isinstance(d, list) else [])


def norm(p):
    p = (p or "/").split("?")[0].rstrip("/")
    return p or "/"


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 1
    c = pathlib.Path(sys.argv[1])
    visite = {norm(r["requestPath"]): r.get("visitors", 0) for r in righe(c, "visite.json") if r.get("requestPath") not in (None, "Others") and not str(r["requestPath"]).startswith("/_")}
    lett = collections.defaultdict(lambda: collections.Counter())
    tempo = collections.defaultdict(lambda: collections.Counter())
    for r in righe(c, "lettura.json"):
        m = re.match(r"^/_lettura/s(\d+)-t([0-9+\-]+)(/.*)?$", r.get("requestPath", ""))
        if not m:
            continue
        p, n = norm(m.group(3)), r.get("pageviews", 0) * CAMPIONE
        lett[p][int(m.group(1))] += n
        tempo[p][m.group(2)] += n
    clic = collections.defaultdict(collections.Counter)
    for r in righe(c, "clic.json"):
        m = re.match(r"^/_clic/([a-z]+)(/.*)?$", r.get("requestPath", ""))
        if m:
            clic[norm(m.group(2))][m.group(1)] += r.get("pageviews", 0) * CAMPIONE
    cont = collections.Counter()
    for r in righe(c, "contatti.json"):
        m = re.match(r"^/_contatto/[a-z\-]+(/.*)?$", r.get("requestPath", ""))
        if m:
            cont[norm(m.group(1))] += r.get("visitors", 0)
    cl = {}
    f = c / "clarity.json"
    if f.exists():
        cl = json.loads(f.read_text(encoding="utf-8")).get("pagine", {})

    print("| Pagina | Visitatori | Arriva a metà | Esce <15 s | Contatti/100 | Clic utili | Clarity | Segnali |")
    print("|---|---|---|---|---|---|---|---|")
    for p, v in sorted(visite.items(), key=lambda x: -x[1])[:25]:
        tot = sum(lett[p].values())
        meta = round(100 * sum(n for s, n in lett[p].items() if s >= 50) / tot) if tot else None
        rapida = round(100 * tempo[p]["0-15"] / tot) if tot else None
        cpc = round(100 * cont[p] / v, 1) if v else 0
        cl_txt, segn = "", []
        dati = cl.get(p, {})
        tutti = dati.get("tutti", {})
        def val(metrica, *campi):
            for k in campi:
                x = tutti.get(metrica, {}).get(k)
                if x is not None:
                    return x
            return None
        rabbia = val("RageClickCount", "sessionsWithMetricPercentage")
        morti = val("DeadClickCount", "sessionsWithMetricPercentage")
        ritorno = val("QuickbackClick", "sessionsWithMetricPercentage")
        errori = val("ScriptErrorCount", "subTotal", "sessionsWithMetricPercentage")
        if tutti:
            cl_txt = f"rabbia {rabbia}% · morti {morti}% · ritorno {ritorno}%"
        if meta is not None and p.startswith(("/blog/", "/naspi/")) and meta < SOGLIE["meta_min"]:
            segn.append("pochi arrivano a metà")
        if rapida is not None and rapida > SOGLIE["uscita_rapida_max"]:
            segn.append("molti escono subito")
        if v >= 100 and cpc < SOGLIE["contatti_min"]:
            segn.append("pochi contatti")
        if rabbia and rabbia > SOGLIE["rabbia_max"]:
            segn.append("click di rabbia")
        if morti and morti > SOGLIE["morti_max"]:
            segn.append("click morti")
        if ritorno and ritorno > SOGLIE["ritorno_max"]:
            segn.append("ritorni immediati")
        if errori:
            segn.append("errori JavaScript")
        sc_tel = dati.get("Mobile", dati.get("mobile", {})).get("ScrollDepth", {}).get("averageScrollDepth")
        sc_pc = dati.get("PC", dati.get("Desktop", {})).get("ScrollDepth", {}).get("averageScrollDepth")
        if sc_tel is not None and sc_pc is not None and sc_pc - sc_tel > SOGLIE["divario_tel_max"]:
            segn.append("telefono peggio del computer")
        clic_txt = ", ".join(f"{k} {n}" for k, n in clic[p].most_common(3))
        print(f"| {p} | {v} | {'' if meta is None else str(meta) + '%'} | {'' if rapida is None else str(rapida) + '%'} | {cpc} | {clic_txt} | {cl_txt} | {', '.join(segn)} |")
    return 0


if __name__ == "__main__":
    sys.exit(main())
