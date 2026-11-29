#!/usr/bin/env python3
"""
Tabella delle percentuali di invalidità civile (DM Sanità 5 febbraio 1992, GU n. 47 del 26/02/1992, S.O. n. 43)
→ sito/src/data/invalidita-dm-1992.json, usato da /calcolo-percentuale-invalidita.

Fonte: testo ufficiale della Gazzetta Ufficiale (pagina "Atto completo", 092A0771), copiato il 29/11/2026 in
vault/riferimenti/dm-5-2-1992/parte1.txt e parte2.txt (impronte SHA-256 nel LEGGIMI della cartella).
Uso, dalla radice del repo: python3 sito/scripts/tabella-invalidita.py

Cosa fa:
- legge la tabella "TERZA PARTE - B) ordinata per apparati" (codice, voce, min, max, fisso e apparato) e la
  confronta voce per voce con la "A) ordinata in fasce";
- dove le due tabelle danno numeri diversi per la stessa voce, tiene tutti e due i valori (la stima usa il
  minimo e il massimo) e scrive una nota; dove i codici sono diversi, tiene il codice della tabella B;
- scrive la voce in minuscolo con gli accenti (INVALIDITA' → invalidità), lasciando sigle e numeri romani, e corregge
  sei errori di battitura evidenti (REFUSI) solo nel testo mostrato.
Non cambia nessun numero: le percentuali sono quelle della Gazzetta.
"""
import collections
import difflib
import json
import re
from pathlib import Path

RADICE = Path(__file__).resolve().parents[2]
SRC = RADICE / "vault" / "riferimenti" / "dm-5-2-1992"
OUT = RADICE / "sito" / "src" / "data" / "invalidita-dm-1992.json"

testo = (SRC / "parte1.txt").read_text(encoding="utf-8") + "\n" + (SRC / "parte2.txt").read_text(encoding="utf-8")
# U+009B nel testo della Gazzetta è il simbolo del grado (es. "1° DITO"); U+00A0 spazio
testo = testo.replace("\t", "").replace("\u009b", "°").replace(" ", " ")
L = testo.split("\n")


def trova(s, da=0):
    for i in range(da, len(L)):
        if s in L[i]:
            return i
    raise SystemExit("non trovato: " + s)


iA = trova("A) NUOVA TABELLA ORDINATA IN FASCE")
iB = trova("B) TABELLA DELLE PERCENTUALI DI INVALIDITA' ORDINATA PER APPARATI")
iQ = trova("QUARTA PARTE", iB)
CODE = re.compile(r"^\s*(\d{4})\s+(.*)$")
NUMS = re.compile(r"^(.*?)\s+(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*(\(\*\))?\s*$")
HEAD = re.compile(r"^\s*cod\.\s+(.*?)\s+min\.\s+max\.\s+fisso\s*$")


def leggi(a, b):
    righe = L[a:b]
    out, cur, grp = [], None, None
    i = 0
    while i < len(righe):
        l = righe[i]
        i += 1
        if not l.strip():
            continue
        if l.strip().startswith("cod.") and "min." not in l and i < len(righe) and "min." in righe[i]:
            l = l.rstrip() + " " + righe[i].strip()
            i += 1
        h = HEAD.match(l)
        if h:
            grp = re.sub(r"\s+", " ", h.group(1)).strip()
            cur = None
            continue
        m = CODE.match(l)
        if m:
            cur = {"cod": m.group(1), "txt": [m.group(2)], "grp": grp}
        elif cur:
            cur["txt"].append(l.strip())
        else:
            if grp and grp.endswith("-"):
                grp = grp + " " + l.strip()
            continue
        n = NUMS.match(cur["txt"][-1])
        if n:
            cur["txt"][-1] = n.group(1)
            voce = re.sub(r"\s+", " ", " ".join(x.strip() for x in cur["txt"] if x.strip())).strip()
            out.append({"cod": cur["cod"], "voce": voce, "grp": cur["grp"], "v": (int(n.group(2)), int(n.group(3)), int(n.group(4)))})
            cur = None
    return out


A = leggi(iA + 1, iB)
B = leggi(iB + 1, iQ)


def chiave(s):
    s = re.sub(r"(\w)- (\w)", r"\1\2", s).upper().replace("'", "").replace("°", "O")
    return re.sub(r"[^A-Z0-9]", "", s)


perA = collections.defaultdict(list)
for x in A:
    perA[chiave(x["voce"])].append(x)
usate = set()

