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
    ICONS[k] = icon([(g, 0, 0)], scale=8, wide=24)

ORN = [('trill', 'ornamentTrill', 'Trill'), ('mord', 'ornamentShortTrill', 'Short trill'), ('lmord', 'ornamentMordent', 'Mordent'), ('turn', 'ornamentTurn', 'Turn'),
       ('iturn', 'ornamentTurnInverted', 'Inverted turn'), ('ohaydn', 'ornamentHaydn', 'Haydn ornament'), ('opince', 'ornamentPinceCouperin', 'Pincé'), ('oportv', 'ornamentPortDeVoixV', 'Port de voix'),
       ('oappt', 'ornamentPrecompAppoggTrill', 'Supported appoggiatura trill'), ('oappts', 'ornamentPrecompAppoggTrillSuffix', 'Supported appoggiatura trill with two-note suffix'), ('ocad', 'ornamentPrecompCadence', 'Cadence'),
       ('ocadup', 'ornamentPrecompCadenceUpperPrefix', 'Cadence with upper prefix'), ('ocadupt', 'ornamentPrecompCadenceUpperPrefixTurn', 'Cadence with upper prefix and turn'), ('ocadt', 'ornamentPrecompCadenceWithTurn', 'Cadence with turn'),
       ('odslide', 'ornamentPrecompDescendingSlide', 'Descending slide'), ('odcad', 'ornamentPrecompDoubleCadenceLowerPrefix', 'Double cadence'), ('odcadup', 'ornamentPrecompDoubleCadenceUpperPrefix', 'Double cadence with upper prefix'),
       ('odcadupt', 'ornamentPrecompDoubleCadenceUpperPrefixTurn', 'Double cadence with upper prefix and turn'), ('odcadmu', 'ornamentPrecompInvertedMordentUpperPrefix', 'Double cadence with mordent and upper prefix'), ('omordrel', 'ornamentPrecompMordentRelease', 'Mordent with release'),
       ('omordup', 'ornamentPrecompMordentUpperPrefix', 'Mordent with upper prefix'), ('odcadm', 'ornamentPrecompPortDeVoixMordent', 'Double cadence with mordent'), ('oslide', 'ornamentPrecompSlide', 'Slide'),
       ('osltb2', 'ornamentPrecompSlideTrillSuffixMuffat', 'Slide-trill with two-note suffix (Muffat)'), ('osltda', 'ornamentPrecompSlideTrillDAnglebert', "Slide-trill (D'Anglebert)"), ('osltm1', 'ornamentPrecompSlideTrillMarpurg', 'Slide-trill with one-note suffix (Marpurg)'),
       ('osltmu', 'ornamentPrecompSlideTrillMuffat', 'Slide-trill (Muffat)'), ('osltb', 'ornamentPrecompSlideTrillBach', 'Slide-trill with two-note suffix (J.S. Bach)'), ('otrls', 'ornamentPrecompTrillLowerSuffix', 'Trill with lower suffix'),
       ('otrs2', 'ornamentPrecompTrillSuffixDandrieu', 'Trill with two-note suffix (Dandrieu)'), ('otrm', 'ornamentPrecompTrillWithMordent', 'Trill with mordent'), ('ottm', 'ornamentPrecompTurnTrillBach', 'Turn-trill with two-note suffix (J.S. Bach)'),
       ('ottda', 'ornamentPrecompTurnTrillDAnglebert', "Turn-trill (D'Anglebert)"), ('oschl', 'ornamentSchleifer', 'Schleifer'), ('oshake', 'ornamentShake3', 'Shake'),
       ('otremb', 'ornamentTremblement', 'Tremblement'), ('otrembc', 'ornamentTremblementCouperin', 'Tremblement appuyé'), ('oturnsl', 'ornamentTurnSlash', 'Turn with slash'),
       ('oturnup', 'ornamentTurnUp', 'Turn up'), ('oiturnup', 'ornamentTurnUpS', 'Inverted turn up')]
ORNW = {}
for k, g, n in ORN:
    if g not in names:
        print('missing', g)
        continue
    bp = BoundsPen(gs); draw(bp, [(g, 0, 0)]); x0, y0, x1, y1 = bp.bounds
    wide = (x1 - x0) / max(1, y1 - y0) > 1.7
    ICONS[k] = icon([(g, 0, 0)], scale=10, wide=56) if wide else icon([(g, 0, 0)], box=20)
    if wide:
        ORNW[k] = 1
