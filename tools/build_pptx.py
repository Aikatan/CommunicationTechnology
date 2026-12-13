"""Build a .pptx from the slide boxes that tools/export.mjs collected.

    python tools/build_pptx.py <build dir> <out.pptx>

<build dir>/slides.json lists every slide with its items (stage pixels, 1280 x 720):
  text  -> a text box with the same paragraphs and runs (editable)
  table -> a native table (editable)
  rect  -> a filled or outlined rectangle (note boxes, answer boxes)
  image -> a crop of the slide screenshot (formulas, plots, widgets, pictures)
1 stage pixel = 20/28 pt (PT), so the content size 28 px is 20 pt and the slide is
12.70 in x 7.14 in (16:9). The title (40 px) is set to 28 pt.
Text uses Arial (the site uses Arimo, which has the same letter widths) and Cambria for
inline math, so line breaks match the website.
"""
import json
import sys
from pathlib import Path

import numpy as np
from lxml import etree
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, MSO_AUTO_SIZE, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Pt

PT = 20 / 28          # pt per stage pixel
EMU = 12700 * PT      # EMU per stage pixel
SIZES = {28: 20, 40: 28}   # px -> pt for the two font sizes
FONT = "Arial"
MATH_FONT = "Cambria"
SLACK = 6             # px added to the width of wrapped text boxes (rounding in PowerPoint)


def emu(px):
    return Emu(int(round(px * EMU)))


def rgb(h):
    return RGBColor.from_string(h.upper()) if h else None


def set_run(r, run):
    r.text = run.get("t", "")
    f = r.font
    f.name = MATH_FONT if run.get("math") else FONT
    # 26.67 px -> 20 pt, 37.33 px -> 28 pt (rounded to half points)
    px = run.get("size", 28)
    f.size = Pt(SIZES.get(round(px), round(px * PT * 2) / 2))
    f.bold = bool(run.get("b"))
    f.italic = bool(run.get("i"))
    if run.get("color"):
        f.color.rgb = rgb(run["color"])
    rpr = r._r.get_or_add_rPr()
    if run.get("spc"):
        rpr.set("spc", str(int(round(run["spc"] * PT * 100))))
    if run.get("pos") == "sup":
        rpr.set("baseline", "30000")
    elif run.get("pos") == "sub":
        rpr.set("baseline", "-25000")
    # the same font for Latin, East Asian and complex scripts
    for tag in ("a:latin", "a:ea", "a:cs"):
        el = rpr.find(qn(tag))
        if el is None:
            el = etree.SubElement(rpr, qn(tag))
        el.set("typeface", f.name)


def bullet(p, b, indent_px, color, literal=False):
    ppr = p._p.get_or_add_pPr()
    ppr.set("marL", str(int(indent_px * EMU)))
    ppr.set("indent", str(int(-30 * EMU)))
    for tag in ("a:buNone", "a:buChar", "a:buAutoNum", "a:buClr", "a:buFont"):
        for el in ppr.findall(qn(tag)):
            ppr.remove(el)
    if literal:
        etree.SubElement(ppr, qn("a:buNone"))
        return
    if color:
        clr = etree.SubElement(ppr, qn("a:buClr"))
        etree.SubElement(clr, qn("a:srgbClr")).set("val", color.upper())
    if "num" in b:
        f = etree.SubElement(ppr, qn("a:buFont"))
        f.set("typeface", FONT)
        an = etree.SubElement(ppr, qn("a:buAutoNum"))
        an.set("type", "arabicPeriod")
        an.set("startAt", str(b["num"]))
    else:
        f = etree.SubElement(ppr, qn("a:buFont"))
        f.set("typeface", FONT)
        etree.SubElement(ppr, qn("a:buChar")).set("char", b.get("char", "•"))


