import {
  CLEFS,
  endingOfNumbers,
  EXPRESSIONS,
  MID_BARLINES,
  expressionWords,
  OCTAVE_LINES,
  ORNAMENTS,
  PEDAL_CODES,
  PEDAL_LEVEL_CODES,
  PEDALS,
  TECHNIQUE_ARTICULATIONS,
  TECHNIQUE_CODES,
  TICKS_PER_BEAT,
  TRILL_ACCIDENTALS,
  JAZZ_MARKS,
  type Articulation,
  type Clef,
  type OctaveLine,
} from '@piano/music'
import { TUPLET_COUNTS } from '@piano/music/notation'
import {
  HOLD_CODES,
  ornamentCode,
  TRILL_CODES,
  type BarMarkChoice,
  type EditorAction,
} from '@/features/edit-score'

const typedName = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[\s.-]+/g, '')

const packed = (text: string) => text.toLowerCase().replace(/\s+/g, '')
const signed = (size: number, sign: string | undefined) => (sign === '-' ? -size : size)

const INTERVAL = /^([+-])?([1-9]|1[0-5])$/
export function typedInterval(text: string) {
  const typed = packed(text)
  const moves = typed.startsWith('t')
  const sizes = (moves ? typed.slice(1) : typed).split(',').map((each) => INTERVAL.exec(each))
  const steps = sizes.flatMap((found) => (found ? [signed(Number(found[2]) - 1, found[1])] : []))
  return steps.length < sizes.length || (moves && steps.length > 1) ? null : { moves, steps }
}

const TUPLET = /^([2-9])(?::([1-9]))?$/
export function typedTuplet(text: string) {
  const [, num, numbase] = TUPLET.exec(packed(text)) ?? []
  const count = TUPLET_COUNTS.find((each) => String(each) === num)
  if (count === undefined) return null
  return { count, inPlaceOf: numbase === undefined ? undefined : Number(numbase) }
}

const MOVE = /^([+-]?)(\d+(?:\.\d+)?)(?:\/(\d+))?$/
export function typedMove(text: string): number | null {
  const typed = MOVE.exec(packed(text))
  if (!typed) return null
  const [, sign, size, over] = typed
  const ticks = Math.round((Number(size) / (over ? Number(over) : 1)) * TICKS_PER_BEAT)
  return ticks === 0 || !Number.isFinite(ticks) ? null : signed(ticks, sign)
}

const BARS = /^([+-])(\d{1,3})$/
const BARLINES: Readonly<Record<string, BarMarkChoice>> = {
  '||': 'double',
  '|:': 'repeatStart',
  ':|': 'repeatEnd',
  end: 'final',
  '|]': 'final',
  ':|:': 'repeatBoth',
  '|': 'plain',
  single: 'plain',
  double: 'double',
  final: 'final',
  heavy: 'heavy',
  dashed: 'dashed',
  dotted: 'dotted',
  tick: 'tick',
  short: 'short',
}
const MID_BARLINE = /^mid(.+)$/

function typedMidBarline(typed: string): EditorAction | null {
  const written = MID_BARLINE.exec(typed)?.[1]
  const barline = MID_BARLINES.find((each) => each === BARLINES[written ?? ''])
  return barline ? { type: 'midBarline', barline } : null
}

export function typedBars(text: string): EditorAction | null {
  const typed = packed(text)
  const inside = typedMidBarline(typed)
  if (inside) return inside
  const choice = BARLINES[typed]
  if (choice) return { type: 'barMarks', choice }
  const counted = BARS.exec(typed)
  return counted ? { type: 'barsBy', count: signed(Number(counted[2]), counted[1]) } : null
}

const HOLDS: ReadonlyMap<string, Articulation> = new Map(
  Object.entries(HOLD_CODES).map(([code, articulation]) => [typedName(code), articulation]),
)

export const typedHold = (text: string) =>
  HOLDS.get(typedName(text) === 'comma' ? 'breath' : typedName(text))

const CLEF_NAMES: Readonly<Record<string, Clef>> = {
  ...Object.fromEntries(CLEFS.map((clef) => [typedName(clef), clef])),
  g: 'treble',
  f: 'bass',
  c: 'alto',
  treble8ba: 'treble-8vb',
  treble8: 'treble-8vb',
  treble15: 'treble-15ma',
  bass8ba: 'bass-8vb',
  bass8: 'bass-8vb',
  bass15: 'bass-15ma',
}

export const typedClef = (text: string) => CLEF_NAMES[typedName(text)]

const OCTAVE_LINE_NAMES: Readonly<Record<string, OctaveLine>> = {
  ...Object.fromEntries(OCTAVE_LINES.map((each) => [each, each])),
  '8': '8va',
  '8ba': '8vb',
  '15': '15ma',
  '15ba': '15mb',
}

export const typedOctaveLine = (text: string) => OCTAVE_LINE_NAMES[typedName(text)]