for k, g in {'jbend': 'brassBend', 'jflip': 'brassFlip', 'jturn': 'brassJazzTurn', 'jsmear': 'brassSmear'}.items():
    ICONS[k] = icon([(g, 0, 0)], box=16)

class Staff:
    def __init__(self, width):
        self.width = width

    def draw(self, pen):
        for i in range(5):
            y = i * SP
            pen.moveTo((0, y - 8)); pen.lineTo((self.width, y - 8)); pen.lineTo((self.width, y + 8)); pen.lineTo((0, y + 8)); pen.closePath()


def staffed(parts, width):
    bp = BoundsPen(gs); draw(bp, parts)
    return parts, width


def keyicon(n):
    sharps = [4, 2.5, 4.5, 3, 1.5, 3.5, 2]
    flats = [2, 3.5, 1.5, 3, 1, 2.5, 0.5]
    pos = sharps if n > 0 else flats
    g = 'accidentalSharp' if n > 0 else 'accidentalFlat'
    lead = (max(abs(n) * 1.0 + 1.6, 8) - abs(n) * 1.0) / 2
    parts = [(g, lead + i * 1.0, pos[i]) for i in range(abs(n))]
    width = max(abs(n) * 1.0 + 1.6, 8) * SP
    sp = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
    k = 4.6 / SP
    ox = (56 - width * k) / 2
    oy = 12 + 2 * SP * k
    t = TransformPen(sp, (k, 0, 0, -k, ox, oy))
    Staff(width).draw(t)
    draw(t, parts)
    return sp.getCommands()


for n in range(-7, 8):
    ICONS['key%d' % n] = keyicon(n)
TSD = {'C': ['timeSigCommon'], 'C|': ['timeSigCutCommon'], 'X': ['timeSigX']}
TS = ['2/4', '2/2', 'C|', '3/2', '3/4', '3/8', '4/4', 'C', '5/4', '5/8', '6/4', '6/8', '7/8', '9/8', '12/8', 'X']


def tsicon(t):
    if t in TSD:
        return icon([(TSD[t][0], 0, 0)], box=18)
    a, b = t.split('/')
    def row(num, dy):
        w = sum(gs[gname('timeSig' + c)].width for c in num) / SP
        x, out = -w / 2, []
        for c in num:
            out.append(('timeSig' + c, x, dy)); x += gs[gname('timeSig' + c)].width / SP
        return out
    return icon(row(a, 1) + row(b, -1), box=20)


TSID = {t: 'ts' + t.replace('/', '_').replace('|', 'cut') for t in TS}
for t in TS:
    ICONS[TSID[t]] = tsicon(t)
for k, g in {'ka3b': 'accidentalTripleFlat', 'ka2b': 'accidentalDoubleFlat', 'kab': 'accidentalFlat', 'kan': 'accidentalNatural', 'kas': 'accidentalSharp', 'ka2s': 'accidentalDoubleSharp', 'ka3s': 'accidentalTripleSharp'}.items():
    ICONS[k] = icon([(g, 0, 0)], scale=7, wide=24)
KEYW = ['key%d' % n for n in range(-7, 8)]

CLEFS = {'clef': ('gClef', 1, -2), 'bclef': ('fClef', 3, 10), 'aclef': ('cClef', 2, 4), 'tclef': ('cClef', 3, 6), 'trb8': ('gClef8vb', 1, -2), 'perc': ('unpitchedPercussionClef1', 2, None),
         'perc2': ('unpitchedPercussionClef2', 2, None), 'tab6': ('6stringTabClef', 2, None), 'tab4': ('4stringTabClef', 2, None), 'alto8b': ('cClef8vb', 2, 4), 'bass15b': ('fClef15mb', 3, 10),
         'bass15a': ('fClef15ma', 3, 10), 'bass8b': ('fClef8vb', 3, 10), 'bass8a': ('fClef8va', 3, 10), 'frviolin': ('gClef', 0, -4), 'invis': (None, 2, None), 'indian': ('indianDrumClef', 2, None),
         'trb15b': ('gClef15mb', 1, -2), 'trb15a': ('gClef15ma', 1, -2), 'trb8a': ('gClef8va', 1, -2), 'sopr': ('cClef', 0, 0), 'barf': ('fClef', 2, 8), 'mezzo': ('cClef', 1, 2),
         'barc': ('cClef', 4, 8), 'subbass': ('fClef', 4, 12), 'ten8b': ('cClef8vb', 3, 6)}


