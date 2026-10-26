# tools/box_check.py - web screenshot vs PowerPoint render, one text box at a time: does every
# text box and table cell have the same lines, ending at the same words? Pictures (widgets,
# display math) are skipped, so this finds a moved short word that line_check.py can miss.
#   python tools/box_check.py NN [NN ...]      (after audit.mjs, export.mjs and pptx_check.ps1)
# Thin italic letters (a lone x or c) can be missed in one of the two pictures: compare a
# flagged slide with compare_sheet.py before changing the text.
import json, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent

def bands(px, x0, y0, x1, y1):
    out, cur = [], None
    for y in range(max(0, y0), min(720, y1)):
        xs = [x for x in range(max(0, x0), min(1280, x1)) if px[x, y] < 110]
        if len(xs) >= 2:
            if cur is None: cur = [y, y, xs[-1]]
            else: cur[1] = y; cur[2] = max(cur[2], xs[-1])
        elif cur is not None:
            if cur[1] - cur[0] >= 8: out.append(cur)
            cur = None
    if cur is not None and cur[1] - cur[0] >= 8: out.append(cur)
    return out

def boxes(item):
    if item["kind"] == "text":
        yield item["x"], item["y"], item["w"], item["h"]
    elif item["kind"] == "table":
        y = item["y"]
        for row in item["rows"]:
            x, j = item["x"], 0
            for c in row["cells"]:
                w = sum(item["cols"][j:j + c.get("span", 1)])
                t, r, b, l = c.get("pad", [0, 0, 0, 0])
                yield x + l, y + t, w - l - r, row["h"] - t - b
                x += w; j += c.get("span", 1)
            y += row["h"]

total = 0
for ch in sys.argv[1:]:
    ch = ch.zfill(2)
    d = json.load(open(ROOT / "out" / "build" / ("ch" + ch + "-instructor") / "slides.json", encoding="utf-8"))
    for s in d["slides"]:
        name = s["png"]
        wp, pp = ROOT / "out" / "shots" / ("ch" + ch) / name, ROOT / "out" / "pptshots" / ("ch" + ch) / name
        if not (wp.exists() and pp.exists()): continue
        a = Image.open(wp).convert("L").resize((1280, 720)).load()
        b = Image.open(pp).convert("L").resize((1280, 720)).load()
        bad = []
        for it in s["items"]:
            for x, y, w, h in boxes(it):
                if w < 30 or h < 20: continue
                X0, Y0, X1, Y1 = int(x) - 2, int(y) - 2, int(x + w) + 6, int(y + h) + 2
                ra, rb = bands(a, X0, Y0, X1, Y1), bands(b, X0, Y0, X1, Y1)
                if len(ra) != len(rb):
                    bad.append("box y%d x%d: %d vs %d lines" % (y, x, len(ra), len(rb)))
                else:
                    for p, q in zip(ra, rb):
                        if abs(p[2] - q[2]) > 30: bad.append("box y%d x%d: line y%d ends %d vs %d" % (y, x, p[0], p[2], q[2]))
        if bad:
            total += 1
            print("ch%s slide %d: %s" % (ch, int(name[1:4]), "; ".join(bad[:3])))
print(total, "slides with a text box that differs")