def fill_paras(tf, paras):
    first = True
    for para in paras:
        p = tf.paragraphs[0] if first else tf.add_paragraph()
        first = False
        p.line_spacing = Pt(para.get("lh", 36) * PT)
        if para.get("spaceBefore"):
            p.space_before = Pt(para["spaceBefore"] * PT)
        p.alignment = {"c": PP_ALIGN.CENTER, "r": PP_ALIGN.RIGHT}.get(para.get("align"), PP_ALIGN.LEFT)
        b = para.get("bullet")
        runs = para["runs"]
        # a number before a formula is plain text (number, tab to the hanging indent): PowerPoint
        # hangs on the zero-width space below when the next run is a Cambria run
        literal = bool(b and "num" in b and runs and runs[0].get("math"))
        if b:
            color = b.get("color") or "1864ab"
            size = next((r["size"] for r in runs if r.get("size") and not r.get("pos")), 28)   # the number has the size of the text
            bullet(p, b, para.get("indent", 40), color, literal)
            if literal:
                runs = [{"t": "%d." % b["num"], "b": 1, "color": color, "size": size}, {"t": "\t", "size": size}] + runs
            elif "num" in b:
                # an automatic number takes bold and italic from the first run: start with a bold,
                # upright zero-width space so the number looks like the web list number
                runs = [{"t": "​", "b": 1, "size": size}] + runs
        line = p
        for run in runs:
            if run.get("br"):
                line.add_line_break()   # <a:br/>: a "\v" in the text of a run shows as _x000B_
                continue
            set_run(line.add_run(), run)
        if not para["runs"]:
            p.add_run().text = ""


def add_text(slide, it):
    paras = it["paras"]
    one_line = all(pp.get("lines", 1) <= 1 for pp in paras) and len(paras) == 1
    lo, hi = it.get("fit", [None, None])
    if one_line:
        w = it["w"] + 40          # no wrapping at all
    elif lo is not None and lo > 0 and hi < 1e8 and hi > lo:
        # a width between the longest line and the width that would take one more word:
        # PowerPoint then breaks the lines at the same words as the browser
        w = (lo + hi) / 2
    else:
        w = max(it["w"], lo or 0) + SLACK
    x = it["x"]
    if one_line:
        # the extra width must not move centred or right-aligned text (the number in a circle)
        x -= {"c": 20, "r": 40}.get(paras[0].get("align"), 0)
    w = min(w, 1280 - x)
    tb = slide.shapes.add_textbox(emu(x), emu(it["y"]), emu(max(w, 4)), emu(max(it["h"], 4)))
    tf = tb.text_frame
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.word_wrap = not one_line
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = MSO_ANCHOR.TOP
    fill_paras(tf, paras)
    return tb


def add_rect(slide, it):
    shape = MSO_SHAPE.ROUNDED_RECTANGLE if it.get("radius") else MSO_SHAPE.RECTANGLE
    s = slide.shapes.add_shape(shape, emu(it["x"]), emu(it["y"]), emu(it["w"]), emu(it["h"]))
    if it.get("radius"):
        s.adjustments[0] = min(0.5, it["radius"] / max(1, min(it["w"], it["h"])))
    if it.get("fill"):
        s.fill.solid()
        s.fill.fore_color.rgb = rgb(it["fill"])
    else:
        s.fill.background()
    if it.get("line"):
        s.line.color.rgb = rgb(it["line"])
        s.line.width = Pt(it.get("lw", 1) * PT)
        if it.get("dash"):
            ln = s.line._get_or_add_ln()
            etree.SubElement(ln, qn("a:prstDash")).set("val", "dash")
    else:
        s.line.fill.background()
    s.shadow.inherit = False
    s.text_frame.text = ""
    return s


def cell_border(cell, color, px=1):
    tcpr = cell._tc.get_or_add_tcPr()
    for tag in ("a:lnL", "a:lnR", "a:lnT", "a:lnB"):
        for el in tcpr.findall(qn(tag)):
            tcpr.remove(el)
        ln = etree.SubElement(tcpr, qn(tag))
        ln.set("w", str(int(px * EMU)))
        sf = etree.SubElement(ln, qn("a:solidFill"))
        etree.SubElement(sf, qn("a:srgbClr")).set("val", (color or "c5cfda").upper())
    # the borders must come before the fill in tcPr
    fills = [el for el in tcpr if el.tag in (qn("a:solidFill"), qn("a:noFill"))]
    for el in fills:
        tcpr.remove(el)
        tcpr.append(el)