class Bar:
    def __init__(self, x0, x1, y):
        self.x0, self.x1, self.y = x0, x1, y

    def draw(self, pen):
        pen.moveTo((self.x0, self.y - 8)); pen.lineTo((self.x1, self.y - 8)); pen.lineTo((self.x1, self.y + 8)); pen.lineTo((self.x0, self.y + 8)); pen.closePath()


def clef(glyph, origin, c):
    width = 8 * SP
    sp = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
    k = 2.9 / SP
    t = TransformPen(sp, (k, 0, 0, -k, (26 - width * k) / 2, 13 + 2 * SP * k))
    Staff(width).draw(t)
    if glyph:
        draw(t, [(glyph, 0.5, origin)])
    if c is not None:
        x = 4.6
        draw(t, [('noteheadWhole', x, c / 2)])
        nw = gs[gname('noteheadWhole')].width / SP
        steps = list(range(-2, c - 1, -2)) if c <= -2 else list(range(10, c + 1, 2)) if c >= 10 else []
        for st in steps:
            Bar((x - 0.4) * SP, (x + nw + 0.4) * SP, st / 2 * SP).draw(t)
    return sp.getCommands()


CLEFW = []
for k, (g, o, c) in CLEFS.items():
    ICONS[k] = clef(g, o, c)
    CLEFW.append(k)


def hook(n, up):
    g = {'8': 'ottava', '15': 'quindicesima', '22': 'ventiduesima'}[n]
    w = gs[gname(g)].width / SP
    sp = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
    bp = BoundsPen(gs); draw(bp, [(g, 0, 0)]); x0, y0, x1, y1 = bp.bounds
    k = 20 / (y1 - y0 + 0.6 * SP)
    t = TransformPen(sp, (k, 0, 0, -k, (24 - (w + 0.9) * k * SP) / 2 + 12, 20))
    draw(t, [(g, 0, 0)])
    top = y1 if up else y0
    hx = (w + 0.25) * SP
    Bar(hx, hx + 0.6 * SP, top).draw(t)
    Bar0 = type('V', (), {'draw': lambda self, pen: (pen.moveTo((hx + 0.6 * SP - 16, top)), pen.lineTo((hx + 0.6 * SP + 16, top)), pen.lineTo((hx + 0.6 * SP + 16, top + (-0.7 if up else 0.7) * SP)), pen.lineTo((hx + 0.6 * SP - 16, top + (-0.7 if up else 0.7) * SP)), pen.closePath())})
    Bar0().draw(t)
    return sp.getCommands()


for k, (n, up) in {'8va': ('8', True), '15ma': ('15', True), '22ma': ('22', True), '8vb': ('8', False), '15mb': ('15', False), '22mb': ('22', False)}.items():
    ICONS[k] = hook(n, up)
