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
  intervalBetween,
  parseNoteName,
  parseTypedUnit,
  qualifiedInterval,
  unitLength,
  type Articulation,
  type Clef,
  type OctaveLine,
  type Quality,
} from '@piano/music'
import { NOTE_VALUES } from '@piano/music/notation'
import {
  HOLD_CODES,
  ornamentCode,
  TRILL_CODES,
  type AddedInterval,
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

const QUALITIES: Readonly<Record<string, Quality>> = {
  M: 'major',
  maj: 'major',
  major: 'major',
  m: 'minor',
  min: 'minor',
  minor: 'minor',
  p: 'perfect',
  per: 'perfect',
  perf: 'perfect',
  perfect: 'perfect',
  d: 'diminished',
  dim: 'diminished',
  diminished: 'diminished',
  a: 'augmented',
  aug: 'augmented',
  augmented: 'augmented',
}
const qualityOf = (typed: string): Quality | undefined =>
  QUALITIES[typed === 'M' ? typed : typed.toLowerCase()]

const INTERVAL = /^([+-])?([a-z]*)([1-9]|1[0-5])(?:st|nd|rd|th)?$/i
function intervalTyped(text: string): AddedInterval | null {
  const [, sign, quality = '', degree] = INTERVAL.exec(text) ?? []
  if (degree === undefined) return null
  if (quality === '') return { steps: signed(Number(degree) - 1, sign) }
  const named = qualityOf(quality)
  const interval = named && qualifiedInterval(Number(degree), named)
  return interval
    ? { steps: signed(interval.steps, sign), semitones: signed(interval.semitones, sign) }
    : null
}

const NOTE_TO_NOTE = /^t\s*([a-g][#♯b♭]?)\s*(?:-|to|\s)\s*([a-g][#♯b♭]?)$/i
const TRITONE = 6
function noteToNote(text: string): AddedInterval | null {
  const named = NOTE_TO_NOTE.exec(text.trim())
    ?.slice(1)
    .map((name) => parseNoteName(name.charAt(0).toUpperCase() + name.slice(1)))
  const [from, to] = named ?? []
  if (!from || !to) return null
  const { steps, semitones } = intervalBetween(from, to)
  return semitones > TRITONE || (steps === 6 && semitones === 0)
    ? { steps: steps - 7, semitones: semitones - (semitones === 0 ? 0 : 12) }
    : { steps, semitones }
}

const moveBy = ({ steps, semitones }: AddedInterval): EditorAction =>
  semitones === undefined ? { type: 'step', steps } : { type: 'shift', semitones, steps }

const BASE = /(top|bottom)$/i
export function typedInterval(text: string): EditorAction | null {
  const between = noteToNote(text)
  if (between) return moveBy(between)
  const typed = text.replace(/\s+/g, '')
  if (/^t[^o]/i.test(typed)) {
    const interval = intervalTyped(typed.slice(1))
    return interval && moveBy(interval)
  }
  const base = BASE.exec(typed)?.[1]?.toLowerCase()
  const sizes = typed.replace(BASE, '').split(',').map(intervalTyped)
  const intervals = sizes.filter((each) => each !== null)
  if (intervals.length < sizes.length) return null
  return {
    type: 'interval',
    intervals,
    ...(base === 'top' || base === 'bottom' ? { base } : {}),
  }
}

const TUPLET =
  /^(?<num>\d+)(?:\s*[:/]\s*(?<over>\d+)|\s+(?<beside>\d+))?(?:(?:\s*-\s*|\s+)(?<digit>[1-9])|(?:\s*-\s*|\s*)(?<letter>[a-z]))?(?<dot>\.)?$/i

const noteOfUnit = (letter: string) => {
  const unit = parseTypedUnit(letter)
  return unit === null ? undefined : NOTE_VALUES.find((value) => value * unitLength(unit) === 1)
}

export function typedTuplet(text: string) {
  const { num, over, beside, digit, letter, dot } = TUPLET.exec(text.trim())?.groups ?? {}
  const count = Number(num)
  if (num === undefined || count < 2) return null
  const unit = digit ? NOTE_VALUES.at(-Number(digit)) : letter ? noteOfUnit(letter) : undefined
  if (unit === undefined && (letter || dot)) return null
  const inPlaceOf = over ?? beside
  return {
    count,
    inPlaceOf: inPlaceOf === undefined ? undefined : Number(inPlaceOf),
    unit,
    dotted: dot ? true : undefined,
  }
}

const MOVE = /^([+-]?)\s*(?:(\d+)\s+(?=\d+\s*\/))?(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+))?$/
export function typedMove(text: string): number | null {
  const typed = MOVE.exec(text.trim())
  if (!typed) return null
  const [, sign, whole = 0, size, over = 1] = typed
  const ticks = Math.round((Number(whole) + Number(size) / Number(over)) * TICKS_PER_BEAT)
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
