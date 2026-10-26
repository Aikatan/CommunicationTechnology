"""Contact sheets of slide screenshots: 2 columns x 4 rows per sheet, slide numbers,
red frames on slides that tools/audit.mjs flagged.
    python tools/contact_sheet.py <shots dir> <out dir> <name>"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src, out, name = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
out.mkdir(parents=True, exist_ok=True)
for old in out.glob(name + "-*.png"):
    old.unlink()
flagged = {}
if (src / "flagged.json").exists():
    flagged = json.loads((src / "flagged.json").read_text(encoding="utf-8"))
files = sorted(src.glob("s*.png"))
TW, TH, GAP, LAB, COLS, ROWS = 640, 360, 14, 34, 2, 4
try:
    font = ImageFont.truetype("arialbd.ttf", 24)
except OSError:
    font = ImageFont.load_default()
per = COLS * ROWS
for k in range(0, len(files), per):
    part = files[k:k + per]
    rows = (len(part) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * TW + (COLS + 1) * GAP, rows * (TH + LAB) + (rows + 1) * GAP), (60, 66, 74))
    d = ImageDraw.Draw(sheet)
    for j, f in enumerate(part):
        n = int(f.stem[1:])
        x = GAP + (j % COLS) * (TW + GAP)
        y = GAP + (j // COLS) * (TH + LAB + GAP)
        im = Image.open(f).convert("RGB").resize((TW, TH), Image.LANCZOS)
        sheet.paste(im, (x, y + LAB))
        bad = str(n) in flagged
        d.text((x, y + 4), f"{n}" + ("  PROBLEM" if bad else ""), fill=(255, 120, 120) if bad else (230, 230, 230), font=font)
        if bad:
            d.rectangle([x - 4, y + LAB - 4, x + TW + 3, y + LAB + TH + 3], outline=(255, 60, 60), width=6)
    sheet.save(out / f"{name}-{k // per + 1}.png")
print(f"{name}: {len(files)} slides -> {(len(files) + per - 1) // per} sheet(s) in {out}")
