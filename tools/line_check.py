# tools/line_check.py - web screenshot vs PowerPoint render: do the text lines end at the same words?
#   python tools/line_check.py NN      (after audit.mjs NN and pptx_check.ps1)
# For each text row band (found from dark pixels in the text column), take the right end of the
# dark pixels. A line that breaks at a different word moves its right end by a word width.
import sys
from pathlib import Path
from PIL import Image

root, ch = Path(__file__).resolve().parent.parent, sys.argv[1].zfill(2)
web, ppt = root / "out" / "shots" / ("ch" + ch), root / "out" / "pptshots" / ("ch" + ch)

def rows(p):
    im = Image.open(p).convert("L").resize((1280, 720))
    w, h = im.size
    px = im.load()
    out, cur = [], None
    for y in range(150, h - 40):
        xs = [x for x in range(70, w - 70, 2) if px[x, y] < 110]
        if len(xs) >= 2:
            if cur is None: cur = [y, y, xs[0], xs[-1]]
            else: cur[1] = y; cur[2] = min(cur[2], xs[0]); cur[3] = max(cur[3], xs[-1])
        elif cur is not None:
            if cur[1] - cur[0] >= 8: out.append(cur)
            cur = None
    return out

flag = []
for p in sorted(ppt.glob("s*.png")):
    n = int(p.stem[1:]); w = web / p.name
    if not w.exists(): continue
    a, b = rows(w), rows(p)
    bad = []
    if len(a) != len(b): bad.append("rows %d vs %d" % (len(a), len(b)))
    else:
        for ra, rb in zip(a, b):
            if abs(ra[3] - rb[3]) > 45 and abs(ra[0] - rb[0]) < 20: bad.append("y%d end %d vs %d" % (ra[0], ra[3], rb[3]))
    if bad: flag.append((n, bad[:4]))
for n, bad in flag: print("slide", n, "; ".join(bad))
print(len(flag), "slides flagged (a different row count is often display math or a widget: compare those with compare_sheet.py)")
