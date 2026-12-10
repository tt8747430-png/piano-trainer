import json
import os
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
FONT, NAMES = sys.argv[1], sys.argv[2]
OUT = os.path.join(HERE, 'bravura.json')

font = TTFont(FONT)
gs = font.getGlyphSet()
cmap = font.getBestCmap()
names = json.load(open(NAMES))
SP = 250


def gname(smufl):
    return cmap[int(names[smufl]['codepoint'][2:], 16)]


def draw(pen, parts):
    for name, dx, dy in parts:
        gs[gname(name)].draw(TransformPen(pen, (1, 0, 0, 1, dx * SP, dy * SP)))


def word(glyphs, gap=0.0):
    parts, x = [], 0.0
    for name in glyphs:
        parts.append((name, x, 0))
        x += gs[gname(name)].width / SP + gap
    return parts


def icon(parts, box=20, size=24, scale=None, wide=24):
    bp = BoundsPen(gs)
    draw(bp, parts)
    x0, y0, x1, y1 = bp.bounds
    w, h = x1 - x0, y1 - y0
    k = min(scale / SP, (wide - 2) / w) if scale else box / max(w, h)
    ox = (wide - w * k) / 2 - x0 * k
    oy = (size + h * k) / 2 + y0 * k
    sp = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
    draw(TransformPen(sp, (k, 0, 0, -k, ox, oy)), parts)
    return sp.getCommands()


DYN = {'p': 'dynamicPiano', 'm': 'dynamicMezzo', 'f': 'dynamicForte', 'r': 'dynamicRinforzando', 's': 'dynamicSforzando', 'z': 'dynamicZ', 'n': 'dynamicNiente'}
dyn = lambda t: icon(word([DYN[c] for c in t], -0.16), scale=9, wide=56)

ICONS = {}
for t in ['pppp', 'ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff', 'ffff', 'fz', 'ffz', 'rfz', 'rffz', 'sfz', 'sffz', 'mfz', 'sf', 'rf', 'sfp', 'sfpp']:
    ICONS[t] = dyn(t)
HP = {'cresc': ['dynamicCrescendoHairpin'], 'dim': ['dynamicDiminuendoHairpin'], 'mdvr': ['dynamicDiminuendoHairpin', 'dynamicCrescendoHairpin'], 'mdv': ['dynamicCrescendoHairpin', 'dynamicDiminuendoHairpin']}
for k, v in HP.items():
    ICONS[k] = icon(word(v, 0.1), scale=7, wide=56)
for k, g in {'ferm': 'fermataAbove', 'fshort': 'fermataShortAbove', 'flong': 'fermataLongAbove', 'fvshort': 'fermataVeryShortAbove', 'fvlong': 'fermataVeryLongAbove', 'fhshort': 'fermataShortHenzeAbove', 'fhlong': 'fermataLongHenzeAbove', 'curlew': 'curlewSign', 'breath': 'breathMarkComma', 'btick': 'breathMarkTick', 'bupbow': 'breathMarkUpbow', 'bsalz': 'breathMarkSalzedo', 'caes': 'caesura', 'caesthick': 'caesuraThick', 'caesshort': 'caesuraShort', 'caescurve': 'caesuraCurved', 'caesstroke': 'caesuraSingleStroke'}.items():
    ICONS[k] = icon([(g, 0, 0)], box=18)
STRIP = {'Clef': [('gClef', 0, 0)], 'Key': [('accidentalSharp', 0, 0.5), ('accidentalSharp', 1.1, -1)], 'Time': [('timeSig3', 0, 1), ('timeSig4', 0, -1)], 'Dynamics': [('dynamicForte', 0, 0)], 'Ornaments': [('ornamentTrill', 0, 0)], 'Holds and pauses': [('fermataAbove', 0, 0)], 'Pedals': [('stringsUpBow', 0, 0), ('stringsDownBow', 1.5, 0)], 'Tempo': [('metNoteQuarterUp', 0, 0)]}
STRIPI = {k: icon(v, box=22) for k, v in STRIP.items()}
WIDE = [t for t in ICONS if all(c in DYN for c in t)] + list(HP)
json.dump({'tiles': ICONS, 'strip': STRIPI, 'wide': WIDE}, open(OUT, 'w'), separators=(',', ':'))
print(len(ICONS), 'tiles', len(STRIPI), 'strip')
