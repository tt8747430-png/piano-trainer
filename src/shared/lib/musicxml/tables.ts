import {
  ARTICULATIONS,
  FERMATAS,
  NOTEHEADS,
  ORNAMENTS,
  type Articulation,
  type Fermata,
  type Notehead,
  type Ornament,
  isBaroque,
  baroqueOrnament,
  BAROQUE_ORNAMENTS,
  type PlainOrnament,
} from '@piano/music'

export const SOFTWARE = 'Piano Trainer'
export const NO_BEAM = 'none'

export const APP_FIELD = 'piano-trainer'

export const LINE_TIE = 1

export const TENTHS_PER_HALF_SPACE = 5

export const DAMPER_PERCENT = 100

export const FORTE_VELOCITY = 90

export const NOTE_TYPES: readonly (readonly [name: string, wholes: number])[] = [
  ['maxima', 8],
  ['long', 4],
  ['breve', 2],
  ['whole', 1],
  ['half', 1 / 2],
  ['quarter', 1 / 4],
  ['eighth', 1 / 8],
  ['16th', 1 / 16],
  ['32nd', 1 / 32],
  ['64th', 1 / 64],
  ['128th', 1 / 128],
  ['256th', 1 / 256],
  ['512th', 1 / 512],
  ['1024th', 1 / 1024],
]

export const typeWholes: ReadonlyMap<string, number> = new Map(NOTE_TYPES)

export const typeOfValue: ReadonlyMap<number, string> = new Map(
  NOTE_TYPES.map(([name, wholes]) => [1 / wholes, name]),
)

function inverse<K extends string>(
  keys: readonly K[],
  table: Readonly<Partial<Record<K, string>>>,
  aliases: readonly (readonly [string, K])[] = [],
): ReadonlyMap<string, K> {
  return new Map([
    ...keys.flatMap((key) => {
      const name = table[key]
      return name === undefined ? [] : [[name, key] as const]
    }),
    ...aliases,
  ])
}

export const ARTICULATION_XML: Readonly<Partial<Record<Articulation, string>>> = {
  staccato: 'staccato',
  staccatissimo: 'staccatissimo',
  accent: 'accent',
  tenuto: 'tenuto',
  marcato: 'strong-accent',
  portato: 'detached-legato',
  stress: 'stress',
  unstress: 'unstress',
  breath: 'breath-mark',
  caesura: 'caesura',
}
export const ARTICULATION_OF = inverse(ARTICULATIONS, ARTICULATION_XML, [
  ['spiccato', 'staccatissimo'],
])

export const WORDED_LINE = '-words'
export const NOTE_LINE = /^note-line-(solid|dashed|arrow|dashed-arrow|wavy)-\d+/
export const LINE_WORDS_HALIGN = { middle: 'center', end: 'right' } as const
export const WEIGHTED_LINES = ['line-thick', 'line-widening', 'line-narrowing'] as const

export const COUNTED_BAR = 'counted bar '

export const CURVED_ARPEGGIO = 'curved arpeggio'
export const SQUARE_BRACKETS = 'notehead in square brackets'
export const FRAME_TEXT = 'frame text'

export const isDashed = (line: string | undefined): boolean =>
  line === 'dashed' || line === 'dotted'

export const UNSEEN_COLOUR = '#00000000'

export const isUnseen = (attrs: Readonly<Record<string, string>>): boolean =>
  attrs['print-object'] === 'no' || attrs.color === UNSEEN_COLOUR

export const TECHNICAL_XML: Readonly<Partial<Record<Articulation, string>>> = {
  upbow: 'up-bow',
  downbow: 'down-bow',
  stopped: 'stopped',
  open: 'open',
}
export const TECHNICAL_OF = inverse(ARTICULATIONS, TECHNICAL_XML, [['open-string', 'open']])

export const CAESURA_XML: Readonly<Partial<Record<Articulation, string>>> = {
  'caesura-thick': 'thick',
  'caesura-short': 'short',
  'caesura-curved': 'curved',
  'caesura-stroke': 'single',
}
export const CAESURA_OF = inverse(ARTICULATIONS, CAESURA_XML)

export const BREATH_XML: Readonly<Partial<Record<Articulation, string>>> = {
  'breath-tick': 'tick',
  'breath-upbow': 'upbow',
  'breath-salzedo': 'salzedo',
}
export const BREATH_OF = inverse(ARTICULATIONS, BREATH_XML, [['comma', 'breath']])

export const FERMATA_XML: Readonly<Record<Fermata, string>> = {
  fermata: 'normal',
  'fermata-very-short': 'double-angled',
  'fermata-short': 'angled',
  'fermata-long': 'square',
  'fermata-very-long': 'double-square',
  'fermata-short-henze': 'half-curve',
  'fermata-long-henze': 'double-dot',
  curlew: 'curlew',
}
export const FERMATA_OF = inverse(FERMATAS, FERMATA_XML)

export const ORNAMENT_XML: Readonly<Partial<Record<PlainOrnament, string>>> = {
  trill: 'trill-mark',
  mordent: 'inverted-mordent',
  'lower-mordent': 'mordent',
  turn: 'turn',
  'inverted-turn': 'inverted-turn',
  'delayed-turn': 'delayed-turn',
  'delayed-inverted-turn': 'delayed-inverted-turn',
  haydn: 'haydn',
  schleifer: 'schleifer',
}
export const ORNAMENT_OF = inverse(
  ORNAMENTS.filter((each) => !isBaroque(each)),
  ORNAMENT_XML,
)

export const BAROQUE_OF: ReadonlyMap<string, Ornament> = new Map(
  BAROQUE_ORNAMENTS.map((ornament) => [baroqueOrnament(ornament).glyph, ornament]),
)

export const NOTEHEAD_XML: Readonly<Record<Notehead, string>> = {
  cross: 'x',
  diamond: 'diamond',
  slash: 'slash',
  triangle: 'triangle',
  square: 'square',
  bracketed: 'normal',
  'square-bracketed': 'normal',
}
export const NOTEHEAD_OF = inverse(
  NOTEHEADS.filter((head) => NOTEHEAD_XML[head] !== 'normal'),
  NOTEHEAD_XML,
)

export const STEPS: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