OTTW = ['8va', '15ma', '22ma', '8vb', '15mb', '22mb']
PTFAM = [
    ('Choral', ['con bocca chiusa', 'vocalTongueFingerClickStockhausen', 'vocalMouthClosed', 'vocalMouthSlightlyOpen', 'vocalMouthOpen', 'vocalMouthWideOpen', 'vocalMouthPursed', 'vocalNasalVoice', 'vocalFingerClickStockhausen', 'vocalTongueClickStockhausen']),
    ('Strings', ['alla chitarra', 'a.s.t.', 'arco', 'au talon', 'col legno battuto', 'col legno', 'col legno tratto', 'détaché', 'flautando', 'jeté', 'martelé', 'martellato', 'pizz.', 'p.s.t.', "punta d'arco", 'saltando', 'spicc.',
                 'stringsJeteAbove', 'stringsBowBehindBridgeFourStrings', 'stringsBowBehindBridgeOneString', 'stringsBowBehindBridgeThreeStrings', 'stringsBowBehindBridgeTwoStrings', 'stringsBowOnTailpiece', 'stringsBowOnBridge', 'pluckedFingernailFlick', 'stringsChangeBowDirection',
                 'stringsDownBowTurned', 'stringsFouette', 'stringsUpBowTurned', 'stringsHarmonic', 'stringsHalfHarmonic', 'pluckedLeftHandPizzicato', 'stringsDownBowTowardsBody', 'stringsDownBowAwayFromBody', 'stringsOverpressureDownBow', 'stringsMuteOn',
                 'stringsOverpressurePossibileDownBow', 'stringsOverpressureUpBow', 'stringsOverpressurePossibileUpBow', 'stringsMuteOff', 'pluckedSnapPizzicatoAbove', 'stringsThumbPosition', 'stringsUpBow', 'sul pont.', 'sul tasto']),
    ('Guitar', ['AH', 'guitarBarreFull', 'guitarBarreHalf', 'guitarClosePedal', 'guitarFadeIn', 'guitarFadeOut', 'guitarGolpe', 'guitarHalfOpenPedal', 'guitarOpenPedal', 'P.M.', 'guitarWideVibratoStroke'] + ['guitarString%d' % i for i in range(10)] + ['guitarStrumDown', 'guitarStrumUp', 'guitarVolumeSwell', 'NH', 'PH']),
    ('Wind', ['aeolian', 'air', 'flt.', 'flz.', 'f.t.', 'frull.', 'key clicks', 'slap-tongue', 'whistle tone', 'windClosedHole', 'windMouthpiecePop', 'windSharpEmbouchure', 'windLessTightEmbouchure', 'windRimOnly', 'windTrillKey', 'windOpenHole', 'windReedPositionNormal', 'windReedPositionOut',
              'windReedPositionIn', 'windRelaxedEmbouchure', 'windHalfClosedHole2', 'windFlatEmbouchure', 'windHalfClosedHole3', 'windVeryTightEmbouchure', 'windHalfClosedHole1', 'windThreeQuartersClosedHole', 'windMultiphonicsBlackStem', 'windWeakAirPressure', 'windStrongAirPressure', 'windTightEmbouchure']),
    ('Brass', ['brassMuteHalfClosed', 'brassHarmonMuteClosed', 'brassHarmonMuteStemHalfLeft', 'brassHarmonMuteStemHalfRight', 'brassHarmonMuteStemOpen', 'brassMuteClosed', 'brassMuteOpen', 'brassValveTrill', 'harmon mute stem in', 'harmon mute stem out', 'harmon mute', 'bucket mute', 'cuivré', 'cup mute', 'open', 'plunger mute', 'stopped', 'straight mute']),
    ('Unpitched Percussion', ['L', 'R', 'pictCenter2', 'pictCenter1', 'center', 'pictRimShotOnStem', 'pictOpenRimShot', 'pictChokeCymbal', 'pictScrapeAroundRim', 'pictRim1', 'pictRim2', 'pictRim3', 'pictEdgeOfCymbal', 'edge', 'pictCenter3', 'pictBellOfCymbal', 'pictStickShot', 'muffled', 'pictNormalPosition',
                              'pictDamp1', 'pictOpen', 'pictDamp2', 'pictTurnRightStem', 'pictHalfOpen1', 'pictHalfOpen2', 'pictScrapeAroundRimClockwise', 'pictTurnLeftStem', 'pictTurnRightLeftStem', 'pictScrapeCenterToEdge', 'snares off', 'snares on', 'pictDamp3']),
    ('Pitched Percussion', ['pictBeaterBow', 'pictBeaterMetalHammer', 'pictBeaterGuiroScraper', 'pictBeaterKnittingNeedle', 'pictBeaterSpoonWoodenMallet', 'p.d.l.t.', 'pictBeaterHardGlockenspielUp', 'pictBeaterSoftGlockenspielUp', 'pictBeaterSoftXylophoneUp', 'pictBeaterMediumXylophoneUp',
                            'pictBeaterHardXylophoneUp', 'pictBeaterWoodXylophoneUp', 'pictBeaterBrassMalletsUp', 'pictBeaterSuperballUp', 'pictBeaterBox', 'pictBeaterSoftYarnUp', 'pictBeaterMediumYarnUp', 'pictBeaterHardYarnUp', 'pictBeaterWireBrushesUp', 'pictBeaterFingernails', 'pictBeaterFinger',
                            'pictDeadNoteStem', 'pictBeaterTrianglePlain', 'pictSwishStem', 'pictBeaterTriangleUp', 'pictVibMotorOff', '½ Ped.', 'l.v.', 'motor off', 'motor on', 'Ped.', 'xylo']),
]
DORNAME = {'vocalMouthClosed': 'Mouth closed', 'vocalMouthSlightlyOpen': 'Mouth slightly open', 'vocalMouthOpen': 'Mouth open', 'vocalMouthWideOpen': 'Mouth wide open', 'vocalMouthPursed': 'Mouth pursed',
           'vocalNasalVoice': 'Nasal voice', 'vocalFingerClickStockhausen': 'Finger click', 'vocalTongueClickStockhausen': 'Tongue click', 'vocalTongueFingerClickStockhausen': 'Tongue and finger click',
           'stringsBowOnBridge': 'Bow on bridge', 'stringsBowOnTailpiece': 'Bow on tailpiece', 'stringsHalfHarmonic': 'Half-harmonic', 'stringsHarmonic': 'Natural harmonic', 'pluckedLeftHandPizzicato': 'LH pizzicato',
           'pluckedSnapPizzicatoAbove': 'Bartok/snap pizzicato', 'stringsJeteAbove': 'Jeté', 'stringsUpBow': 'Upbow', 'stringsOverpressureDownBow': 'Overpressure, downbow', 'stringsOverpressureUpBow': 'Overpressure, upbow',
           'stringsOverpressureNoDirection': 'Overpressure', 'pluckedFingernailFlick': 'Nail pizzicato', 'windClosedHole': 'Closed hole', 'windOpenHole': 'Open hole', 'windRimOnly': 'Rim only', 'windMouthpiecePop': 'Mouthpiece pop',
           'brassHarmonMuteClosed': 'Harmon mute, stem in', 'brassHarmonMuteStemOpen': 'Harmon mute, stem out', 'brassMuteClosed': 'Stopped', 'brassMuteOpen': 'Open', 'brassMuteHalfClosed': 'Half-muted',
           'pictCenter1': 'Centre', 'pictRim1': 'Rim', 'pictRimShotOnStem': 'Rim shot', 'pictChokeCymbal': 'Choke', 'pictEdgeOfCymbal': 'Edge (cymbals)', 'pictDamp1': 'Damp', 'pictOpen': 'Open', 'pictHalfOpen1': 'Half-open',
           'pictStickShot': 'Stick shot', 'pictDeadNoteStem': 'Dead stroke', 'pictSwishStem': 'Swish', 'pictVibMotorOff': 'Motor off', 'guitarOpenPedal': 'Open', 'guitarClosePedal': 'Closed', 'guitarHalfOpenPedal': 'Half-open',
           'guitarLeftHandTapping': 'Left-hand tap', 'guitarRightHandTapping': 'Right hand tap'}
