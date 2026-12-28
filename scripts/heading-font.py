#!/usr/bin/env python3
"""The Chinese face of the first screen: Noto Sans SC (SIL OFL 1.1), bold, cut down to the characters in use.

    python3 scripts/heading-font.py NotoSansSC.ttf

Needs `pip install fonttools brotli`. The font: https://github.com/google/fonts/tree/main/ofl/notosanssc
All other headings are set in the face of the text. The website's tests compare headings.txt with what
site/src/home/play says, so a new line with a new character is noticed.
"""
import pathlib, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

root = pathlib.Path(__file__).resolve().parent.parent
said = "".join(f.read_text(encoding="utf8") for f in (root / "site/src/home/play").glob("*.tsx"))
chars = "".join(sorted({c for c in said if c >= "\u2e80" or c in "…—"}))
fonts = root / "site/src/fonts"
(fonts / "headings.txt").write_text(chars + "\n", encoding="utf8")
font = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {"wght": 700})
options = subset.Options(layout_features=["*"], flavor="woff2")
cut = subset.Subsetter(options)
cut.populate(text=chars)
cut.subset(font)
subset.save_font(font, str(fonts / "headline-sc.woff2"), options)
print(len(chars), "characters,", (fonts / "headline-sc.woff2").stat().st_size, "bytes")