ROMANI = {"II", "III", "IV", "VI", "IX", "XI", "XII"}
# errori di battitura evidenti del testo pubblicato (solo nel testo mostrato, per la ricerca; i numeri non cambiano)
REFUSI = {"IPOTIRODISMO": "IPOTIROIDISMO", "ARTRIDE": "ARTRITE", "OLOPRESENCEFALIA": "OLOPROSENCEFALIA",
          "ASINTOMACA": "ASINTOMATICA", "DISTUBI": "DISTURBI", "GATRECTOMIA": "GASTRECTOMIA"}
SIGLE = {"NYHA", "dB", "CD4", "RX"}


def leggibile(s):
    for a, b in REFUSI.items():
        s = re.sub(r"\b" + a + r"\b", b, s)
    # parole spezzate a fine riga: "COMPORTA- MENTO" → "COMPORTAMENTO"; "INSULINO- DIPENDENTE" → "INSULINO-DIPENDENTE"
    s = re.sub(r"(\w+)- (\w)", lambda m: m.group(1) + ("-" if (m.group(1).endswith("O") and len(m.group(1)) >= 4) else "") + m.group(2), s)
    s = re.sub(r"(\d)[oO]\b", r"\1°", s)  # "40o" → "40°"
    parole = re.split(r"(\W+)", s)
    out = []
    for k, w in enumerate(parole):
        if w in ROMANI or w in SIGLE:
            out.append(w)
        elif w == "I" and k + 2 < len(parole) and parole[k + 2] == "CLASSE":
            out.append(w)
        elif w == "X" and "IX-X-XI" in s:
            out.append(w)
        else:
            out.append(w.lower())
    s = "".join(out)
    s = re.sub(r"([aeiou])'(?=[\s,.;:)/-]|$)", lambda m: {"a": "à", "e": "è", "i": "ì", "o": "ò", "u": "ù"}[m.group(1)], s)
    s = re.sub(r"'(?=\w)", "'", s)
    return s[:1].upper() + s[1:]


def nome_gruppo(g):
    g = g.replace(" - ", ": ")
    return g[:1] + g[1:].lower()


gruppi, voci = [], []
for xb in B:
    k = chiave(xb["voce"])
    xa = next((c for c in perA.get(k, []) if id(c) not in usate), None)
    if xa is None:
        cand = [c for c in A if c["cod"] == xb["cod"] and id(c) not in usate]
        best = max(cand, key=lambda c: difflib.SequenceMatcher(None, chiave(c["voce"]), k).ratio(), default=None)
        if best and difflib.SequenceMatcher(None, chiave(best["voce"]), k).ratio() > 0.9:
            xa = best
    if xa:
        usate.add(id(xa))
    g = nome_gruppo(xb["grp"])
    if g not in gruppi:
        gruppi.append(g)
    mn, mx, fi = xb["v"]
    lo, hi = (fi, fi) if fi else (mn, mx)
    voce = {"c": xb["cod"], "t": leggibile(xb["voce"]), "g": gruppi.index(g), "lo": lo, "hi": hi}
    if fi == 0 and mn == 0 and mx == 0:
        voce["speciale"] = True  # "punteggio come da tabella allegata" (udito, vista)
    if xa and xa["v"] != xb["v"]:
        amn, amx, afi = xa["v"]
        alo, ahi = (afi, afi) if afi else (amn, amx)
        fmt = lambda a, b: f"{a}%" if a == b else f"da {a}% a {b}%"
        voce["nota"] = f"La stessa Gazzetta Ufficiale riporta due valori: {fmt(lo, hi)} nella tabella per apparati e {fmt(alo, ahi)} in quella per fasce."
        voce["lo"], voce["hi"] = min(lo, alo), max(hi, ahi)
    voci.append(voce)

# voci presenti solo nella tabella per fasce
for xa in A:
    if id(xa) in usate:
        continue
    g = next((v["g"] for v in voci if v["c"][:2] == xa["cod"][:2]), None)
    mn, mx, fi = xa["v"]
    lo, hi = (fi, fi) if fi else (mn, mx)
    voci.append({"c": xa["cod"], "t": leggibile(xa["voce"]), "g": g, "lo": lo, "hi": hi, "nota": "Voce presente solo nella tabella per fasce."})

dati = {
    "fonte": "DM Sanità 5 febbraio 1992, GU n. 47 del 26/02/1992, S.O. n. 43 (testo della Gazzetta Ufficiale copiato il 29/11/2026)",
    "gruppi": gruppi,
    "voci": voci,
}
OUT.write_text(json.dumps(dati, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(voci)} voci, {len(gruppi)} gruppi, {sum(1 for v in voci if 'nota' in v)} con nota → {OUT.relative_to(RADICE)}")