PTOUT = []
for fam, items in PTFAM:
    rows = []
    for it in items:
        if it in names:
            k = 'pt_' + it
            ICONS[k] = icon([(it, 0, 0)], box=16)
            rows.append([k, '', DORNAME.get(it, names[it]['description'])])
        else:
            rows.append(['pw_' + ''.join(c for c in it.lower() if c.isalnum()) + '_' + fam[:2].lower(), it, it])
    PTOUT.append([fam, rows])
for k, g in {'acc': 'articAccentAbove', 'stacc': 'articStaccatoAbove', 'marc': 'articMarcatoAbove', 'ten': 'articTenutoAbove', 'stiss': 'articStaccatissimoAbove', 'port': 'articTenutoStaccatoAbove',
             'stress': 'articStressAbove', 'unstress': 'articUnstressAbove', 'stroke': 'articStaccatissimoStrokeAbove'}.items():
    ICONS[k] = icon([(g, 0, 0)], scale=9, wide=24)
for k, g in {'brv': 'metNoteDoubleWhole', 'w': 'metNoteWhole', 'h': 'metNoteHalfUp', 'q': 'metNoteQuarterUp', 'e': 'metNote8thUp', 's': 'metNote16thUp', 't': 'metNote32ndUp', 'x': 'metNote64thUp',
             'n': 'accidentalNatural', 'b': 'accidentalFlat', 'sh': 'accidentalSharp'}.items():
    ICONS[k] = icon([(g, 0, 0)], scale=6, wide=24)
