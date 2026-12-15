"""Rebuild godot-src/fonts/ShipporiMincho-Bold.ttf as a small subset that has every
Japanese character the Godot game shows (scanned from godot-src), plus Latin.

The web build has no system fonts to fall back on, so a kanji missing from this
font shows as a box with its code (for example 51FA). Run this after adding new
Japanese text:

    python3 tools/jp_font.py /path/to/fontsource-shippori-mincho

The folder is the unpacked @fontsource/shippori-mincho npm package (SIL OFL)."""
import glob, os, sys
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot-src")
src = sys.argv[1]
need = set()
for d, _, fs in os.walk(root):
    if "/build" in d or "/.godot" in d or "/art" in d:
        continue
    for f in fs:
        if f.endswith((".gd", ".tscn", ".tres", ".godot")):
            for ch in open(os.path.join(d, f), encoding="utf-8", errors="ignore").read():
                if ord(ch) >= 0x3000:
                    need.add(ch)
lat = set(chr(c) for c in list(range(32, 127)) + list(range(160, 384)) +
          [0x2018, 0x2019, 0x201c, 0x201d, 0x2013, 0x2014, 0x2026, 0x2022, 0x25cf, 0x25cb, 0x2713, 0x2717, 0x2192, 0x00d7, 0x2212, 0x00b7])
text = "".join(sorted(need | lat))
files = sorted(glob.glob(os.path.join(src, "files", "shippori-mincho-*-700-normal.woff2")))
use, left = [], set(text)
for f in files:
    cm = TTFont(f).getBestCmap()
    hit = {c for c in left if ord(c) in cm}
    if hit:
        use.append(f)
        left -= hit
missing = "".join(sorted(c for c in left if ord(c) >= 0x3000))
tmp = []
opts = subset.Options()
opts.layout_features = ["*"]
opts.notdef_outline = True
for i, f in enumerate(use):
    t = TTFont(f)
    t.flavor = None
    s = subset.Subsetter(opts)
    s.populate(text=text)
    s.subset(t)
    p = "/tmp/jp_font_part%d.ttf" % i
    t.save(p)
    tmp.append(p)
m = Merger().merge(tmp) if len(tmp) > 1 else TTFont(tmp[0])
out = os.path.join(root, "fonts", "ShipporiMincho-Bold.ttf")
m.save(out)
for p in tmp:
    os.remove(p)
print("kanji/kana:", "".join(sorted(need)))
print("missing from the font:", missing or "none")
print("wrote", os.path.normpath(out), os.path.getsize(out), "bytes")
