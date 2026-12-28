from pathlib import Path

from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import flagOverlapSimple

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'node_modules/@fontsource/noto-music/files/noto-music-music-400-normal.woff2'
OUT = ROOT / 'src/styles/fonts/text-accidentals.woff2'
FAMILY = 'Text Accidentals'

SIGNS = {
    0x266D: (1.15, 0.04),
    0x266E: (1.2, 0.17),
    0x266F: (1.14, 0.2),
    0x1D12A: (1.15, 0.12),
    0x1D12B: (1.15, 0.04),
}

WEIGHT = 0.024

ROOM_BEFORE = 0.04
ROOM_AFTER = 0.02

ASCENT = 0.9
DESCENT = 0.25


def subset(font: TTFont) -> None:
    options = Options()
    options.hinting = False
    options.layout_features = []
    options.name_IDs = ['*']
    options.drop_tables += ['GSUB', 'GPOS', 'GDEF']
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=list(SIGNS))
    subsetter.subset(font)


def set_for_text(font: TTFont) -> None:
    em = font['head'].unitsPerEm
    cmap = font.getBestCmap()
    glyf = font['glyf']
    hmtx = font['hmtx']
    glyphs = font.getGlyphSet()
    weight = round(WEIGHT * em)
    before, after = round(ROOM_BEFORE * em), round(ROOM_AFTER * em)
    for code, (scale, lift) in SIGNS.items():
        name = cmap[code]
        pen = TTGlyphPen(glyphs)
        for shift in (0, weight):
            glyphs[name].draw(TransformPen(pen, (scale, 0, 0, scale, before + shift, round(lift * em))))
        glyph = pen.glyph()
        glyph.flags[0] |= flagOverlapSimple
        glyph.recalcBounds(glyf)
        advance, _ = hmtx[name]
        glyf[name] = glyph
        hmtx[name] = (before + round(advance * scale) + weight + after, glyph.xMin)
    ascent, descent = round(ASCENT * em), round(DESCENT * em)
    hhea, os2 = font['hhea'], font['OS/2']
    hhea.ascent, hhea.descent, hhea.lineGap = ascent, -descent, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = ascent, -descent, 0
    os2.usWinAscent, os2.usWinDescent = ascent, descent


def name(font: TTFont) -> None:
    names = font['name']
    copyright = names.getDebugName(0)
    names.names = []
    for id, text in {
        0: copyright,
        1: FAMILY,
        2: 'Regular',
        3: f'1.000;{FAMILY.replace(" ", "")}-Regular',
        4: FAMILY,
        5: 'Version 1.000; Noto Music 2.003 set for text',
        6: f'{FAMILY.replace(" ", "")}-Regular',
        10: "Noto Music's flat, natural, sharp, double sharp and double flat, set for text.",
        13: 'This Font Software is licensed under the SIL Open Font License, Version 1.1.',
        14: 'https://openfontlicense.org',
    }.items():
        names.setName(text, id, 3, 1, 0x409)
    font['head'].fontRevision = 1.0


def main() -> None:
    font = TTFont(SOURCE, recalcTimestamp=False)
    subset(font)
    set_for_text(font)
    name(font)
    font.flavor = 'woff2'
    font.save(OUT)
    print(f'Wrote {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
