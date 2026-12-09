"""Cut the two site fonts down to Latin and write them as WOFF2.

Not part of the build: the output is committed. Run it again only to change
the character set or the fonts.

Sources (SIL Open Font License 1.1, no reserved font names), from the
google/fonts repository:
  Newsreader[opsz,wght].ttf
    https://github.com/google/fonts/blob/991ce1de6075188e6b8977a5aa9fcd3610a4e946/ofl/newsreader/
    sha256 8a08d13f8a6c0d51be379a60af84f945f65369a67e509ee3c3bdcc421254d7c1
  AtkinsonHyperlegibleNext[wght].ttf
    https://github.com/google/fonts/blob/66eef70728ca29f28c31cdc5e7947f2c2de73e8d/ofl/atkinsonhyperlegiblenext/
    sha256 5a455d1cfa099b601ab70751bb9673e8fe1854dc4500c80e1a220d0d75e31745
Their licences are committed next to the output in public/fonts/.

Usage, with the two .ttf files downloaded into a folder of their own:
  python3 -m venv <venv> && <venv>/bin/pip install fonttools brotli
  <venv>/bin/python -I scripts/subset-fonts.py <folder with the .ttf files>

Writes public/fonts/*.woff2 and src/styles/fonts.css, then prints the sizes.
"""

import io
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS_DIR = os.path.join(ROOT, "public", "fonts")
CSS_PATH = os.path.join(ROOT, "src", "styles", "fonts.css")

# Google Fonts' "latin" subset, the arrows, and the letters of the maker's
# name (Serbian and Croatian Latin: c-acute, c-caron, d-stroke, s-caron,
# z-caron), which the footer prints on every page.
LATIN = (
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,"
    "U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,"
    "U+2215,U+FEFF,U+FFFD"
)
NAME_LETTERS = "U+0106-010D,U+0110-0111,U+0160-0161,U+017D-017E"

FACES = [
    {
        "source": "Newsreader[opsz,wght].ttf",
        "output": "newsreader-500-latin.woff2",
        "family": "Newsreader",
        "css_weight": "500",
        # Headlines only, at weight 500. The optical-size axis stays (24 to 72)
        # so large headlines get the finer display drawing.
        "limits": {"wght": 500, "opsz": (24, 72)},
    },
    {
        "source": "AtkinsonHyperlegibleNext[wght].ttf",
        "output": "atkinson-hyperlegible-next-latin.woff2",
        "family": "Atkinson Hyperlegible Next",
        "css_weight": "400 700",
        # Text at 400, headings and labels at 700: one variable file is smaller than two.
        "limits": {"wght": (400, 700)},
    },
]


def parse_ranges(spec):
    codepoints = []
    for part in spec.split(","):
        part = part.strip().replace("U+", "")
        if "-" in part:
            start, end = part.split("-")
            codepoints.extend(range(int(start, 16), int(end, 16) + 1))
        else:
            codepoints.append(int(part, 16))
    return codepoints


def to_unicode_range(codepoints):
    """Collapse sorted code points into a CSS unicode-range value."""
    ranges = []
    points = sorted(set(codepoints))
    start = prev = points[0]
    for cp in points[1:]:
        if cp == prev + 1:
            prev = cp
            continue
        ranges.append((start, prev))
        start = prev = cp
    ranges.append((start, prev))
    return ", ".join(
        f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in ranges
    )


def cut(source_dir, face, codepoints):
    font = TTFont(os.path.join(source_dir, face["source"]))
    font = instancer.instantiateVariableFont(font, face["limits"])
    # Round-trip so the subsetter sees complete variation tables.
    buffer = io.BytesIO()
    font.save(buffer)
    buffer.seek(0)
    font = TTFont(buffer)

    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.hinting = False
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)

    covered = sorted(
        cp for cp in font.getBestCmap().keys() if cp >= 0x20 and cp != 0xFEFF
    )
    path = os.path.join(FONTS_DIR, face["output"])
    font.flavor = "woff2"
    font.save(path)
    return path, covered


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    source_dir = sys.argv[1]
    codepoints = parse_ranges(LATIN + "," + NAME_LETTERS)
    os.makedirs(FONTS_DIR, exist_ok=True)

    blocks = []
    total = 0
    for face in FACES:
        path, covered = cut(source_dir, face, codepoints)
        size = os.path.getsize(path)
        total += size
        print(f"{face['output']}: {size} bytes, {len(covered)} characters")
        blocks.append(
            "@font-face {\n"
            f"  font-family: '{face['family']}';\n"
            "  font-style: normal;\n"
            f"  font-weight: {face['css_weight']};\n"
            "  font-display: swap;\n"
            f"  src: url('/fonts/{face['output']}') format('woff2');\n"
            f"  unicode-range: {to_unicode_range(covered)};\n"
            "}\n"
        )
    print(f"total: {total} bytes ({total / 1000:.1f} KB)")

    with open(CSS_PATH, "w", encoding="utf-8") as css:
        css.write(
            "/* Generated by scripts/subset-fonts.py. Do not edit by hand.\n"
            "   unicode-range lists exactly the characters each file carries. */\n\n"
        )
        css.write("\n".join(blocks))


if __name__ == "__main__":
    main()