def add_table(slide, it):
    rows, cols = len(it["rows"]), len(it["cols"])
    gf = slide.shapes.add_table(rows, cols, emu(it["x"]), emu(it["y"]), emu(it["w"]), emu(it["h"]))
    tbl = gf.table
    tblpr = tbl._tbl.tblPr
    tblpr.set("firstRow", "0")
    tblpr.set("bandRow", "0")
    sid = tblpr.find(qn("a:tableStyleId"))
    if sid is None:
        sid = etree.SubElement(tblpr, qn("a:tableStyleId"))
    sid.text = "{2D5ABB26-0587-4C30-8999-92F81FD0307C}"   # No Style, No Grid
    for j, w in enumerate(it["cols"]):
        tbl.columns[j].width = emu(w)
    for i, row in enumerate(it["rows"]):
        tbl.rows[i].height = emu(row["h"])
        j = 0
        for c in row["cells"]:
            cell = tbl.cell(i, j)
            if c.get("span", 1) > 1:
                cell.merge(tbl.cell(i, j + c["span"] - 1))
            t, r, b, l = c["pad"]
            cell.margin_top, cell.margin_right, cell.margin_bottom, cell.margin_left = emu(t), emu(r), emu(b), emu(l)
            cell.vertical_anchor = MSO_ANCHOR.TOP
            tf = cell.text_frame
            tf.word_wrap = True
            fill_paras(tf, c["paras"])
            if c.get("fill"):
                cell.fill.solid()
                cell.fill.fore_color.rgb = rgb(c["fill"])
            else:
                cell.fill.background()
            cell_border(cell, it.get("border"))
            j += c.get("span", 1)
    return gf


def loose_ink(shot, items, scale):
    """True where the slide shows something that no exported item covers."""
    a = np.asarray(shot, dtype=int)
    ink = np.abs(a - a[int(705 * scale), int(640 * scale)]).sum(axis=2) > 60
    for it in items:
        g = 0 if it["kind"] == "image" else 4 * scale
        x0, y0 = int(it["x"] * scale - g), int(it["y"] * scale - g)
        x1, y1 = int((it["x"] + it["w"]) * scale + g + 0.5), int((it["y"] + it["h"]) * scale + g + 0.5)
        ink[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] = False
    return ink


def grow(box, loose, scale, reach=10):
    """Makes a picture larger when its drawing sticks out of its frame (the tip of an axis)."""
    r = int(reach * scale)
    x0, y0 = max(0, box[0] - r), max(0, box[1] - r)
    ys, xs = np.nonzero(loose[y0:box[3] + r, x0:box[2] + r])
    if len(xs) < 4:
        return box
    return [min(box[0], x0 + int(xs.min()) - 1), min(box[1], y0 + int(ys.min()) - 1),
            max(box[2], x0 + int(xs.max()) + 2), max(box[3], y0 + int(ys.max()) + 2)]


def main():
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    data = json.loads((src / "slides.json").read_text(encoding="utf-8"))
    scale = data.get("scale", 2)
    prs = Presentation()
    prs.slide_width, prs.slide_height = emu(1280), emu(720)
    prs.core_properties.title = "Communication Technology - Chapter %s: %s" % (data["chapter"], data["title"])
    prs.core_properties.author = "010741104 Communication Technology"
    blank = prs.slide_layouts[6]
    crops = src / "crops"
    crops.mkdir(exist_ok=True)
    for s in data["slides"]:
        slide = prs.slides.add_slide(blank)
        shot = Image.open(src / s["png"]).convert("RGB")
        loose = loose_ink(shot, s["items"], scale)
        for it in s["items"]:
            k = it["kind"]
            if k == "text":
                add_text(slide, it)
            elif k == "rect":
                add_rect(slide, it)
            elif k == "table":
                add_table(slide, it)
            elif k == "image":
                box = [round(it["x"] * scale), round(it["y"] * scale), round((it["x"] + it["w"]) * scale), round((it["y"] + it["h"]) * scale)]
                box = grow(box, loose, scale)
                box = [max(0, box[0]), max(0, box[1]), min(shot.width, box[2]), min(shot.height, box[3])]
                if box[2] <= box[0] or box[3] <= box[1]:
                    continue
                f = crops / ("%s-%s.png" % (s["png"][:-4], it["id"]))
                shot.crop(box).save(f)
                slide.shapes.add_picture(str(f), emu(box[0] / scale), emu(box[1] / scale), emu((box[2] - box[0]) / scale), emu((box[3] - box[1]) / scale))
        if s.get("notes"):
            slide.notes_slide.notes_text_frame.text = s["notes"]
    out.parent.mkdir(parents=True, exist_ok=True)
    prs.save(out)
    print("written", out, "(%d slides)" % len(data["slides"]))


if __name__ == "__main__":
    main()
