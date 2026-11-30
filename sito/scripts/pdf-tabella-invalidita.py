#!/usr/bin/env python3
# Genera public/guide/tabella-percentuali-invalidita-civile-dm-1992.pdf dalle voci del DM 1992; si rilancia dalla radice del repo: python3 sito/scripts/pdf-tabella-invalidita.py
import json, re, sys
from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Table, TableStyle, Spacer, KeepTogether
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[2]
SITO = ROOT / "sito"
OUT = SITO / "public/guide/tabella-percentuali-invalidita-civile-dm-1992.pdf"
DATI = json.loads((SITO / "src/data/invalidita-dm-1992.json").read_text(encoding="utf-8"))
URL = "praticheflaiano.it/calcolo-percentuale-invalidita"
DATA = "30/11/2026"
VIOLA, TESTO, GRIGIO = colors.HexColor("#5B3DF5"), colors.HexColor("#14142B"), colors.HexColor("#5B5B72")

# Nomi semplici: parser del file TS (non lo modifica)
ts = (SITO / "src/data/invalidita-guida-dati.ts").read_text(encoding="utf-8")
blocco = ts[ts.index("export const NOMI"):]
NOMI = {m.group(1): json.loads('"' + m.group(2) + '"') for m in re.finditer(r'^\s*"(\d+)":\s*"((?:[^"\\]|\\.)*)",?\s*$', blocco.split("\n};")[0], re.M)}

# Contatti da consts.ts (fonte unica)
consts = (SITO / "src/consts.ts").read_text(encoding="utf-8")
TEL = re.search(r'landline:\s*"([^"]+)"', consts).group(1)
WA = re.search(r'mobile:\s*"([^"]+)"', consts).group(1)

FD = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("DV", FD + "DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DV-B", FD + "DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("DV-I", FD + "DejaVuSans-Oblique.ttf"))
pdfmetrics.registerFontFamily("DV", normal="DV", bold="DV-B", italic="DV-I", boldItalic="DV-B")

S = lambda n, **k: ParagraphStyle(n, **{"fontName": "DV", "textColor": TESTO, **k})
h1 = S("h1", fontName="DV-B", fontSize=22, leading=27, textColor=VIOLA, spaceAfter=6)
sub = S("sub", fontSize=11, leading=15, spaceAfter=3)
agg = S("agg", fontSize=10, leading=14, textColor=GRIGIO, spaceAfter=12)
body = S("body", fontSize=10.5, leading=15, spaceAfter=5, leftIndent=12, bulletIndent=0)
grp = S("grp", fontName="DV-B", fontSize=11, leading=14, textColor=colors.white)
cell = S("cell", fontSize=9, leading=12)
small = S("small", fontSize=9, leading=11.5, textColor=GRIGIO)
pct = S("pct", fontName="DV-B", fontSize=9, leading=12)
cod = S("cod", fontSize=9, leading=12)
th = S("th", fontName="DV-B", fontSize=9, leading=12)

def piede(c, doc):
    c.saveState()
    c.setFont("DV", 7.5); c.setFillColor(GRIGIO)
    c.drawString(15 * mm, 10 * mm, f"Centro Pratiche Flaiano · Patronato ENASC e CAF UNSIC · Roma Vigne Nuove · tel. {TEL} · WhatsApp {WA}")
    c.drawString(15 * mm, 6.5 * mm, f"stima gratuita: {URL}")
    c.drawRightString(A4[0] - 15 * mm, 6.5 * mm, f"pag. {doc.page}/{doc.totale}")
    c.restoreState()

class Doc(BaseDocTemplate):
    totale = 0

def costruisci(totale):
    doc = Doc(str(OUT), pagesize=A4, leftMargin=15 * mm, rightMargin=15 * mm, topMargin=15 * mm, bottomMargin=18 * mm,
              title="Tabella delle percentuali di invalidità civile (DM Sanità 5 febbraio 1992)", author="Centro Pratiche Flaiano",
              subject="Tabella indicativa delle percentuali d'invalidità civile, DM Sanità 5 febbraio 1992, con nomi semplici", lang="it-IT",
              keywords="invalidità civile, tabella percentuali, DM 5 febbraio 1992")
    doc.totale = totale
    fr = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    doc.addPageTemplates([PageTemplate(id="p", frames=[fr], onPage=piede)])
    link = f'<a href="https://{URL}" color="#5B3DF5"><u>{URL}</u></a>'
    st = [
        Paragraph("Tabella delle percentuali di invalidità civile", h1),
        Paragraph("DM Sanità 5 febbraio 1992 (GU n. 47 del 26/02/1992, S.O. n. 43) — testo della Gazzetta Ufficiale", sub),
        Paragraph(f"aggiornato al {DATA}", agg),
    ]
    for t in [
        "È la tabella che usa la commissione medica per dare la percentuale di invalidità civile.",
        "La percentuale la decide la commissione dopo la visita: qui trovi i valori della tabella, non un risultato per il tuo caso.",
        "Con più malattie le percentuali non si sommano: la commissione usa il calcolo riduzionistico (20% e 15% fanno 32%, non 35%).",
        "A Roma e nelle altre province della riforma, per diabete di tipo 2, autismo e sclerosi multipla valgono i criteri del DM 94/2025.",
        f"Fai la stima gratuita con il nostro calcolo: {link}",
    ]:
        st.append(Paragraph(t, body, bulletText="•"))
    st.append(Spacer(1, 8))
    voci = DATI["voci"]
    for g, nome in enumerate(DATI["gruppi"]):
        vv = sorted((v for v in voci if v["g"] == g and not v.get("speciale")), key=lambda v: v["c"])
        if not vv: continue
        righe = [[Paragraph(escape(f"{nome} ({len(vv)} voci)"), grp), "", ""],
                 [Paragraph("Codice", th), Paragraph("Voce", th), Paragraph("Percentuale", th)]]
        for v in vv:
            t = escape(v["t"])
            if NOMI.get(v["c"]): t += f'<br/><font name="DV-I" size="9" color="#5B5B72">In parole semplici: {escape(NOMI[v["c"]])}</font>'
            if v.get("nota"): t += f'<br/><font size="8.5" color="#5B5B72">{escape(v["nota"])}</font>'
            p = f'{v["lo"]}%' if v["lo"] == v["hi"] else f'da {v["lo"]}% a {v["hi"]}%'
            righe.append([Paragraph(v["c"], cod), Paragraph(t, cell), Paragraph(p, pct)])
        tb = Table(righe, colWidths=[17 * mm, doc.width - 17 * mm - 30 * mm, 30 * mm], repeatRows=2)
        tb.setStyle(TableStyle([
            ("SPAN", (0, 0), (-1, 0)), ("BACKGROUND", (0, 0), (-1, 0), VIOLA),
            ("BACKGROUND", (0, 1), (-1, 1), colors.HexColor("#ECE8FF")),
            ("LINEBELOW", (0, 1), (-1, -1), 0.4, colors.HexColor("#C9C9D6")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"), ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]))
        st += [tb, Spacer(1, 10)]
    spec = [v for v in voci if v.get("speciale")]
    if spec:
        st.append(Paragraph("Non sono in elenco le voci " + " e ".join(v["c"] for v in spec) + " (perdite dell'udito e della vista): la tabella le valuta con un punteggio da una tabella allegata, non con una percentuale fissa.", small))
    doc.build(st)

costruisci(99)
from pypdf import PdfReader
n = len(PdfReader(str(OUT)).pages)
costruisci(n)
print(f"{OUT.relative_to(ROOT)}: {n} pagine, {OUT.stat().st_size // 1024} KB")
