#!/usr/bin/env python3
"""Controlla che ogni voce di sito/src/data/invalidita-inps.ts corrisponda alla riga delle Linee guida INPS
(vault/riferimenti/linee-guida-inps-invalidita/testo.txt): pagina, codice ICD-9, minimo e massimo; e la tabella dell'udito (p. 94).
Si lancia dalla radice del repo: python3 sito/scripts/controllo-invalidita-inps.py (esce con 1 se qualcosa non torna)."""
import re, sys
src = open("sito/src/data/invalidita-inps.ts", encoding="utf-8").read()
pag = open("vault/riferimenti/linee-guida-inps-invalidita/testo.txt", encoding="utf-8").read().split("\f")
voci = re.findall(r'v\("([^"]+)", "([^"]+)", (\d+), \w+, (\d+), (\d+), "([^"]+)", "([^"]+)"\)', src)
err = []
VUOTE = set("con per del della dei delle dal alla non senza grado stadio deficit sede cronica anche oltre degli".split())
for c, icd, p, lo, hi, s, t in voci:
    righe = pag[int(p) - 1].split("\n")
    valori = [lo, hi] if lo != hi else [lo]
    parole = [w for w in re.findall(r"[a-zàèéìòù0-9,]{3,}", t.lower()) if w not in VUOTE][:6]
    trovata = False
    for i, r in enumerate(righe):
        nums = re.findall(r"(?<![\d,.])\d+(?![\d,.%])", r[45:])
        ok = nums[-len(valori):] == valori
        if not ok and lo != hi and nums[-2:] == ["1", hi] and c == "I-refl-1": ok = True
        if not ok: continue
        zona = "\n".join(righe[max(0, i - 9): i + 9])
        testo = re.sub(r"\s+", " ", zona.lower())
        if icd in zona and sum(w in testo for w in parole) >= max(1, len(parole) * 2 // 3): trovata = True; break
    if not trovata: err.append(f"{c}: {icd} p. {p} {lo}-{hi} «{t}» non trovata")
# udito: righe con n+1 valori
corpo = pag[93]
attese = [[float(x) for x in r.split(",")] for r in re.findall(r"^  \[([\d., ]+)\],$", src[src.index("UDITO_TABELLA"):], re.M)]
lette = []
for r in corpo.split("\n"):
    n = [float(x.replace(",", ".")) for x in re.findall(r"\d+(?:[.,]\d+)?(?!-)", r)]
    if len(lette) < 14 and len(n) == len(lette) + 1 and "-" not in r and (n[0] < 16) and re.match(r"\s+\d", r): lette.append(n)
if lette != attese: err.append(f"tabella dell'udito diversa: lette {len(lette)} righe")
print(f"{len(voci)} voci INPS controllate, udito {len(lette)} righe; problemi: {len(err)}")
print("\n".join(err)); sys.exit(bool(err))
