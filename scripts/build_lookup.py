#!/usr/bin/env python3
"""Build references/LOOKUP.pdf from SHORTCUTS.md and references.json.

Needs: pip install reportlab. Stops with an error if a reference has no word.
"""
import json, re, sys
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parent.parent
refs = json.loads((ROOT / "docs/data/references.json").read_text("utf-8"))["references"]
md = (ROOT / "references/SHORTCUTS.md").read_text("utf-8")
rows = [[c.strip() for c in l.strip().strip("|").split("|")] for l in md.splitlines() if l.startswith("| `")]
styles = [(r[0].strip("`"), r[2].strip("`"), r[3]) for r in rows if len(r) == 4]
words = {r[1]: r[0].strip("`") for r in rows if len(r) == 2}

ids = [r["id"] for r in refs]
allw = [s[0] for s in styles] + list(words.values())
problems = [f"{i} has no word" for i in ids if i not in words]
problems += [f"{i} has a word but no entry" for i in words if i not in ids]
problems += [f"'{w}' is used twice" for w in sorted({w for w in allw if allw.count(w) > 1})]
if problems:
    sys.exit("Fix SHORTCUTS.md: " + "; ".join(problems))

F, B = "Helvetica", "Helvetica-Bold"
lib = Path("/usr/share/fonts/truetype/liberation")
if (lib / "LiberationSans-Regular.ttf").exists():
    F, B = "LS", "LSB"
    pdfmetrics.registerFont(TTFont(F, str(lib / "LiberationSans-Regular.ttf")))
    pdfmetrics.registerFont(TTFont(B, str(lib / "LiberationSans-Bold.ttf")))
INK, MUTE, RULE = colors.HexColor("#1B1D22"), colors.HexColor("#5B606B"), colors.HexColor("#D5D8DE")
def st(name, font=F, size=10, lead=14, color=INK, **k):
    return ParagraphStyle(name, fontName=font, fontSize=size, leading=lead, textColor=color, **k)
body, word, mute = st("b"), st("w", B, 11, 14), st("m", color=MUTE)
head, h2 = st("h", B, 9, 12, MUTE), st("h2", B, 14, 18, spaceBefore=18, spaceAfter=6, keepWithNext=1)
P = lambda t, s=body: Paragraph(escape(t), s)

def table(header, data, widths):
    t = Table([[P(h, head) for h in header]] + data, colWidths=widths, repeatRows=1, splitInRow=0)
    t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), .5, RULE),
        ("LEFTPADDING", (0, 0), (0, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    return t

def footer(c, d):
    c.setFont(F, 9); c.setFillColor(MUTE)
    c.drawRightString(A4[0] - 54, 28, f"Page {d.page}")

count = lambda tag: sum(tag in r["tags"] for r in refs)
latest = max((r.get("added", "") for r in refs), default="")
W = A4[0] - 108
story = [P("Shortcut lookup sheet", st("t", B, 22, 28)), Spacer(1, 4),
    P(f"{len(refs)} references. Latest added {latest}.", mute), Spacer(1, 8),
    P("Type /creative-toolkit, then a word from this sheet, then your brief. You can use two words together."),
    P("Styles", h2),
    table(["Word", "What it loads", "References"],
        [[P(w, word), P(m), P(str(count(t)) if count(t) else "None yet", body if count(t) else mute)] for w, t, m in styles],
        [W * .2, W * .6, W * .2]),
    P("Single references", h2),
    table(["Word", "What it is", "Styles", "ID"],
        [[P(words[r["id"]], word), P(r["title"]), P(", ".join(w for w, t, _ in styles if t in r["tags"])), P(r["id"], mute)] for r in refs],
        [W * .22, W * .44, W * .22, W * .12])]
out = ROOT / "references/LOOKUP.pdf"
SimpleDocTemplate(str(out), pagesize=A4, leftMargin=48, rightMargin=48, topMargin=48, bottomMargin=52,
    title="Shortcut lookup sheet", author="Creative Engineering Toolkit", invariant=1).build(story, onFirstPage=footer, onLaterPages=footer)
print(out)