const REPEATS: Readonly<Record<string, BarMarkChoice>> = {
  dc: 'dc',
  dacapo: 'dc',
  dacapoalfine: 'dc-fine',
  dacapoalcoda: 'dc-coda',
  dalsegno: 'ds',
  dalsegnoalfine: 'ds-fine',
  dalsegnoalcoda: 'ds-coda',
  dcalfine: 'dc-fine',
  dcalcoda: 'dc-coda',
  ds: 'ds',
  dsalfine: 'ds-fine',
  dsalcoda: 'ds-coda',
  segno: 'segno',
  coda: 'coda',
  tocoda: 'toCoda',
  fine: 'fine',
  '%': 'barRepeat1',
  '%1': 'barRepeat1',
  '%2': 'barRepeat2',
  '%4': 'barRepeat4',
}

const NEXT_ENDINGS: ReadonlySet<string> = new Set(['end', 'ending', 'add'])

export function typedRepeat(text: string): EditorAction | null {
  const choice = REPEATS[typedName(text)]
  if (choice) return { type: 'barMarks', choice, turnsOn: true }
  if (NEXT_ENDINGS.has(typedName(text))) return { type: 'addEndings' }
  const ending = endingOfNumbers(text)
  return ending && { type: 'ending', ending }
}

const ORNAMENT_ACTIONS: Readonly<Record<string, readonly EditorAction[]>> = {
  ...Object.fromEntries(
    ORNAMENTS.map((ornament) => [
      typedName(ornamentCode(ornament)),
      [{ type: 'mark', mark: { kind: 'ornament', ornament } }],
    ]),
  ),
  ...Object.fromEntries(
    TRILL_ACCIDENTALS.map((accidental) => [
      `tr${TRILL_CODES[accidental]}`,
      [
        { type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } },
        { type: 'trillAccidental', accidental },
      ],
    ]),
  ),
  trill: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } }],
  shorttrill: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'mordent' } }],
  uppermordent: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'mordent' } }],
  trillline: [{ type: 'line', line: 'trill-line' }],
  invmordent: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'lower-mordent' } }],
  invturn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'inverted-turn' } }],
  delayedturn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'delayed-turn' } }],
  delayedinvturn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'delayed-inverted-turn' } }],
  slashturn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'slashed-turn' } }],
  haydn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'haydn' } }],
  schleifer: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'schleifer' } }],
  arp: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: true } }],
  arpeggio: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: true } }],
  arpup: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'up' } }],
  arpdown: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'down' } }],
  arpcurved: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'curved' } }],
  nonarp: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'nonarp' } }],
  gliss: [{ type: 'line', line: 'gliss' }],
  glissando: [{ type: 'line', line: 'gliss' }],
  glisswavy: [{ type: 'line', line: 'gliss-wavy' }],
  ...Object.fromEntries(
    JAZZ_MARKS.map((articulation) => [
      typedName(articulation),
      [{ type: 'mark', mark: { kind: 'articulation', articulation } }],
    ]),
  ),
}

export const typedOrnament = (text: string) => ORNAMENT_ACTIONS[typedName(text)]

const TECHNIQUE_ACTIONS: Readonly<Record<string, EditorAction>> = {
  ...Object.fromEntries(
    EXPRESSIONS.flatMap((expression) => {
      const action = { type: 'mark', mark: { kind: 'expression', expression } }
      return [
        [typedName(expression), action],
        [typedName(expressionWords(expression)), action],
      ]
    }),
  ),
  ...Object.fromEntries(
    PEDALS.map((pedal) => [PEDAL_CODES[pedal], { type: 'mark', mark: { kind: 'pedal', pedal } }]),
  ),
  ...Object.fromEntries(
    TECHNIQUE_ARTICULATIONS.map((articulation) => [
      TECHNIQUE_CODES[articulation],
      { type: 'mark', mark: { kind: 'articulation', articulation } },
    ]),
  ),
  uc: { type: 'mark', mark: { kind: 'pedal', pedal: 'down', side: 'una-corda' } },
  tc: { type: 'mark', mark: { kind: 'pedal', pedal: 'up', side: 'una-corda' } },
  tempo1: { type: 'mark', mark: { kind: 'expression', expression: 'tempo-i' } },
  pedal: { type: 'mark', mark: { kind: 'pedal', pedal: 'down' } },
  sost: { type: 'mark', mark: { kind: 'pedal', pedal: 'down', side: 'sostenuto' } },
  's*': { type: 'mark', mark: { kind: 'pedal', pedal: 'up', side: 'sostenuto' } },
  unacorda: { type: 'mark', mark: { kind: 'pedal', pedal: 'down', side: 'una-corda' } },
  trecorde: { type: 'mark', mark: { kind: 'pedal', pedal: 'up', side: 'una-corda' } },
  'u*': { type: 'mark', mark: { kind: 'pedal', pedal: 'up', side: 'una-corda' } },
  retake: { type: 'mark', mark: { kind: 'pedal', pedal: 'change' } },
  notch: { type: 'mark', mark: { kind: 'pedal', pedal: 'change' } },
  ...Object.fromEntries(
    Object.entries(PEDAL_LEVEL_CODES).map(([code, level]) => [
      code,
      { type: 'mark', mark: { kind: 'pedal', pedal: 'down', level } },
    ]),
  ),
  pedchange: { type: 'mark', mark: { kind: 'pedal', pedal: 'change' } },
}

export const typedTechnique = (text: string) => TECHNIQUE_ACTIONS[typedName(text)]
