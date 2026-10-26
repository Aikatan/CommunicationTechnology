# tools/compare_sheet.py - web screenshot vs PowerPoint render, side by side.
#   python tools/compare_sheet.py NN [slide numbers...]
# Prints a difference score per slide (mean absolute difference of small grey images)
# and writes out/sheets/cmpNN-k.png with pairs (web left, PowerPoint right), 4 pairs per sheet.
# Without slide numbers the sheets show the 8 slides with the largest difference.
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageStat

ROOT = Path(__file__).resolve().parent.parent
ch = sys.argv[1].zfill(2)
web = ROOT / "out" / "shots" / ("ch" + ch)
ppt = ROOT / "out" / "pptshots" / ("ch" + ch)
out = ROOT / "out" / "sheets"
out.mkdir(parents=True, exist_ok=True)

def small(p):
    return Image.open(p).convert("L").resize((320, 180), Image.LANCZOS)

scores = []
for p in sorted(ppt.glob("s*.png")):
    w = web / p.name
    if not w.exists():
        continue
    d = ImageStat.Stat(ImageChops.difference(small(w), small(p))).mean[0]
    scores.append((d, int(p.stem[1:])))
for d, n in sorted(scores, key=lambda x: x[1]):
    print("slide %2d  diff %.2f" % (n, d))

pick = [int(a) for a in sys.argv[2:]] or [n for _, n in sorted(scores, reverse=True)[:8]]
pick.sort()
W, H, G = 640, 360, 10
for k in range(0, len(pick), 4):
    group = pick[k:k + 4]
    sheet = Image.new("RGB", (2 * W + 3 * G, len(group) * (H + 34) + G), (60, 64, 72))
    dr = ImageDraw.Draw(sheet)
    for r, n in enumerate(group):
        y = G + r * (H + 34)
        dr.text((G, y), "slide %d   web (left)   PowerPoint (right)" % n, fill=(255, 255, 255))
        for c, src in enumerate((web, ppt)):
            im = Image.open(src / ("s%03d.png" % n)).convert("RGB").resize((W, H), Image.LANCZOS)
            sheet.paste(im, (G + c * (W + G), y + 20))
    f = out / ("cmp%s-%d.png" % (ch, k // 4 + 1))
    sheet.save(f)
    print("written", f)