for k, parts in {'bb': ['accidentalDoubleFlat'], 'x2': ['accidentalDoubleSharp'], 'tf': ['accidentalTripleFlat'], 'ts': ['accidentalTripleSharp'], 'nsh': ['accidentalNaturalSharp'], 'nfl': ['accidentalNaturalFlat'],
                  'qs': ['accidentalQuarterToneSharpStein'], 'tqs': ['accidentalThreeQuarterTonesSharpStein'], 'qf': ['accidentalQuarterToneFlatStein'], 'tqf': ['accidentalThreeQuarterTonesFlatZimmermann'],
                  'ks': ['accidentalKomaSharp'], 'bks': ['accidentalBakiyeSharp'], 'kms': ['accidentalKucukMucennebSharp'], 'bms': ['accidentalBuyukMucennebSharp'], 'kf': ['accidentalKomaFlat'], 'bkf': ['accidentalBakiyeFlat'],
                  'kmf': ['accidentalKucukMucennebFlat'], 'bmf': ['accidentalBuyukMucennebFlat'], 'sori': ['accidentalSori'], 'koron': ['accidentalKoron'], 'paren': ['accidentalParensLeft', 'accidentalSharp', 'accidentalParensRight'],
                  'rest': ['restQuarter'], 'rpt': ['repeat1Bar'], 'grace': ['graceNoteAppoggiaturaStemUp'], 'acciac': ['graceNoteAcciaccaturaStemUp'],
                  'dot': ['metNoteQuarterUp', 'metAugmentationDot'], 'ddot': ['metNoteQuarterUp', 'metAugmentationDot', 'metAugmentationDot'], 'tdot': ['metNoteQuarterUp', 'metAugmentationDot', 'metAugmentationDot', 'metAugmentationDot'],
                  'stopped': ['brassMuteClosed'], 'open': ['brassMuteOpen'], 'ubow': ['stringsUpBow'], 'dbow': ['stringsDownBow'], 'scoop': ['brassScoop'], 'plop': ['brassPlop'], 'doit': ['brassDoitMedium'],
                  'fall': ['brassFallRoughMedium'], 'breath': ['breathMarkComma']}.items():
    ICONS[k] = icon(word(parts, 0.15), scale=6, wide=24)
STRIP = {'Clef': [('gClef', 0, 0)], 'Key': [('accidentalSharp', 0, 0.5), ('accidentalSharp', 1.1, -1)], 'Time': [('timeSig3', 0, 1), ('timeSig4', 0, -1)], 'Dynamics': [('dynamicForte', 0, 0)], 'Ornaments': [('ornamentTrill', 0, 0)], 'Holds and pauses': [('fermataAbove', 0, 0)], 'Pedals': [('stringsUpBow', 0, 0), ('stringsDownBow', 1.5, 0)], 'Tempo': [('metNoteQuarterUp', 0, 0)]}
STRIPI = {k: icon(v, box=22) for k, v in STRIP.items()}
WIDE = [t for t in ICONS if all(c in DYN for c in t)] + list(HP) + list(ORNW) + KEYW
for k, g in {'cond2': 'conductorBeat2Simple', 'cond3': 'conductorBeat3Simple', 'cond4': 'conductorBeat4Simple', 'cond2c': 'conductorBeat2Compound', 'cond3c': 'conductorBeat3Compound', 'cond4c': 'conductorBeat4Compound', 'condstrong': 'conductorStrongBeat', 'condweak': 'conductorWeakBeat', 'condleft': 'conductorLeftBeat', 'condright': 'conductorRightBeat', 'condunc': 'conductorUnconducted'}.items():
    ICONS[k] = icon([(g, 0, 0)], scale=7, wide=24)
JAZZB = {'plop': ('brassPlop', -1), 'scoop': ('brassScoop', -1), 'doit': ('brassDoitShort', 1), 'djdoitm': ('brassDoitMedium', 1), 'djdoitl': ('brassDoitLong', 1), 'fall': ('brassFallLipShort', 1), 'djfallm': ('brassFallLipMedium', 1), 'djfalll': ('brassFallLipLong', 1),
         'djliftw': ('brassLiftMedium', -1), 'djlifts': ('brassLiftSmoothMedium', -1), 'djfallw': ('brassFallRoughMedium', 1), 'djfallst': ('brassFallSmoothMedium', 1)}
for k, (g, side) in JAZZB.items():
    nw = gs[gname('noteheadBlack')].width / SP
    ICONS[k] = icon([('noteheadBlack', 0, 0), (g, nw + 0.15, 0) if side > 0 else (g, -gs[gname(g)].width / SP - 0.15, 0)], scale=6, wide=24)
json.dump({'tiles': ICONS, 'strip': STRIPI, 'wide': WIDE + OTTW, 'clefs': CLEFW, 'ptfam': PTOUT}, open(OUT, 'w'), separators=(',', ':'))
print(len(ICONS), 'tiles', len(STRIPI), 'strip')
