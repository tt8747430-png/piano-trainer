import {
  ARTICULATIONS,
  FERMATAS,
  NOTEHEADS,
  ORNAMENTS,
  type Articulation,
  type Fermata,
  type Notehead,
  type Ornament,
} from '@/shared/lib/music'

export const APP_FIELD = 'piano-trainer'

export const TENTHS_PER_HALF_SPACE = 5

export const DAMPER_PERCENT = 100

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
  scoop: 'scoop',
  plop: 'plop',
  doit: 'doit',
  fall: 'falloff',
}
export const ARTICULATION_OF = inverse(ARTICULATIONS, ARTICULATION_XML, [
  ['spiccato', 'staccatissimo'],
])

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

export const ORNAMENT_XML: Readonly<Partial<Record<Ornament, string>>> = {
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
export const ORNAMENT_OF = inverse(ORNAMENTS, ORNAMENT_XML)

export const NOTEHEAD_XML: Readonly<Record<Notehead, string>> = {
  cross: 'x',
  diamond: 'diamond',
  slash: 'slash',
  triangle: 'triangle',
  square: 'square',
  bracketed: 'normal',
}
export const NOTEHEAD_OF = inverse(
  NOTEHEADS.filter((head) => head !== 'bracketed'),
  NOTEHEAD_XML,
)
