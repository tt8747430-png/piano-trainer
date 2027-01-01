import { hundredths } from '../hundredths'
import { type ScoreCredits, copyrightOf, creditOf, musicBy, oneLine, subtitleOf } from './credits'
import { readFingeringXml } from './fingering-text'
import { isItalicLyric, lyricJoins, lyricText } from './lyric-text'
import { bracketsWritten } from './accidental-brackets'
import { bracedPairs } from './braced-parts'
import { namedTransposition } from './named-transposition'
import {
  UPRIGHT_LINES,
  tempoTermOf,
  tempoTermWritten,
  type TempoWord,
  CLEF_FORMS,
  CLEFS,
  expressionWords,
  INK_HEX,
  INKS,
  expressionGlyph,
  EXPRESSIONS,
  DYNAMICS,
  isAccidental,
  endingOfNumbers,
  endingTextOf,
  beatIsDotted,
  metersInOneBeat,
  onThePiano,
  isTempoUnit,
  opensOnPickup,
  readRehearsals,
  JUMPS,
  JUMP_TEXT,
  LETTERS,
  TREMOLO_STROKES,
  MULTI_REST,
  beatUnit,
  meterOf,
  meterSymbol,
  type MeterSymbol,
  numeralText,
  parseNumeral,
  readNashville,
  pedalLine,
  SWING_MARKS,
  SWING_TEXT,
  inferMinor,
  keySignature,
  minorByTitle,
  signatureKey,
  isChurchMode,
  C_MAJOR,
  transposedKey,
  transposeChord,
  transposeNote,
  type BarMarks,
  type Chord,
  type ChordLook,
  type Clef,
  type Expression,
  type Finger,
  TICKS_PER_BEAT,
  figuresResolving,
  beatMarks,
  type GraceNote,
  type Jump,
  type Key,
  type OpenTime,
  type Meter,
  type Midi,
  type NoteLyrics,
  type BeamMark,
  type NoteMarks,
  type TextRun,
  type StemSide,
  type TupletRatio,
  type OctaveLine,
  type BracketLine,
  type Ornament,
  type Pedal,
  type SidePedal,
  type PedalEvent,
  PEDAL_LEVELS,
  type PedalLevel,
  type Fermata,
  isNoteVelocity,
  type CurveSide,
  type HairpinSpan,
  type CurveSpan,
  type Span,
  type SpelledNote,
  type Syllable,
  tempoLookOf,
  unitLength,
  type TempoChange,
  type TempoFlags,
  type TempoLook,
  type TempoUnit,
  type Tick,
  BAR_REPEATS,
  MID_BARLINES,
  type MidBarline,
  PLAY_PASSES,
  type Microtone,
  MICROTONES,
  MICROTONE_SMUFL,
  DYNAMIC_QUALIFIERS,
  additiveMeter,
  OPEN_KEY,
  meterParts,
  TEMPO_QUALIFIERS,
  TEMPO_QUALIFIER_TEXT,
  isRelativeTempo,
  readTempoEquation,
  type TempoEquation,
  QUALIFIER_TEXT,
  TRILL_ACCIDENTALS,
  type Barline,
  LINE_WORDS_PLACES,
  NOTE_LINE_LOOKS,
  type NoteLineLook,
  type Courtesy,
  type BarRun,
  type MusicOpening,
} from '@piano/music'
import {
  CHARACTER_FLAGS,
  characterStyleWith,
  needsRatio,
  ratioWindow,
  NOTE_VALUES,
  paragraphLook,
  PARAGRAPH_STYLE_IDS,
  STAFF_TEXT_POINTS,
  type CharacterFlag,
  type TextAlign,
  moveStepped,
  splitAtBeats,
  type WrittenBar,
  writtenBar,
} from '@piano/music/notation'
import { harmonyLook, readHarmony } from './harmony'
import { transpositionIn, writtenShift } from './transposition'
import { ANY_VOICE, hiddenRests, type Silence } from './hidden-rests'
import { readJazz } from './jazz-lines'
import {
  NO_BEAM,
  SOFTWARE,
  APP_FIELD,
  ARTICULATION_OF,
  CURVED_ARPEGGIO,
  COUNTED_BAR,
  LINE_WORDS_HALIGN,
  WEIGHTED_LINES,
  WORDED_LINE,
  CAESURA_OF,
  BREATH_OF,
  DAMPER_PERCENT,
  FERMATA_OF,
  FORTE_VELOCITY,
  NOTEHEAD_OF,
  BAROQUE_OF,
  ORNAMENT_OF,
  NOTE_LINE,
  TECHNICAL_OF,
  TENTHS_PER_HALF_SPACE,
  typeWholes,
} from './tables'
import {
  XmlError,
  childAt,
  childOf,
  childrenOf,
  numberAt,
  parseXml,
  textAt,
  rawText,
  textOf,
  type XmlElement,
} from './xml'
import { joinSuspensions, readFiguredBass, type FigureRow, type FiguresRead } from './figured-bass'
import { barCounts, numberedBar } from './bar-numbers'
import { withoutStylePlaces } from './style-places'

export const LEFT_OUT = [
  'rhythms',
  'notes',
  'timeSignatures',
  'keys',
  'tempos',
  'chords',
  'endings',
  'marks',
  'clefs',
] as const
type LeftOut = (typeof LEFT_OUT)[number]

export interface ReadRest {
  readonly staff: number
  readonly voice: string
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly marks: NoteMarks
}

export interface ReadNote {
  readonly staff: number
  readonly voice: string
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly finger?: Finger
  readonly courtesy?: Courtesy
  readonly marks?: NoteMarks
  readonly lyrics?: NoteLyrics
}

interface ReadStaff {
  readonly part: number
  readonly clef: Clef
  readonly hidden: boolean
  readonly shown?: readonly BarRun[]
  readonly ossia?: true
  readonly transposition?: number
}

interface PrintTurn {
  readonly bar: number
  readonly shown: boolean
}

function shownRuns(turns: readonly PrintTurn[], bars: number): BarRun[] {
  const all = turns[0]?.bar === 0 ? turns : [{ bar: 0, shown: true }, ...turns]
  return all.flatMap(({ bar, shown }, at) => {
    const last = (all[at + 1]?.bar ?? bars) - 1
    return shown && last >= bar ? [{ first: bar, last }] : []
  })
}

interface ReadInstrument {
  readonly name: string
  readonly staves: readonly number[]
}

export interface ReadPart {
  readonly name?: string
  readonly sound?: string
  readonly staves: readonly number[]
  readonly instruments?: readonly ReadInstrument[]
}

export interface ReadBar extends BarMarks {
  readonly startTick: Tick
  readonly ticks: Tick
  readonly key?: Key
  readonly meter?: Meter
  readonly grouping?: readonly number[]
  readonly symbol?: MeterSymbol
  readonly timeHidden?: OpenTime
  readonly timeWith?: readonly Meter[]
  readonly clefs?: Readonly<Record<number, Clef>>
  readonly systemStart?: true
  readonly rehearsal?: string
}

export interface ReadSpan {
  readonly staff: number
  readonly voice?: string
  readonly span: Span
  readonly end?: { readonly staff: number; readonly voice: string }
}

export interface ReadScore extends MusicOpening, ScoreCredits {
  readonly title?: string
  readonly grouping?: readonly number[]
  readonly tempo?: number
  readonly tempoLook?: TempoLook
  readonly parts: readonly ReadPart[]
  readonly staves: readonly ReadStaff[]
  readonly bars: readonly ReadBar[]
  readonly notes: readonly ReadNote[]
  readonly spans: readonly ReadSpan[]
  readonly rests: readonly ReadRest[]
  readonly pedal: readonly PedalEvent[]
  readonly chords: readonly {
    readonly startTick: Tick
    readonly chord: Chord | null
    readonly look?: ChordLook
  }[]
  readonly appData?: string
  readonly leftOut: Readonly<Partial<Record<LeftOut, number>>>
  readonly named: readonly NamedPart[]
}

export interface NamedPart {
  readonly part: number
  readonly name: string
  readonly key: string
}

export class NotAScoreError extends Error {
  override readonly name = 'NotAScoreError'
}

const STEPS: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

const beatValue = (type: string) => {
  const wholes = typeWholes.get(type)
  return wholes === undefined ? '' : `${1 / wholes}`
}

const slurSide = (attrs: Readonly<Record<string, string>>): CurveSide | undefined =>
  attrs.placement === 'above' || attrs.placement === 'below' ? attrs.placement : undefined

interface SlurFlag {
  readonly type: 'start' | 'stop'
  readonly number: string
  readonly side?: CurveSide
  readonly dashed?: true
  readonly hidden?: true
  readonly y?: number
  readonly x?: number
  readonly arch?: number
  readonly noteLine?: NoteLineLook
}

const MOST_STAVES_OF_A_PART = 32
const MOST_QUARTERS_OF_A_BAR = 4000

const halfSpaces = (tenths: string | undefined): number | undefined => {
  const value = moveStepped(Number(tenths ?? 0) / TENTHS_PER_HALF_SPACE)
  return value === 0 || !Number.isFinite(value) ? undefined : value
}

function noteLineFlagOf(attrs: Readonly<Record<string, string>>): SlurFlag | null {
  const { type, number = '1' } = attrs
  const noteLine = NOTE_LINE_LOOKS.find((look) => look === NOTE_LINE.exec(attrs.id ?? '')?.[1])
  if (!noteLine || (type !== 'start' && type !== 'stop')) return null
  return {
    type,
    number: `line ${number}`,
    noteLine,
    ...(attrs['print-object'] === 'no' ? { hidden: true } : {}),
  }
}

function slurFlagOf(attrs: Readonly<Record<string, string>>): SlurFlag | null {
  const type = attrs.type
  if (type !== 'start' && type !== 'stop') return null
  const side = slurSide(attrs)
  return {
    type,
    number: attrs.number ?? '1',
    ...(type === 'start' && side ? { side } : {}),
    ...(type === 'start' && attrs['line-type'] === 'dashed' ? { dashed: true } : {}),
    ...(type === 'start' && attrs['print-object'] === 'no' ? { hidden: true } : {}),
    ...placedAt(attrs),
    ...(type === 'start' && halfSpaces(attrs['bezier-y'])
      ? { arch: halfSpaces(attrs['bezier-y']) }
      : {}),
  }
}

function wedgePlace(attrs: Readonly<Record<string, string>>): Pick<HairpinSpan, 'offset'> {
  const { y, x } = placedAt(attrs)
  return y || x ? { offset: { hairpin: { x: x ?? 0, y: y ?? 0 } } } : {}
}

function placedAt(attrs: Readonly<Record<string, string>>): { y?: number; x?: number } {
  const y = halfSpaces(attrs['relative-y'])
  const x = halfSpaces(attrs['relative-x'])
  return { ...(y ? { y } : {}), ...(x ? { x } : {}) }
}

function slurPlace(start: SlurFlag, stop: SlurFlag): Pick<CurveSpan, 'offset'> {
  const head = start.y ?? 0
  const tail = stop.y ?? 0
  const headX = start.x ?? 0
  const tailX = stop.x ?? 0
  const whole = head === tail && headX === tailX
  const offset = {
    ...(whole && (head || headX) ? { slur: { x: headX, y: head } } : {}),
    ...(!whole && (head || headX) ? { slurHead: { x: headX, y: head } } : {}),
    ...(!whole && (tail || tailX) ? { slurTail: { x: tailX, y: tail } } : {}),
    ...(start.arch ? { arch: { x: 0, y: start.arch } } : {}),
  }
  return Object.keys(offset).length > 0 ? { offset } : {}
}

type HairpinOpening = Omit<HairpinSpan, 'from' | 'to' | 'voice'>

const tremoloOf = (strokes: number): Ornament =>
  strokes <= 1
    ? 'tremolo-1'
    : strokes === 2
      ? 'tremolo-2'
      : strokes === 3
        ? 'tremolo-3'
        : strokes === 4
          ? 'tremolo-4'
          : 'tremolo-5'

const EXPRESSION_BY_GLYPH = new Map<string, Expression>(
  EXPRESSIONS.flatMap((expression) => {
    const glyph = expressionGlyph(expression)
    return glyph ? [[glyph, expression] as const] : []
  }),
)

const HAIRPIN_WORDS = /^(poco a poco )?(?:(poco|molto) )?(cresc|dim)$/

function hairpinWordsOf(words: string): HairpinOpening | null {
  const read = HAIRPIN_WORDS.exec(words)
  if (!read) return null
  return {
    kind: 'hairpin',
    form: read[3] === 'cresc' ? 'cresc' : 'dim',
    words: true,
    ...(read[1] ? { pocoAPoco: true } : {}),
    ...(read[2] === 'poco' ? { poco: true } : read[2] === 'molto' ? { molto: true } : {}),
  }
}

const EXPRESSION_WORDS = new Map<string, Expression>([
  ...EXPRESSIONS.map(
    (expression) => [normalWords(expressionWords(expression)), expression] as const,
  ),
  ...EXPRESSIONS.map((expression) => [normalWords(expression), expression] as const),
  ['espressivo', 'espressivo'],
  ['espr', 'espressivo'],
  ['ritard', 'rit'],
  ['ritardando', 'rit'],
  ['rallentando', 'rall'],
  ['accelerando', 'accel'],
  ['ritenuto', 'riten'],
  ['stringendo', 'stringendo'],
  ['sostenuto', 'sostenuto'],
  ['mano destra', 'md'],
  ['mano sinistra', 'ms'],
  ['laissez vibrer', 'lv'],
  ['ordinario', 'ord'],
  ['loco', 'loco'],
  ['sostenuto pedal', 'sost-ped'],
])

const SWING_BY_TEXT = new Map(SWING_MARKS.map((swing) => [SWING_TEXT[swing], swing] as const))

const TEMPO_CHANGE = { from: 5, to: 999 } as const

const withTempoChange = (
  changes: readonly TempoChange[] | undefined,
  change: TempoChange,
): readonly TempoChange[] =>
  (changes ?? []).some((each) => (each.at ?? 0) === (change.at ?? 0))
    ? (changes ?? [])
    : [...(changes ?? []), change].toSorted((a, b) => (a.at ?? 0) - (b.at ?? 0))

function relativeTempoOf(words: string): Pick<NoteMarks, 'expression' | 'tempoQualifier'> | null {
  for (const tempoQualifier of TEMPO_QUALIFIERS) {
    const said = TEMPO_QUALIFIER_TEXT[tempoQualifier]
    const rest = words.startsWith(`${said} `)
      ? words.slice(said.length + 1)
      : words.endsWith(` ${said}`)
        ? words.slice(0, -said.length - 1)
        : null
    const expression = rest === null ? undefined : EXPRESSION_WORDS.get(rest)
    if (expression && isRelativeTempo(expression)) return { expression, tempoQualifier }
  }
  return null
}

function normalWords(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.\s]+/g, ' ')
    .trim()
}

const JUMP_BY_WORDS = new Map<string, Jump>(
  JUMPS.map((jump) => [normalWords(JUMP_TEXT[jump]), jump]),
)

const shortJump = (words: string): string =>
  words.replace(/^(?:da capo|dc)\b/, 'd c').replace(/^(?:dal segno|ds)\b/, 'd s')

type JumpMark = Pick<ReadBar, 'jump' | 'fine' | 'toCoda'>

function jumpMarkOf(words: string, sound: XmlElement | undefined): JumpMark | undefined {
  const jump = JUMP_BY_WORDS.get(shortJump(words))
  if (jump) return { jump }
  const { dacapo, dalsegno, fine, tocoda } = sound?.attrs ?? {}
  if (words === 'fine' || fine) return { fine: true }
  if (words === 'to coda' || tocoda) return { toCoda: true }
  const back = dacapo === 'yes' ? 'dc' : dalsegno ? 'ds' : undefined
  if (!back) return undefined
  return {
    jump: words.includes('fine') ? `${back}-fine` : words.includes('coda') ? `${back}-coda` : back,
  }
}

interface Doubling {
  readonly ids: ReadonlyMap<string, number>
  readonly names: readonly string[]
  readonly playing: readonly number[]
}

interface MeasureInstruments {
  readonly first: number
  readonly last: number
  readonly sounded: boolean
}

interface Sounding {
  readonly instrument: number
  readonly from: number
  readonly to: number
}

function measureInstruments(
  measure: XmlElement,
  ids: ReadonlyMap<string, number>,
): MeasureInstruments | null | undefined {
  const sounding: Sounding[] = []
  let changed: number | undefined
  let at = 0
  let struck = 0
  for (const child of measure.children) {
    if (typeof child === 'string') continue
    const duration = numberAt(child, 'duration') ?? 0
    if (child.name === 'backup') at -= duration
    else if (child.name === 'forward') at += duration
    else if (child.name === 'note') {
      if (childOf(child, 'unpitched')) return null
      const together = childOf(child, 'chord') !== undefined
      if (!together) {
        struck = at
        at += duration
      }
      const instrument = ids.get(childOf(child, 'instrument')?.attrs.id ?? '') ?? -1
      if (instrument >= 0 && !childOf(child, 'rest'))
        sounding.push({ instrument, from: struck, to: struck + duration })
    } else if (child.name === 'direction') {
      const instrument = ids.get(childAt(child, 'sound', 'instrument-change')?.attrs.id ?? '') ?? -1
      if (instrument >= 0) changed ??= instrument
    }
  }
  const inTime = sounding.toSorted((a, b) => a.from - b.from)
  const first = inTime[0]?.instrument ?? changed
  if (first === undefined) return undefined
  let last = first
  const until = new Map<number, number>()
  for (const { instrument, from, to } of inTime) {
    for (const [other, end] of until) if (other !== instrument && end > from) return null
    until.set(instrument, Math.max(until.get(instrument) ?? 0, to))
    last = instrument
  }
  return { first, last, sounded: inTime.length > 0 }
}

function doublingOf(
  measures: readonly XmlElement[],
  part: XmlElement | undefined,
  partName: string,
): Doubling | null {
  const declared = part ? childrenOf(part, 'score-instrument') : []
  if (declared.length < 2) return null
  const nameOf = (each: XmlElement) => textAt(each, 'instrument-name')?.trim() || partName
  const names = [...new Set(declared.map(nameOf))]
  const ids = new Map(
    declared.map((each) => [each.attrs.id ?? '', names.indexOf(nameOf(each))] as const),
  )
  const each = measures.map((measure) => measureInstruments(measure, ids))
  if (each.includes(null)) return null
  const opening = each.find((used) => used)
  let now = opening?.sounded ? opening.first : 0
  const heard = new Set([now])
  const playing = each.map((used) => {
    const first = used?.first ?? now
    now = used?.last ?? now
    heard.add(first).add(now)
    return first
  })
  if (heard.size < 2) return null
  return {
    ids,
    names,
    playing,
  }
}

function partsOf(root: XmlElement): { id: string; measures: XmlElement[] }[] {
  if (root.name === 'score-partwise')
    return childrenOf(root, 'part').map((part) => ({
      id: part.attrs.id ?? '',
      measures: childrenOf(part, 'measure'),
    }))
  const parts = new Map<string, XmlElement[]>()
  for (const measure of childrenOf(root, 'measure'))
    for (const part of childrenOf(measure, 'part')) {
      const id = part.attrs.id ?? ''
      parts.set(id, [...(parts.get(id) ?? []), { ...part, name: 'measure', attrs: measure.attrs }])
    }
  return [...parts].map(([id, measures]) => ({ id, measures }))
}

function clefOf(element: XmlElement): Clef | undefined {
  const sign = textAt(element, 'sign')
  const line = numberAt(element, 'line')
  const octaves = numberAt(element, 'clef-octave-change') ?? 0
  if (sign === 'percussion') return 'percussion'
  if (element.attrs['print-object'] === 'no' && sign === 'G' && octaves === 0) return 'invisible'
  return CLEFS.find((clef) => {
    const form = CLEF_FORMS[clef]
    return (
      form.shape === sign && (line === undefined || form.line === line) && form.octaves === octaves
    )
  })
}

const beatUnitOf = (type: string) => (type === 'breve' ? type : beatValue(type))

function tempoUnitOf(metronome: XmlElement): TempoUnit | undefined {
  const value = beatUnitOf(textAt(metronome, 'beat-unit') ?? '')
  if (!value) return undefined
  const unit = `${value}${childOf(metronome, 'beat-unit-dot') ? '.' : ''}`
  return isTempoUnit(unit) ? unit : undefined
}

function equationOf(metronome: XmlElement): TempoEquation | null {
  const units: string[] = []
  for (const child of metronome.children) {
    if (typeof child === 'string') continue
    if (child.name === 'beat-unit') units.push(beatUnitOf(textOf(child).trim()))
    else if (child.name === 'beat-unit-dot' && units.length > 0) units.push(`${units.pop() ?? ''}.`)
  }
  const [from, to, ...rest] = units
  return rest.length === 0 && from !== undefined && to !== undefined
    ? readTempoEquation(`${from}=${to}`)
    : null
}

const APPROX_WORDS: ReadonlySet<string> = new Set(['c', 'ca', 'circa'])
const PER_MINUTE = /^(\D*?)(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?/

function perMinuteOf(
  metronome: XmlElement,
): { tempo: number; to?: number; approx: boolean } | undefined {
  const found = PER_MINUTE.exec(textAt(metronome, 'per-minute')?.trim() ?? '')
  const tempo = Number(found?.[2] ?? 0)
  if (!found || tempo === 0) return undefined
  const to = Number(found[3] ?? 0)
  return {
    tempo,
    ...(to > tempo ? { to } : {}),
    approx: APPROX_WORDS.has(normalWords(found[1] ?? '')),
  }
}

const unitQuarters = (unit: TempoUnit) => 4 * unitLength(unit)

interface Pending {
  readonly staff: number
  readonly tick: Tick
  readonly marks: NoteMarks
  voice: string | undefined
  readonly resolvesAfter?: number
}

interface LineSpan {
  readonly staff: number
  readonly voice: string | undefined
  readonly from: Tick
  readonly octave?: OctaveLine
  readonly trill?: true
  readonly bracket?: WrittenLine
  to: Tick
}

interface Lyric {
  readonly verse: number
  readonly syllable?: Syllable
  readonly extend?: 'start' | 'continue' | 'stop'
}

interface Building {
  staff: number
  voice: string
  midi: Midi
  spelled: SpelledNote
  startTick: Tick
  durationTicks: Tick
  finger?: Finger
  courtesy?: Courtesy
  marks: { -readonly [K in keyof NoteMarks]: NoteMarks[K] }
  lyrics: Lyric[]
  tieStart: boolean
  tieStop: boolean
  tieAsLine: boolean
  articulated: boolean
  slurs: SlurFlag[]
}

interface PlacedTie {
  readonly staff: number
  readonly voice: string
  readonly tick: Tick
  readonly midi: Midi
  readonly grace: number
}

interface PlacedSlurs {
  readonly staff: number
  readonly voice: string
  readonly tick: Tick
  readonly slurs: readonly SlurFlag[]
  readonly grace?: number
}

interface OpenWedge {
  readonly staff: number
  readonly voice: string | undefined
  readonly from: Tick
  readonly opening: HairpinOpening
}

const MOST_VERSES = 12

function verseNumbered(number: string): number | undefined {
  const verse = Number(number)
  return Number.isInteger(verse) && verse >= 1 && verse <= MOST_VERSES ? verse - 1 : undefined
}

const UNTITLED: ReadonlySet<string> = new Set(['untitled score', 'unbenannte partitur'])
const ROLE_WORDS: ReadonlySet<string> = new Set([
  'composer',
  'arranger',
  'lyricist',
  'komponist',
  'arrangeur',
  'textdichter',
  'композитор',
  'аранжировщик',
  'автор слов',
])

const namesOnlyRoles = (credit: string): boolean =>
  credit.split('/').every((part) => ROLE_WORDS.has(part.trim().toLowerCase()))

export function readMusicXml(source: string, concert: ReadonlySet<number> = new Set()): ReadScore {
  const root = withoutStylePlaces(parseXml(source))
  if (root.name !== 'score-partwise' && root.name !== 'score-timewise')
    throw new NotAScoreError(`<${root.name}> is no score`)
  const leftOut: Partial<Record<LeftOut, number>> = {}
  const leave = (kind: LeftOut, count = 1) => {
    leftOut[kind] = (leftOut[kind] ?? 0) + count
  }
  const ours = textAt(root, 'identification', 'encoding', 'software') === SOFTWARE
  const defaults = childOf(root, 'defaults')
  const atConcert = defaults !== undefined && childOf(defaults, 'concert-score') !== undefined
  const rawParts = partsOf(root)
  if (rawParts.length === 0 || rawParts.every((part) => part.measures.length === 0))
    throw new NotAScoreError('No measures')
  const most = Math.max(...rawParts.map((part) => part.measures.length))
  const leader = rawParts.findIndex((part) => part.measures.length === most)
  const leading = rawParts[leader]?.measures ?? []
  const encoding = childAt(root, 'identification', 'encoding')
  const beamsSetByHand =
    encoding !== undefined &&
    childrenOf(encoding, 'supports').some(
      ({ attrs }) => attrs.element === 'beam' && attrs.type === 'no',
    )
  const beamed =
    !beamsSetByHand &&
    rawParts.some((part) =>
      part.measures.some((measure) => childrenOf(measure, 'note').some((n) => childOf(n, 'beam'))),
    )

  const firstTime = rawParts
    .flatMap((part) => part.measures)
    .flatMap((measure) => childrenOf(measure, 'attributes'))
    .map((attributes) => childOf(attributes, 'time'))
    .find((time) => time !== undefined)
  const timeHidden = firstTime !== undefined && childOf(firstTime, 'senza-misura') !== undefined
  const inBeat = metersInOneBeat(
    leading
      .flatMap((measure) => childrenOf(measure, 'attributes'))
      .flatMap((attributes) => {
        const time = childOf(attributes, 'time')
        const written = time && meterOfTime(time)
        return written && time ? [written, ...othersOfTime(time)] : []
      }),
  )
  const firstMeter = firstTime && meterIn(firstTime, inBeat)
  if (firstTime && !firstMeter && !timeHidden) leave('timeSignatures')
  const meter: Meter = firstMeter ?? '4/4'
  const meterAt: Meter[] = []
  {
    let now = meter
    leading.forEach((measure, index) => {
      const time = childrenOf(measure, 'attributes')
        .map((attributes) => childOf(attributes, 'time'))
        .find(Boolean)
      now = (time && meterIn(time, inBeat)) ?? now
      meterAt[index] = now
    })
  }
  const quarter = beatIsDotted(meter) ? (2 * TICKS_PER_BEAT) / 3 : TICKS_PER_BEAT
  const timeSymbol = firstTime !== undefined && symbolOfTime(firstTime, meter) !== undefined
  const grouping = firstTime && groupingOfTime(firstTime)

  const partNames = new Map<string, XmlElement>(
    childrenOf(childAt(root, 'part-list') ?? root, 'score-part').map((part) => [
      part.attrs.id ?? '',
      part,
    ]),
  )

  const lengths: Tick[] = []
  const staves: {
    part: number
    clef: Clef
    hidden: boolean
    turns?: readonly PrintTurn[]
    ossia?: true
    transposition?: number
  }[] = []
  const played: ReadPart[] = []
  const named: NamedPart[] = []
  const notes: Building[] = []
  const pending: Pending[] = []
  const figuresOn = new Map<number, (FiguresRead & { readonly voice: string })[]>()
  const wedges: ReadSpan[] = []
  const restSlurs: PlacedSlurs[] = []
  const graceSlurs: PlacedSlurs[] = []
  const graceTies: PlacedTie[] = []
  const restsRead: {
    staff: number
    voice: string
    startTick: Tick
    durationTicks: Tick
    marks: NoteMarks
  }[] = []
  const silences: Silence[] = []
  const lines: LineSpan[] = []
  const pedal: PedalEvent[] = []
  const sostenuto = new Set<string>()
  const chords = new Map<Tick, { readonly chord: Chord; readonly look?: ChordLook } | null>()
  const bars: { -readonly [K in keyof ReadBar]?: ReadBar[K] }[] = []
  let key: Key | undefined
  let modeless = false
  let tempo: { tempo: number; to?: number; unit?: TempoUnit } | undefined
  let announced: readonly Meter[] = []
  let current: { tempo: number; to?: number; unit?: TempoUnit } | undefined
  let tempoText: string | undefined
  let tempoFlags: TempoFlags = {}
  const rehearsals = new Map<number, string>()
  const barAt = (index: number) => (bars[index] ??= {})
  barCounts(leading.map(numberedBar)).forEach((count, index) => Object.assign(barAt(index), count))
  let rounded = 0

  const measureTicks = (
    measure: XmlElement,
    divisions: { value: number },
    onNote: (note: XmlElement, at: number) => void = () => {},
  ): Tick => {
    let at = 0
    let longest = 0
    const length = (child: XmlElement) => exact(numberAt(child, 'duration') ?? 0, divisions.value)
    for (const child of measure.children) {
      if (typeof child === 'string') continue
      if (child.name === 'attributes') {
        const value = numberAt(child, 'divisions')
        if (value) divisions.value = value
      } else if (child.name === 'note') {
        if (childOf(child, 'grace') || childOf(child, 'chord')) continue
        onNote(child, at)
        at += noteTicks(child, (duration) => exact(duration, divisions.value), quarter)
      } else if (child.name === 'backup') at = backBy(at, length(child))
      else if (child.name === 'forward') at += length(child)
      longest = Math.max(longest, at)
    }
    return Math.round(longest)
  }
  function exact(duration: number, divisions: number): number {
    return (duration * quarter) / divisions
  }
  const backBy = (at: number, length: number): number => {
    const position = at - length
    return Math.abs(position) < quarter / ROUNDING_IN_A_QUARTER ? 0 : position
  }
  const between = (position: number) => Math.abs(position - Math.round(position)) > 1e-6
  for (const part of rawParts) {
    const divisions = { value: 1 }
    part.measures.forEach((measure, index) => {
      const length = measureTicks(measure, divisions)
      if (length > MOST_QUARTERS_OF_A_BAR * quarter)
        throw new XmlError('A bar is too long to be one')
      lengths[index] = Math.max(lengths[index] ?? 0, length)
    })
  }
  const starts: Tick[] = []
  {
    let tick = 0
    leading.forEach((_, index) => {
      if (!lengths[index])
        lengths[index] = Math.round(barQuarters(meterAt[index] ?? meter) * quarter)
      starts[index] = tick
      tick += lengths[index] ?? 0
    })
  }

  rawParts.forEach((raw, p) => {
    const scorePart = partNames.get(raw.id)
    const nameElement = scorePart && childOf(scorePart, 'part-name')
    const printed = nameElement && nameElement.attrs['print-object'] !== 'no'
    const name = printed ? textOf(nameElement) : ''
    const fullName = nameElement ? textOf(nameElement) : ''
    const doubling = doublingOf(raw.measures, scorePart, fullName)
    const own: number[] = []
    const owns: number[][] = (doubling?.names ?? ['']).map(() => [])
    let playing = 0
    const begun = new Set<number>()
    const lineClefs = new Map<number, Clef>()
    const clefsNow = new Map<number, Clef>()
    const clefNow = (staff: number) => clefsNow.get(staff) ?? staves[staff]?.clef
    const clefsNext = new Map<number, Clef>()
    const changeClef = (index: number, staff: number, clef: Clef) => {
      if (clefNow(staff) === clef) return
      clefsNow.set(staff, clef)
      const bar = barAt(index)
      bar.clefs = { ...bar.clefs, [staff]: clef }
    }
    const staffOf = (written: number, instrument = playing) => {
      const number = written <= MOST_STAVES_OF_A_PART ? written : 1
      const list = owns[instrument] ?? own
      while (list.length < number) {
        list.push(staves.length)
        own.push(staves.length)
        staves.push({ part: p, clef: list.length === 2 ? 'bass' : 'treble', hidden: false })
      }
      return list[number - 1] ?? 0
    }
    owns.forEach((_, instrument) => staffOf(1, instrument))
    const playedBy = (instrument: number): boolean => {
      playing = instrument
      if (!doubling || begun.has(instrument)) return false
      begun.add(instrument)
      for (const [number, clef] of lineClefs) {
        const known = staves[staffOf(number)]
        if (known) known.clef = clef
      }
      return true
    }
    const noteInstrument = (note: XmlElement) => {
      const at = doubling?.ids.get(childOf(note, 'instrument')?.attrs.id ?? '') ?? -1
      return at >= 0 ? at : playing
    }
    const divisions = { value: 1 }
    const shifted = raw.measures.some((measure) =>
      measure.children.some(
        (child) =>
          typeof child !== 'string' &&
          child.name === 'attributes' &&
          transpositionIn(child) !== undefined,
      ),
    )
    const byName = shifted || atConcert ? null : namedTransposition(fullName)
    if (byName) named.push({ part: p, name: fullName, key: byName.key })
    let transpose = byName && !concert.has(p) ? byName.chromatic : 0
    let raised = transpose
    let tonics: { readonly written: SpelledNote; readonly sounding: SpelledNote } | undefined
    const tonicsApart = () =>
      atConcert || transpose === 0
        ? undefined
        : (tonics ?? {
            written: C_MAJOR.tonic,
            sounding: transposedKey(C_MAJOR, transpose).tonic,
          })
    const soundingSpelling = (spelled: SpelledNote): SpelledNote => {
      const apart = tonicsApart()
      return apart ? transposeNote(spelled, apart.written, apart.sounding, 2) : spelled
    }
    const soundingChord = (chord: Chord): Chord => {
      const apart = tonicsApart()
      return apart ? transposeChord(chord, apart.written, apart.sounding) : chord
    }
    const openLines = new Map<string, LineSpan>()
    const awaiting: Pending[] = []
    const openWedges = new Map<string, OpenWedge>()
    const graces = new Map<
      string,
      { chord: boolean; note: GraceNote; slurs: readonly SlurFlag[]; tieStart: boolean }[]
    >()
    const verses = new Map<string, number>()
    const last = new Map<string, Building>()
    let lastStruck: Building | undefined
    raw.measures.forEach((measure, index) => {
      const start = starts[index] ?? 0
      let at = 0
      const bar = barAt(index)
      const divisionsBefore = divisions.value
      const isStruck = (number: number, when: (onset: number) => boolean) => {
        let found = false
        measureTicks(measure, { value: divisionsBefore }, (note, onset) => {
          if (!childOf(note, 'rest') && (numberAt(note, 'staff') ?? 1) === number && when(onset))
            found = true
        })
        return found
      }
      for (const [staff, clef] of clefsNext) changeClef(index, staff, clef)
      clefsNext.clear()
      awaiting.length = 0
      let figures: { after: number; rows: readonly FigureRow[] }[] = []
      let figured = 0
      const starting = playedBy(doubling?.playing[index] ?? 0)
      for (const written of measure.children) {
        if (typeof written === 'string') continue
        const child = written.name === 'sound' ? directionOf(written) : written
        switch (child.name) {
          case 'attributes': {
            const value = numberAt(child, 'divisions')
            if (value) divisions.value = value
            const count = numberAt(child, 'staves')
            if (count && count <= MOST_STAVES_OF_A_PART)
              for (let n = 1; n <= count; n += 1) staffOf(n)
            const shift = transpositionIn(child)
            if (shift) {
              transpose = shift.semitones
              raised = writtenShift(child, atConcert).semitones
              const switched = doubling !== null && index > 0
              if (index === 0 || switched)
                for (const place of (switched ? owns[playing] : own) ?? []) {
                  const staff = staves[place]
                  if (!staff) continue
                  const { transposition: _was, ...plain } = staff
                  staves[place] = transpose === 0 ? plain : { ...plain, transposition: -transpose }
                }
            }
            const keyElement = childOf(child, 'key')
            if (keyElement) {
              const written = keyOf(keyElement)
              const read = written && transposedKey(written, atConcert ? 0 : transpose)
              if (written && read) tonics = { written: written.tonic, sounding: read.tonic }
              if (!read) leave('keys')
              else if (index === 0) {
                if (!key || p === leader) {
                  key = read
                  modeless = !textAt(keyElement, 'mode')
                }
              } else if (p === leader) bar.key = read
            }
            const time = childOf(child, 'time')
            if (time && p === leader && index === 0) {
              const others = othersOfTime(time).map(inBeat)
              if (openTimeOf(time) === 'x') bar.timeHidden = 'x'
              if (others.length > 0) bar.timeWith = others
              announced = others.length > 0 ? [meter, ...others] : []
            }
            if (time && p === leader && index > 0) {
              const changed = meterIn(time, inBeat)
              const open = openTimeOf(time)
              if (open) bar.timeHidden = open
              else if (!changed) leave('timeSignatures')
              else {
                bar.meter = changed
                const grouped = groupingOfTime(time)
                const symbol = symbolOfTime(time, changed)
                if (grouped) bar.grouping = grouped
                if (symbol) bar.symbol = symbol
                const others = othersOfTime(time).map(inBeat)
                const inSet = announced.includes(changed)
                if (others.length > 0) bar.timeWith = others
                else if (inSet && time.attrs['print-object'] !== 'no') bar.timeWith = []
                if (others.length > 0) announced = [changed, ...others]
                else if (!inSet || bar.timeWith) announced = []
              }
            }
            for (const clefElement of childrenOf(child, 'clef')) {
              const number = Number(clefElement.attrs.number ?? 1)
              const staff = staffOf(number)
              const clef = clefOf(clefElement)
              const known = staves[staff]
              if (!clef || !known) {
                leave('notes')
                continue
              }
              lineClefs.set(number, clef)
              const here = at
              if (!isStruck(number, (onset) => onset < here)) {
                if (index === 0 || starting) known.clef = clef
                else changeClef(index, staff, clef)
              } else {
                clefsNext.set(staff, clef)
                if (isStruck(number, (onset) => onset >= here)) leave('clefs')
              }
            }
            for (const details of childrenOf(child, 'staff-details')) {
              const known = staves[staffOf(Number(details.attrs.number ?? 1))]
              const printed = details.attrs['print-object']
              if (known && printed === 'no') known.hidden = true
              if (known && printed !== undefined)
                known.turns = [...(known.turns ?? []), { bar: index, shown: printed !== 'no' }]
              if (known && textAt(details, 'staff-type') === 'ossia') known.ossia = true
            }
            for (const style of childrenOf(child, 'measure-style')) {
              const repeat = childOf(style, 'measure-repeat')
              const length = Number(repeat && textOf(repeat))
              const known = BAR_REPEATS.find((each) => each === length)
              if (repeat?.attrs.type === 'start' && known) bar.barRepeat = known
              const rests = numberAt(style, 'multiple-rest') ?? 0
              if (rests >= MULTI_REST.from && rests <= MULTI_REST.to) bar.multiRest = rests
            }
            break
          }
          case 'backup':
            at = backBy(at, exact(numberAt(child, 'duration') ?? 0, divisions.value))
            break
          case 'forward':
            at += exact(numberAt(child, 'duration') ?? 0, divisions.value)
            break
          case 'print':
            if (child.attrs['new-system'] === 'yes' || child.attrs['new-page'] === 'yes')
              bar.systemStart = true
            if (child.attrs['new-page'] === 'yes') bar.frameBreak = true
            break
          case 'barline':
            if (child.attrs.location === 'middle') {
              const barline = midBarlineOf(textAt(child, 'bar-style'))
              const into = Math.round(at)
              if (barline && p === leader && into > 0)
                bar.midBarlines = [
                  ...(bar.midBarlines ?? []).filter((line) => line.at !== into),
                  { at: into, barline },
                ].toSorted((a, b) => a.at - b.at)
            } else readBarline(child, bar, leave)
            break
          case 'harmony': {
            const tick =
              start + Math.round(at + exact(numberAt(child, 'offset') ?? 0, divisions.value))
            const chord = readHarmony(child)
            if (!chord) {
              if (textAt(child, 'kind') !== 'none') leave('chords')
              else if (!chords.has(tick)) chords.set(tick, null)
            } else if (!chords.has(tick)) {
              const look = harmonyLook(child)
              chords.set(tick, { chord: soundingChord(chord), ...(look ? { look } : {}) })
            }
            break
          }
          case 'figured-bass':
            figures.push({ after: figured, rows: readFiguredBass(child) })
            figured += exact(numberAt(child, 'duration') ?? 0, divisions.value)
            break
          case 'direction': {
            if (doubling && childAt(child, 'sound', 'instrument-change')) break
            const tick =
              start + Math.round(at + exact(numberAt(child, 'offset') ?? 0, divisions.value))
            const staff = staffOf(numberAt(child, 'staff') ?? 1)
            const written = textAt(child, 'voice')
            const voice = written === undefined ? undefined : `${staff}:${written}`
            const later = (marks: NoteMarks) => {
              const entry: Pending = { staff, tick, marks, voice }
              pending.push(entry)
              if (voice === undefined) awaiting.push(entry)
            }
            const openLine = (kind: 'octave' | 'bracket', span: LineSpan) => {
              closeLine(kind)
              openLines.set(`${kind} ${staff} ${voice ?? ''}`, span)
              lines.push(span)
            }
            const closeLine = (kind: 'octave' | 'bracket', stop?: string) => {
              const id =
                [`${kind} ${staff} ${voice ?? ''}`, `${kind} ${staff} `].find((each) =>
                  openLines.has(each),
                ) ??
                [...openLines.keys()].find(
                  (each) => voice === undefined && each.startsWith(`${kind} ${staff} `),
                )
              const span = id === undefined ? undefined : openLines.get(id)
              if (id === undefined || !span) return
              span.to = tick
              if (span.bracket) span.bracket.stop = stop
              openLines.delete(id)
            }
            const closeWedge = (id: string) => {
              const open = openWedges.get(id)
              if (!open) return
              openWedges.delete(id)
              if (tick > open.from)
                wedges.push({
                  staff: open.staff,
                  ...(open.voice === undefined ? {} : { voice: open.voice }),
                  span: { ...open.opening, from: open.from, to: tick },
                })
            }
            readDirection(child, {
              mark: later,
              wedge: (number, opening) => {
                const kind = `wedge ${number} `
                const own = `${kind}${staff}`
                const elsewhere = [...openWedges.keys()].find((each) => each.startsWith(kind))
                closeWedge(opening || openWedges.has(own) ? own : (elsewhere ?? own))
                if (opening) openWedges.set(own, { staff, voice, from: tick, opening })
              },
              gradual: (opening) => {
                closeWedge(`words ${staff}`)
                openWedges.set(`words ${staff}`, { staff, voice, from: tick, opening })
              },
              gradualEnd: () => closeWedge(`words ${staff}`),
              pedal: (kind, level, side) =>
                pedal.push({
                  tick,
                  ...(side ? { pedal: side } : {}),
                  kind,
                  ...(level === undefined ? {} : { level }),
                }),
              sostenuto,
              octave: (line) =>
                line
                  ? openLine('octave', {
                      staff,
                      voice,
                      from: tick,
                      octave: line,
                      to: Infinity,
                    })
                  : closeLine('octave'),
              bracket: (line, stop) =>
                line
                  ? openLine('bracket', {
                      staff,
                      voice,
                      from: tick,
                      bracket: line,
                      to: Infinity,
                    })
                  : closeLine('bracket', stop),
              bar: (marks) => Object.assign(bar, marks),
              rehearsal: (text, enclosed) => {
                if (p !== 0) return
                const words = text.trim()
                const counted = /^([A-Z]{1,3}|[1-9]\d{0,2})$/.test(words)
                if (counted && (enclosed || !ours)) {
                  if (!rehearsals.has(index)) rehearsals.set(index, words)
                } else bar.rehearsal ??= text
              },
              tempo: (read) => {
                const quarters = (each: { tempo: number; unit?: TempoUnit }) =>
                  each.tempo * unitQuarters(each.unit ?? '4')
                if (!tempo || !current) {
                  tempo = read
                  current = read
                  tempoText = read.text
                  tempoFlags = read.flags
                } else if (quarters(current) === quarters(read)) {
                  if (current === tempo && read.unit) tempo = current = read
                } else {
                  current = read
                  const inForce = meterAt[index] ?? meter
                  const unit = read.unit && read.unit !== beatUnit(inForce) ? read.unit : undefined
                  const mark = read.unit
                    ? read.tempo
                    : Math.round(tempoOf(read, inForce).tempo ?? 0)
                  if (mark < TEMPO_CHANGE.from || mark > TEMPO_CHANGE.to) leave('tempos')
                  else
                    bar.tempoChanges = withTempoChange(bar.tempoChanges, {
                      tempo: mark,
                      ...(read.to === undefined ? {} : { to: Math.round(read.to) }),
                      ...(tick > start ? { at: tick - start } : {}),
                      ...(unit ? { unit } : {}),
                      ...(read.text && !(read.word && tempoTermOf(read.word)?.text === read.text)
                        ? { text: read.text }
                        : {}),
                      ...(read.word ? { word: read.word } : {}),
                      ...read.flags,
                    })
                }
              },
              leave,
            })
            break
          }
          case 'note': {
            const read = readNote(
              child,
              (duration) => exact(duration, divisions.value),
              quarter,
              meter,
            )
            if (read.kind === 'skip') {
              leave('notes')
              if (!read.chord && !read.grace) at += read.ticks
              break
            }
            playedBy(noteInstrument(child))
            const joins = read.kind === 'note' && read.chord ? lastStruck : undefined
            const staff =
              joins && numberAt(child, 'staff') === undefined ? joins.staff : staffOf(read.staff)
            const voice =
              joins && textAt(child, 'voice') === undefined ? joins.voice : `${staff}:${read.voice}`
            for (const { after, rows } of figures) {
              const run = figuresOn.get(staff) ?? []
              run.push({ at: start + Math.round(at + after), rows, voice })
              figuresOn.set(staff, run)
            }
            figures = []
            figured = 0
            for (const entry of awaiting.filter((each) => each.staff === staff)) {
              entry.voice = voice
              awaiting.splice(awaiting.indexOf(entry), 1)
            }
            if (read.kind === 'rest') {
              if (read.slurs.length > 0)
                restSlurs.push({ staff, voice, tick: start + Math.round(at), slurs: read.slurs })
              const silence = {
                staff,
                voice,
                startTick: start + Math.round(at),
                durationTicks: Math.round(read.ticks),
              }
              silences.push({ ...silence, hidden: read.hidden })
              if (!read.hidden)
                restsRead.push({
                  ...silence,
                  marks: read.fermata ? { articulations: [read.fermata] } : {},
                })
              at += read.ticks
              break
            }
            const midi = onThePiano(read.midi + raised)
            if (read.grace) {
              const before = graces.get(voice) ?? []
              if (read.chord && before.at(-1)?.chord === false) leave('marks')
              if (read.finger || read.marks.articulations) leave('marks')
              graces.set(voice, [
                ...before,
                {
                  chord: read.chord,
                  note: {
                    midi,
                    spelled: soundingSpelling(read.spelled),
                    ...(read.appoggiatura ? { appoggiatura: true as const } : {}),
                  },
                  slurs: read.slurs,
                  tieStart: read.tieStart,
                },
              ])
              break
            }
            const before = last.get(voice)
            if (!read.chord && (between(at) || between(at + read.ticks))) rounded += 1
            const onset = read.chord && before ? before.startTick : start + Math.round(at)
            const ends =
              read.chord && before
                ? before.startTick + before.durationTicks
                : start + Math.round(at + read.ticks)
            if (!read.chord) at += read.ticks
            const marks: Building['marks'] = { ...read.marks }
            const beam = read.beam ?? (beamed && read.flagged ? 'break' : undefined)
            if (!read.chord && beam) marks.beam = beam
            if (ours && !read.chord && read.stem) marks.stem = read.stem
            const grace = graces.get(voice)
            if (grace && !read.chord) {
              marks.grace = grace.map((each) => each.note)
              grace.forEach(({ note, slurs, tieStart }, at) => {
                if (tieStart)
                  graceTies.push({ staff, voice, tick: onset, midi: note.midi, grace: at })
                graceSlurs.push({
                  staff,
                  voice,
                  tick: onset,
                  slurs: slurs.filter((slur) => slur.type === 'start'),
                  grace: at,
                })
              })
              graces.delete(voice)
            }
            const building: Building = {
              staff,
              voice,
              midi,
              spelled: soundingSpelling(read.spelled),
              startTick: onset,
              durationTicks: ends - onset,
              ...(read.finger ? { finger: read.finger } : {}),
              ...(read.courtesy ? { courtesy: read.courtesy } : {}),
              marks,
              lyrics: read.lyrics.map(({ number, ...lyric }) => {
                const verse = verses.get(number) ?? verseNumbered(number) ?? verses.size
                verses.set(number, verse)
                return { verse, ...lyric }
              }),
              tieStart: read.tieStart,
              tieStop: read.tieStop,
              tieAsLine: ours && read.tieNumbered,
              articulated: read.marks.articulations !== undefined,
              slurs: read.chord ? [] : read.slurs,
            }
            if (read.chord && before) {
              building.marks = { ...before.marks, ...building.marks }
              before.slurs.push(...read.slurs)
            }
            if (!read.chord) {
              last.set(voice, building)
              lastStruck = building
            }
            notes.push(building)
            const trill = `trill ${staff} ${voice}`
            if (read.wavy.starts && !marks.trillAccidental && !marks.trillUpper) {
              const span: LineSpan = {
                staff,
                voice,
                from: onset,
                to: ends,
                trill: true,
              }
              if (marks.ornament === 'trill') delete marks.ornament
              openLines.set(trill, span)
              lines.push(span)
            }
            if (read.wavy.stops) {
              const span = openLines.get(trill)
              if (span) span.to = ends
              openLines.delete(trill)
            }
            if (read.leftOut) leave('marks', read.leftOut)
            break
          }
          default:
            break
        }
      }
    })
    const unled = [...graces.values()].flat().length
    if (unled > 0) leave('marks', unled)
    if (byName && !concert.has(p))
      for (const place of own) {
        const staff = staves[place]
        if (staff) staves[place] = { ...staff, transposition: -byName.chromatic }
      }
    const [instrument, ...others] = scorePart ? childrenOf(scorePart, 'score-instrument') : []
    const sound =
      instrument && !doubling && others.length === 0
        ? textAt(instrument, 'instrument-name')?.trim()
        : undefined
    played.push({
      ...(name ? { name } : {}),
      ...(sound && sound !== name ? { sound } : {}),
      staves: own,
      ...(doubling
        ? {
            instruments: doubling.names.map((each, at) => ({
              name: each,
              staves: owns[at] ?? [],
            })),
          }
        : {}),
    })
  })
  const parts = keyboardsJoined(
    played,
    rawParts.map(({ id }) => id),
    bracedPairs(childAt(root, 'part-list') ?? root),
  )
  parts.forEach((part, at) => {
    for (const place of part.staves) {
      const staff = staves[place]
      if (staff) staff.part = at
    }
  })
  if (rounded > 0) leave('rhythms', rounded)

  applyLines(notes, lines)
  let grouped = grouping
  const timed = lengths.map((ticks, at) => {
    const bar = bars[at]
    if (bar?.meter) grouped = bar.grouping
    return {
      beats: ticks / TICKS_PER_BEAT,
      meter: meterAt[at],
      grouping: grouped,
      barline: bar?.barline,
      repeatStart: bar?.repeatStart,
    }
  })
  keepWritten(
    notes,
    starts,
    timed.map((_, at) => writtenBar(timed, at, meter)),
  )
  partArticulations(notes, ours)
  const { notes: joined, spans: tied } = joinTies(notes, graceTies, staves)
  const unseenRests = hiddenRests(
    lengths.map((ticks, index) => ({
      from: starts[index] ?? 0,
      to: (starts[index] ?? 0) + ticks,
    })),
    joined,
    silences,
  )
  const resting: ReadRest[] = [...restsRead, ...unseenRests]
  for (const [staff, run] of figuresOn) {
    const inOrder = run.toSorted((a, b) => a.at - b.at)
    joinSuspensions(inOrder).forEach((read, index) => {
      const from = inOrder[index]
      if (!read || !from) return
      const { figures, resolvesAfter } = read
      pending.push({
        staff,
        tick: from.at,
        marks: { figures },
        voice: from.voice,
        ...(resolvesAfter === undefined ? {} : { resolvesAfter }),
      })
    })
  }
  const homeless = applyDirections(joined, pending, resting, (tick) => {
    const bar = starts.findLastIndex((start) => start <= tick)
    return (starts[bar] ?? 0) + (lengths[bar] ?? 0)
  })
  if (homeless > 0) leave('marks', homeless)
  const slurred = slursOf(joined, [...graceSlurs, ...restSlurs], staves)
  const spans = [...slurred.spans, ...tied, ...wedges.map((each) => voicedSpan(each, joined))]
  const read: ReadNote[] = joined.map((n) => {
    const {
      lyrics: _lyrics,
      tieStart: _start,
      tieStop: _stop,
      tieAsLine: _line,
      articulated: _articulated,
      marks,
      finger,
      ...rest
    } = n
    return {
      ...rest,
      ...(finger ? { finger } : {}),
      ...(Object.keys(marks).length > 0 ? { marks } : {}),
    }
  })
  closeUpVerses(joined)
  withLyrics(joined, read, slurred.ends)

  const appData = childrenOf(
    childAt(root, 'identification', 'miscellaneous') ?? root,
    'miscellaneous-field',
  ).find((field) => field.attrs.name === APP_FIELD)
  const givenTitle = (...path: string[]) => {
    const given = textAt(root, ...path)
    return given && !UNTITLED.has(given.trim().toLowerCase()) ? given : undefined
  }
  const title =
    givenTitle('work', 'work-title') ||
    givenTitle('movement-title') ||
    creditOf(root, 'title') ||
    childrenOf(root, 'credit')
      .map((credit) => childOf(credit, 'credit-words'))
      .find((words) => words !== undefined && textOf(words) !== '')
      ?.children.map((each) => (typeof each === 'string' ? each : textOf(each)))
      .join('') ||
    undefined
  const work = givenTitle('work', 'work-title')?.trim()
  const movementTitle = givenTitle('movement-title')?.trim()
  const movement = work && movementTitle && movementTitle !== work ? movementTitle : undefined
  const subtitle = subtitleOf(root, title?.trim(), movementTitle)
  const creator = (type: string) => {
    const named = childrenOf(childAt(root, 'identification') ?? root, 'creator')
      .find((each) => each.attrs.type === type)
      ?.children.map((each) => (typeof each === 'string' ? each : textOf(each)))
      .join('')
      .trim()
    return named && !namesOnlyRoles(named) ? named : undefined
  }
  const { composer, arranger: arrangedBy } = musicBy(creator('composer'))
  const opus = textAt(root, 'work', 'work-number')?.trim()
  const lyricist = creator('lyricist')
  const arranger = creator('arranger') ?? arrangedBy
  const translator = creator('translator')
  const identified = (name: string) => {
    const found = childAt(childAt(root, 'identification') ?? root, name)
    return found ? textOf(found).trim() || undefined : undefined
  }
  const pickup = opensOnPickup(
    lengths.map((ticks) => ({ beats: ticks / TICKS_PER_BEAT })),
    meter,
  )
  for (const [index, rehearsalMark] of readRehearsals(rehearsals, bars, pickup))
    barAt(index).rehearsalMark = rehearsalMark
  const rights = copyrightOf(identified('rights'))
  const sourceLine = identified('source')

  const firstBarEnd = (starts[0] ?? 0) + (lengths[0] ?? 0)
  const lastBarStart = starts.at(-1) ?? 0
  const plainMajor = key && !key.minor && !key.mode && !key.open ? keySignature(key) : undefined
  const opensMinor =
    plainMajor !== undefined &&
    (modeless
      ? inferMinor(plainMajor, read, { firstBarEnd, lastBarStart, title: title?.trim() })
      : minorByTitle(plainMajor, title?.trim() ?? '', { notes: read, lastBarStart }))
  const keyRead = opensMinor ? signatureKey(plainMajor, true) : key
  if (opensMinor)
    for (const bar of bars)
      if (bar?.key && !bar.key.minor && !bar.key.mode && keySignature(bar.key) === plainMajor)
        bar.key = signatureKey(plainMajor, true)
  return {
    ...(title ? { title: oneLine(title) } : {}),
    ...(movement ? { movement } : {}),
    ...(subtitle ? { subtitle } : {}),
    ...(composer ? { composer } : {}),
    ...(opus ? { opus } : {}),
    ...(lyricist ? { lyricist } : {}),
    ...(arranger ? { arranger } : {}),
    ...(translator ? { translator } : {}),
    ...(rights ? { rights } : {}),
    ...(sourceLine ? { source: sourceLine } : {}),
    key: keyRead ?? signatureKey(0, false),
    meter,
    ...(timeSymbol ? { timeSymbol: true } : {}),
    ...(timeHidden ? { timeHidden: true } : {}),
    ...(grouping ? { grouping } : {}),
    ...tempoOf(tempo, meter),
    ...(tempoText ? { tempoText } : {}),
    ...openingLook(tempoFlags),
    parts,
    staves: staves.map(({ turns, ...staff }) =>
      turns ? { ...staff, shown: shownRuns(turns, lengths.length) } : staff,
    ),
    bars: lengths.map((ticks, index) => ({
      ...bars[index],
      startTick: starts[index] ?? 0,
      ticks,
    })),
    notes: read.sort((a, b) => a.startTick - b.startTick || a.staff - b.staff || a.midi - b.midi),
    rests: resting.filter((rest) => Object.keys(rest.marks).length > 0),
    spans: spans.sort(
      (a, b) => a.staff - b.staff || a.span.from - b.span.from || b.span.to - a.span.to,
    ),
    pedal: pedalLine(pedal),
    chords: [...chords]
      .sort(([a], [b]) => a - b)
      .map(([startTick, written]) => ({
        startTick,
        chord: written?.chord ?? null,
        ...(written?.look ? { look: written.look } : {}),
      })),
    ...(appData ? { appData: textOf(appData) } : {}),
    leftOut,
    named,
  }
}

const withoutApprox = ({ approx: _, ...flags }: TempoFlags): TempoFlags => flags

function openingLook(flags: TempoFlags): Pick<ReadScore, 'tempoLook'> {
  const look = tempoLookOf(flags) ?? tempoLookOf(withoutApprox(flags))
  return look === 'mark' || look === null ? {} : { tempoLook: look }
}

function tempoOf(
  tempo: { tempo: number; to?: number; unit?: TempoUnit } | undefined,
  meter: Meter,
): { tempo?: number; tempoTo?: number; tempoUnit?: TempoUnit } {
  if (!tempo) return {}
  const beat: TempoUnit = beatIsDotted(meter) ? '4.' : '4'
  const unit = tempo.unit ?? '4'
  const inBeats = (mark: number) => hundredths((mark * unitQuarters(unit)) / unitQuarters(beat))
  return {
    tempo: inBeats(tempo.tempo),
    ...(tempo.to === undefined ? {} : { tempoTo: inBeats(tempo.to) }),
    ...(tempo.unit && tempo.unit !== beat ? { tempoUnit: tempo.unit } : {}),
  }
}

function barQuarters(meter: Meter): number {
  const { count, unit } = meterParts(meter)
  return (count * 4) / unit
}

function openTimeOf(time: XmlElement): OpenTime | undefined {
  const open = childOf(time, 'senza-misura')
  if (!open) return undefined
  return textOf(open).trim().toLowerCase() === 'x' ? 'x' : true
}

function othersOfTime(time: XmlElement): Meter[] {
  const others = childOf(time, 'interchangeable')
  if (!others) return []
  const units = childrenOf(others, 'beat-type').map((each) => Number(textOf(each)))
  return childrenOf(others, 'beats').flatMap((each, at) => {
    const beats = textOf(each).split('+').map(Number)
    const unit = units[at] ?? 0
    const count = beats.reduce((sum, part) => sum + part, 0)
    return additiveMeter(beats, unit) ?? meterOf(count, unit) ?? []
  })
}

function meterIn(time: XmlElement, inBeat: (meter: Meter) => Meter): Meter | undefined {
  const meter = meterOfTime(time)
  return meter && inBeat(meter)
}

function meterOfTime(time: XmlElement): Meter | undefined {
  if (childOf(time, 'senza-misura')) return undefined
  const groups = groupingOfTime(time)
  const unit = numberAt(time, 'beat-type') ?? 0
  if (groups)
    return meterOf(
      groups.reduce((sum, part) => sum + part, 0),
      unit,
    )
  const beats = (textAt(time, 'beats') ?? '').split('+').map(Number)
  return (
    additiveMeter(beats, unit) ??
    meterOf(
      beats.reduce((sum, part) => sum + part, 0),
      unit,
    )
  )
}

function groupingOfTime(time: XmlElement): readonly number[] | undefined {
  const beats = childrenOf(time, 'beats').map((each) => Number(textOf(each)))
  const units = childrenOf(time, 'beat-type').map((each) => Number(textOf(each)))
  const [unit] = units
  return beats.length > 1 &&
    units.length === beats.length &&
    units.every((each) => each === unit) &&
    beats.every((each) => Number.isInteger(each) && each > 0)
    ? beats
    : undefined
}

function symbolOfTime(time: XmlElement, meter: Meter): MeterSymbol | undefined {
  const symbol = time.attrs.symbol
  return (symbol === 'common' || symbol === 'cut') && meterSymbol(meter) === symbol
    ? symbol
    : undefined
}

function keyOf(element: XmlElement): Key | undefined {
  const fifths = numberAt(element, 'fifths')
  if (fifths === undefined || Math.abs(fifths) > 7) return undefined
  const mode = textAt(element, 'mode')
  if (mode === 'none' && fifths === 0) return OPEN_KEY
  return isChurchMode(mode)
    ? signatureKey(fifths, false, mode)
    : signatureKey(fifths, mode === 'minor')
}

const BARLINE_OF_STYLE: Readonly<Record<string, Barline>> = {
  heavy: 'heavy',
  dashed: 'dashed',
  dotted: 'dotted',
  'heavy-heavy': 'heavyDouble',
  tick: 'tick',
  short: 'short',
  none: 'invisible',
}

function midBarlineOf(style: string | undefined): MidBarline['barline'] | undefined {
  if (style === 'light-light') return 'double'
  if (style === 'light-heavy') return 'final'
  const barline = style === undefined ? undefined : BARLINE_OF_STYLE[style]
  return MID_BARLINES.find((each) => each === barline)
}

function readBarline(
  barline: XmlElement,
  bar: { -readonly [K in keyof ReadBar]?: ReadBar[K] },
  leave: (kind: LeftOut) => void,
) {
  const left = barline.attrs.location === 'left'
  const style = textAt(barline, 'bar-style')
  const repeat = childOf(barline, 'repeat')?.attrs.direction
  if (!left && childOf(barline, 'fermata')) bar.barFermata = true
  if (repeat === 'forward') bar.repeatStart = true
  if (repeat === 'backward') {
    bar.barline = 'repeat'
    const times = Number(childOf(barline, 'repeat')?.attrs.times)
    if (times >= 3 && times <= 9) bar.times = times
  } else if (!left && style === 'light-heavy') bar.barline ??= 'final'
  else if (!left && style === 'light-light') bar.barline ??= 'double'
  else if (!left && style !== undefined && style in BARLINE_OF_STYLE)
    bar.barline ??= BARLINE_OF_STYLE[style]
  const ending = childOf(barline, 'ending')
  if (ending && ending.attrs.type === 'start') {
    const found = endingOfNumbers(ending.attrs.number ?? '')
    const endingText = endingTextOf(textOf(ending))
    if (found) Object.assign(bar, found, endingText === undefined ? {} : { endingText })
    else leave('endings')
  }
  if (childOf(barline, 'segno')) bar.segno = true
  if (childOf(barline, 'coda')) bar.coda = true
}

interface WrittenLine {
  readonly id: string | undefined
  readonly form: string | undefined
  readonly start: string | undefined
  stop: string | undefined
}

const isHook = (end: string | undefined) => end === 'up' || end === 'down' || end === 'both'

function bracketOf({ id, form, start, stop }: WrittenLine): BracketLine {
  const weighted = WEIGHTED_LINES.find((line) => id?.startsWith(`${line}-`))
  if (weighted) return weighted
  const dashed = form === 'dashed' || form === 'dotted'
  if (isHook(start) || isHook(stop)) {
    if (dashed) return form === 'dashed' ? 'bracket-dashed' : 'bracket-dotted'
    if (stop !== undefined && !isHook(stop)) return 'bracket-start'
    return isHook(start) ? 'bracket' : 'bracket-end'
  }
  if (form === 'wavy') return 'line-wavy'
  if (start === 'arrow' || stop === 'arrow') return dashed ? 'line-dashed-arrow' : 'line-arrow'
  return dashed ? 'line-dashed' : 'line'
}

interface DirectionReader {
  readonly mark: (marks: NoteMarks) => void
  readonly wedge: (number: string, opening: HairpinOpening | null) => void
  readonly gradual: (opening: HairpinOpening) => void
  readonly gradualEnd: () => void
  readonly pedal: (kind: Pedal, level?: PedalLevel, side?: SidePedal) => void
  readonly sostenuto: Set<string>
  readonly octave: (line: OctaveLine | undefined) => void
  readonly bracket: (line: WrittenLine | undefined, stop?: string) => void
  readonly bar: (marks: BarMarks) => void
  readonly rehearsal: (text: string, enclosed: boolean) => void
  readonly tempo: (tempo: {
    tempo: number
    to?: number
    unit?: TempoUnit
    word?: TempoWord
    text?: string
    flags: TempoFlags
  }) => void
  readonly leave: (kind: LeftOut) => void
}

const SYSTEM_WIDE: ReadonlySet<string> = new Set(['only-top', 'also-top'])

const directionOf = (sound: XmlElement): XmlElement => ({
  name: 'direction',
  attrs: {},
  children: [sound, ...childrenOf(sound, 'offset')],
})

function runsOf(pieces: readonly XmlElement[]): readonly TextRun[] | undefined {
  const all = pieces.map(rawText).join('')
  const cut = all.length - all.trimStart().length
  const length = all.trim().length
  let at = -cut
  const runs = pieces.flatMap((piece): TextRun[] => {
    const from = Math.max(at, 0)
    at += rawText(piece).length
    const to = Math.min(at, length)
    const style = characterStyleWith(flagsOfWords(piece.attrs))
    return style === undefined || to <= from ? [] : [{ style, from, to }]
  })
  return runs.length > 0 ? runs : undefined
}

function readDirection(direction: XmlElement, read: DirectionReader) {
  const sound = childOf(direction, 'sound')
  let tempoRead = false
  let said: TempoWord | undefined
  let phrase: string | undefined
  let approx = false
  let wordsHidden = false
  let pendingMetronome:
    { tempo: number; to?: number; unit: TempoUnit; hidden: boolean; bracketed: boolean } | undefined
  const namesTempo =
    sound?.attrs.tempo !== undefined ||
    childrenOf(direction, 'direction-type').some((type) => childOf(type, 'metronome'))
  const dashes = childrenOf(direction, 'direction-type')
    .map((type) => childOf(type, 'dashes'))
    .find((each) => each !== undefined)
  const withDynamic = childrenOf(direction, 'direction-type').some((type) =>
    childOf(type, 'dynamics'),
  )
  let dynamicRead = false
  let onLine = false
  const line = childrenOf(direction, 'direction-type')
    .flatMap((type) => childrenOf(type, 'bracket'))
    .find((bracket) => bracket.attrs.type === 'start')
  for (const type of childrenOf(direction, 'direction-type')) {
    if (childOf(type, 'dynamics')) dynamicRead = true
    const pieces = childrenOf(type, 'words')
    const inPieces = pieces.length > 1 && !namesTempo && !withDynamic && !dashes
    for (const child of type.children) {
      if (typeof child === 'string') continue
      if (inPieces && pieces.includes(child) && child !== pieces[0]) continue
      const unseen = (kind: string): NoteMarks => {
        const by = Math.round(Number(child.attrs['relative-y'] ?? 0) / TENTHS_PER_HALF_SPACE)
        const along = Math.round(Number(child.attrs['relative-x'] ?? 0) / TENTHS_PER_HALF_SPACE)
        const x = Number.isFinite(along) ? along : 0
        const y = Number.isFinite(by) ? by : 0
        return {
          ...(child.attrs['print-object'] === 'no' ? { hidden: [kind] } : {}),
          ...(x !== 0 || y !== 0 ? { offset: { [kind]: { x, y } } } : {}),
        }
      }
      switch (child.name) {
        case 'dynamics': {
          for (const each of child.children) {
            if (typeof each === 'string') continue
            const dynamic = DYNAMICS.find(
              (name) =>
                name === each.name ||
                (each.name === 'other-dynamics' && name === textOf(each).trim()),
            )
            const qualifier =
              each.name === 'other-dynamics'
                ? DYNAMIC_QUALIFIERS.find((word) => QUALIFIER_TEXT[word] === textOf(each).trim())
                : undefined
            if (dynamic) read.mark({ dynamic, ...unseen('dynamic') })
            else if (qualifier) read.mark({ dynamicQualifier: qualifier })
            else
              read.mark({
                text: each.name === 'other-dynamics' ? textOf(each).trim() : each.name,
                textRuns: [{ style: 'character.bold-italic' }],
                ...(direction.attrs.placement === 'above' ? {} : { textBelow: true }),
              })
          }
          break
        }
        case 'dashes': {
          if (child.attrs.type === 'stop') read.gradualEnd()
          break
        }
        case 'wedge': {
          const kind = child.attrs.type
          const form = kind === 'crescendo' ? 'cresc' : kind === 'diminuendo' ? 'dim' : null
          if (kind === 'continue') break
          read.wedge(
            child.attrs.number ?? '1',
            form && {
              kind: 'hairpin',
              form,
              ...(child.attrs.niente === 'yes' ? { niente: true } : {}),
              ...(child.attrs['print-object'] === 'no' ? { hidden: true } : {}),
              ...wedgePlace(child.attrs),
            },
          )
          break
        }
        case 'octave-shift': {
          const kind = child.attrs.type
          const size = Number(child.attrs.size ?? 8)
          if (kind === 'continue') break
          if (kind === 'stop') read.octave(undefined)
          else if (size === 22) read.octave(kind === 'down' ? '22ma' : '22mb')
          else if (size === 15) read.octave(kind === 'down' ? '15ma' : '15mb')
          else if (size === 8) read.octave(kind === 'down' ? '8va' : '8vb')
          else read.leave('marks')
          break
        }
        case 'bracket': {
          const kind = child.attrs.type
          const form = child.attrs['line-type']
          const end = child.attrs['line-end']
          if (kind === 'stop') read.bracket(undefined, end)
          else if (kind === 'start' && (!dashes || onLine))
            read.bracket({ form, start: end, stop: undefined, id: child.attrs.id })
          break
        }
        case 'pedal': {
          const kind = child.attrs.type
          const damper = Number(sound?.attrs['damper-pedal']) / DAMPER_PERCENT
          const level = PEDAL_LEVELS.find((each) => each === damper)
          const number = child.attrs.number ?? '1'
          if (kind === 'sostenuto') {
            read.sostenuto.add(number)
            read.pedal('down', undefined, 'sostenuto')
          } else if (kind === 'start' || kind === 'resume') read.pedal('down', level)
          else if (kind === 'stop' || kind === 'discontinue')
            read.pedal('up', undefined, read.sostenuto.delete(number) ? 'sostenuto' : undefined)
          else if (kind === 'change') read.pedal('change', level)
          break
        }
        case 'symbol': {
          const expression = EXPRESSION_BY_GLYPH.get(textOf(child).trim())
          if (expression) read.mark({ expression, ...unseen('expression') })
          break
        }
        case 'words': {
          const written = inPieces ? pieces.map(rawText).join('').trim() : textOf(child).trim()
          const words = normalWords(written)
          if (words === '') break
          if (namesTempo && child.attrs['print-object'] === 'no') wordsHidden = true
          const lineWords = {
            lineWords: written,
            ...(LINE_WORDS_PLACES.flatMap((at) =>
              LINE_WORDS_HALIGN[at] === child.attrs.halign ? [{ lineWordsAt: at }] : [],
            )[0] ?? {}),
          }
          if (line?.attrs.id?.endsWith(WORDED_LINE)) {
            read.mark(lineWords)
            break
          }
          const soft = sound?.attrs['soft-pedal']
          if (soft === 'yes' || soft === 'no') {
            read.pedal(soft === 'yes' ? 'down' : 'up', undefined, 'una-corda')
            break
          }
          const gradual = dashes?.attrs.type === 'start' ? hairpinWordsOf(words) : null
          if (gradual) {
            read.gradual(gradual)
            break
          }
          if (withDynamic) {
            if (written === '(' || written === ')') read.mark({ dynamicEditorial: true })
            else
              read.mark({
                dynamicWords: written,
                ...(dynamicRead ? {} : { dynamicWordsFirst: true }),
              })
            break
          }
          const relative = relativeTempoOf(words)
          if (relative) {
            read.mark({ ...relative, ...unseen('expression') })
            break
          }
          const expression = EXPRESSION_WORDS.get(words)
          const jump = jumpMarkOf(words, sound)
          const swing = SWING_BY_TEXT.get(written)
          const numeral = parseNumeral(written)
          const nashville = readNashville(written)
          const term = namesTempo ? tempoTermWritten(words)?.id : undefined
          if (term) {
            said ??= term
            phrase ??= written
          } else if (expression) read.mark({ expression, ...unseen('expression') })
          else if (jump) read.bar(jump)
          else if (namesTempo) {
            if (APPROX_WORDS.has(words)) approx = true
            else if (Number(written) !== Number(sound?.attrs.tempo)) {
              phrase ??= written
            }
            break
          } else if (swing) read.mark({ swing, ...unseen('swing') })
          else if (numeral) read.mark({ numeral: numeralText(numeral), ...unseen('numeral') })
          else if (nashville) read.mark({ nashville, ...unseen('nashville') })
          else if (line) {
            read.mark(lineWords)
            onLine = true
          } else
            read.mark({
              text: written,
              ...(child.attrs.enclosure === 'rectangle' ? { textBox: true } : {}),
              ...wordsStyle(child.attrs),
              ...(inPieces ? { textRuns: runsOf(pieces) } : {}),
              ...(direction.attrs.placement === 'below' ? { textBelow: true } : {}),
              ...(SYSTEM_WIDE.has(direction.attrs.system ?? '') ? { textSystem: true } : {}),
              ...unseen('text'),
            })
          break
        }
        case 'other-direction':
          if (textOf(child).startsWith(COUNTED_BAR))
            read.bar({ counted: textOf(child) === `${COUNTED_BAR}1` ? 'first' : 'next' })
          break
        case 'rehearsal':
          read.rehearsal(textOf(child), child.attrs.enclosure !== undefined)
          break
        case 'segno':
          read.bar({ segno: true })
          break
        case 'coda':
          read.bar(sound?.attrs.tocoda ? { toCoda: true } : { coda: true })
          break
        case 'metronome': {
          const tempoEquation = equationOf(child)
          if (tempoEquation) {
            read.mark({ tempoEquation })
            break
          }
          const unit = tempoUnitOf(child)
          const perMinute = perMinuteOf(child)
          if (unit && perMinute) {
            tempoRead = true
            const { approx: about, ...speed } = perMinute
            approx ||= about
            pendingMetronome = {
              ...speed,
              unit,
              hidden: child.attrs['print-object'] === 'no',
              bracketed: child.attrs.parentheses === 'yes',
            }
          }
          break
        }
        default:
          break
      }
    }
  }
  const word = {
    ...(said ? { word: said } : {}),
    ...(phrase ? { text: phrase } : {}),
  }
  const wordsShown = Boolean(said || phrase) && !wordsHidden
  const flagsOf = (markShown: boolean, bracketed: boolean): TempoFlags => ({
    ...(approx ? { approx: true } : {}),
    ...(bracketed ? { bracketed: true } : {}),
    ...(markShown ? {} : wordsShown ? { wordOnly: true } : { hidden: true }),
  })
  if (pendingMetronome) {
    const { hidden, bracketed, ...mark } = pendingMetronome
    read.tempo({ ...mark, ...word, flags: flagsOf(!hidden, bracketed) })
  }
  const quarters = Number(sound?.attrs.tempo)
  if (!tempoRead && Number.isFinite(quarters) && quarters > 0)
    read.tempo({
      tempo: quarters,
      ...word,
      flags: flagsOf(false, false),
    })
}

type NoteRead =
  | { kind: 'skip'; ticks: Tick; chord: boolean; grace: boolean }
  | {
      kind: 'rest'
      ticks: Tick
      staff: number
      voice: string
      slurs: SlurFlag[]
      hidden: boolean
      fermata?: Fermata
    }
  | {
      kind: 'note'
      ticks: Tick
      staff: number
      voice: string
      chord: boolean
      grace: boolean
      appoggiatura: boolean
      midi: number
      spelled: SpelledNote
      finger?: Finger
      courtesy?: Courtesy
      marks: NoteMarks
      lyrics: { number: string; syllable?: Syllable; extend?: Lyric['extend'] }[]
      tieStart: boolean
      tieStop: boolean
      tieNumbered: boolean
      leftOut: number
      wavy: { readonly starts: boolean; readonly stops: boolean }
      flagged: boolean
      beam?: BeamMark
      stem?: StemSide
      slurs: SlurFlag[]
    }

const ROUNDING_IN_A_QUARTER = 64

function noteTicks(
  note: XmlElement,
  toTicks: (duration: number) => number,
  quarter: number,
): number {
  const given = toTicks(numberAt(note, 'duration') ?? 0)
  const base = typeWholes.get(textAt(note, 'type') ?? '')
  if (base === undefined) return given
  const dots = childrenOf(note, 'dot').length
  const modification = childOf(note, 'time-modification')
  const actual = (modification && numberAt(modification, 'actual-notes')) || 1
  const normal = (modification && numberAt(modification, 'normal-notes')) || 1
  const written = 4 * base * (2 - 1 / 2 ** dots) * (normal / actual) * quarter
  const division = toTicks(1)
  const roundedInFile = Math.abs(written / division - Math.round(written / division)) > 1e-6
  return roundedInFile && Math.abs(written - given) < division ? written : given
}

function ratioOf(note: XmlElement, meter: Meter): TupletRatio | undefined {
  const modification = childOf(note, 'time-modification')
  const num = modification && numberAt(modification, 'actual-notes')
  const numbase = modification && numberAt(modification, 'normal-notes')
  const type = (modification && textAt(modification, 'normal-type')) ?? textAt(note, 'type') ?? ''
  const wholes = typeWholes.get(type)
  const unit = wholes === undefined ? undefined : NOTE_VALUES.find((value) => value * wholes === 1)
  if (num === undefined || numbase === undefined || unit === undefined) return undefined
  const ratio = { num, numbase, unit }
  return ratioWindow(ratio, meter) && needsRatio(ratio, meter) ? ratio : undefined
}

const MICROTONE_OF_SMUFL: ReadonlyMap<string, Microtone> = new Map(
  MICROTONES.map((kind) => [MICROTONE_SMUFL[kind], kind]),
)

const FLAGGED: ReadonlySet<string> = new Set(['eighth', '16th', '32nd', '64th', '128th', '256th'])

function beamMarkOf(note: XmlElement): BeamMark | undefined {
  const first = childrenOf(note, 'beam').find((beam) => (beam.attrs.number ?? '1') === '1')
  const place = first && textOf(first).trim()
  if (place === 'begin') return 'start'
  if (place === 'continue' || place === 'end') return 'join'
  return place === NO_BEAM ? 'break' : undefined
}

function readNote(
  note: XmlElement,
  toTicks: (duration: number) => number,
  quarter: number,
  meter: Meter,
): NoteRead {
  const chord = childOf(note, 'chord') !== undefined
  const graceElement = childOf(note, 'grace')
  const grace = graceElement !== undefined
  const ticks = grace ? 0 : noteTicks(note, toTicks, quarter)
  const staff = numberAt(note, 'staff') ?? 1
  const voice = textAt(note, 'voice') ?? '1'
  if (childOf(note, 'unpitched')) return { kind: 'skip', ticks, chord, grace }
  const slurs = childrenOf(note, 'notations').flatMap((notations) =>
    notations.children.flatMap((child) => {
      if (typeof child === 'string') return []
      const flag =
        child.name === 'slur'
          ? slurFlagOf(child.attrs)
          : child.name === 'slide'
            ? noteLineFlagOf(child.attrs)
            : null
      return flag ? [flag] : []
    }),
  )
  if (childOf(note, 'rest')) {
    const fermata = childrenOf(note, 'notations')
      .flatMap((notations) => childrenOf(notations, 'fermata'))
      .map((each) => FERMATA_OF.get(textOf(each)) ?? 'fermata')[0]
    return {
      kind: 'rest',
      ticks,
      staff,
      voice,
      slurs,
      hidden: note.attrs['print-object'] === 'no',
      ...(fermata ? { fermata } : {}),
    }
  }
  const pitch = childOf(note, 'pitch')
  const step = pitch && textAt(pitch, 'step')
  const octave = pitch && numberAt(pitch, 'octave')
  const letter = LETTERS.find((each) => each === step)
  if (!pitch || !step || !letter || STEPS[step] === undefined || octave === undefined)
    return { kind: 'skip', ticks, chord, grace }
  const microtone = MICROTONE_OF_SMUFL.get(childOf(note, 'accidental')?.attrs.smufl ?? '')
  const written = microtone ? 0 : (numberAt(pitch, 'alter') ?? 0)
  const quarterTone = Math.round(written * 2) % 2 === 0 ? 0 : Math.sign(written)
  const alter = quarterTone === 0 ? Math.round(written) : Math.trunc(written)
  const clamped = Math.max(-3, Math.min(3, alter))
  const accidental = isAccidental(clamped) ? clamped : 0
  const midi = (octave + 1) * 12 + (STEPS[step] ?? 0) + alter
  const marks: { -readonly [K in keyof NoteMarks]: NoteMarks[K] } = {}
  const fingerings: XmlElement[] = []
  let leftOut = 0
  const wavy = { starts: false, stops: false }
  const ties = childrenOf(note, 'tie').map((tie) => tie.attrs.type)
  let tieStart = ties.includes('start')
  const head =
    childOf(note, 'notehead')?.attrs.parentheses === 'yes'
      ? 'bracketed'
      : NOTEHEAD_OF.get(textAt(note, 'notehead') ?? '')
  if (head === 'slash' && textAt(note, 'stem') === 'none') marks.slash = 'beat'
  else if (textAt(note, 'stem') === 'none') marks.noStem = true
  if (textAt(note, 'notehead') === 'none') marks.noHead = true
  if (/^natural-(sharp|flat)$/.test(textAt(note, 'accidental') ?? '')) marks.natural = true
  if (head && !marks.slash) marks.head = head
  const stem = textAt(note, 'stem')
  const flagged = FLAGGED.has(textAt(note, 'type') ?? '')
  const beam = flagged ? beamMarkOf(note) : undefined
  const fan = childrenOf(note, 'beam').find((beam) => beam.attrs.fan)?.attrs.fan
  if (fan === 'accel' || fan === 'rit') marks.feather = fan
  if (childOf(note, 'type')?.attrs.size === 'cue') marks.cue = true
  if (childOf(note, 'cue')) {
    marks.cue = true
    marks.mute = true
  }
  const ink = INKS.find((each) => INK_HEX[each] === note.attrs.color?.toUpperCase())
  if (ink) marks.ink = ink
  const loudness = note.attrs.dynamics === undefined ? undefined : Number(note.attrs.dynamics)
  if (loudness === 0) marks.mute = true
  else if (loudness !== undefined && Number.isFinite(loudness)) {
    const velocity = Math.round((loudness / 100) * FORTE_VELOCITY)
    if (isNoteVelocity(velocity)) marks.velocity = velocity
  }
  const passes = PLAY_PASSES.filter((pass) =>
    (note.attrs['time-only'] ?? '')
      .split(',')
      .map((part) => part.trim())
      .includes(String(pass)),
  )
  if (passes.length > 0) marks.passes = passes
  if (quarterTone === 1 || quarterTone === -1) marks.quarter = quarterTone
  if (microtone) marks.microtone = microtone
  let tieStop = ties.includes('stop')
  let tieNumbered = false
  for (const notations of childrenOf(note, 'notations')) {
    for (const child of notations.children) {
      if (typeof child === 'string') continue
      switch (child.name) {
        case 'tied':
          if (child.attrs.type === 'start') tieStart = true
          if (child.attrs.type === 'start' && child.attrs['line-type'] === 'dashed')
            marks.tieDashed = true
          if (child.attrs.type === 'stop') tieStop = true
          if (child.attrs.type === 'stop' && child.attrs.number) tieNumbered = true
          if (child.attrs.type === 'let-ring') marks.laissezVibrer = true
          if (child.attrs.type === 'start' && child.attrs.orientation === 'over')
            marks.tieSide = 'above'
          if (child.attrs.type === 'start' && child.attrs.orientation === 'under')
            marks.tieSide = 'below'
          break
        case 'glissando':
        case 'slide':
          if (child.attrs.type === 'start' && !noteLineFlagOf(child.attrs))
            marks.glissando =
              (child.attrs['line-type'] ?? (child.name === 'slide' ? 'solid' : 'wavy')) === 'wavy'
                ? 'wavy'
                : 'straight'
          break
        case 'tuplet': {
          const ratio = child.attrs.type === 'start' ? ratioOf(note, meter) : undefined
          if (ratio) marks.ratio = ratio
          if (child.attrs.type !== 'start') break
          if (child.attrs['show-number'] === 'none') marks.tupletNoNumber = true
          if (child.attrs.bracket === 'no') marks.tupletNoBracket = true
          if (child.attrs.placement === 'above' || child.attrs.placement === 'below')
            marks.tupletSide = child.attrs.placement
          break
        }
        case 'articulations':
          for (const each of child.children) {
            if (typeof each === 'string') continue
            const articulation =
              each.name === 'caesura'
                ? (CAESURA_OF.get(textOf(each)) ?? 'caesura')
                : each.name === 'breath-mark'
                  ? (BREATH_OF.get(textOf(each)) ?? 'breath')
                  : (ARTICULATION_OF.get(each.name) ?? readJazz(each))
            if (articulation)
              marks.articulations = [...new Set([...(marks.articulations ?? []), articulation])]
            else leftOut += 1
            if (
              articulation &&
              (each.attrs.placement === 'above' || each.attrs.placement === 'below')
            )
              marks.articSide = each.attrs.placement
          }
          break
        case 'fermata':
          marks.articulations = [
            ...new Set([
              ...(marks.articulations ?? []),
              FERMATA_OF.get(textOf(child)) ?? 'fermata',
            ]),
          ]
          break
        case 'ornaments':
          for (const each of child.children) {
            if (typeof each === 'string') continue
            if (each.name === 'accidental-mark') {
              const accidental = TRILL_ACCIDENTALS.find((one) => one === textOf(each).trim())
              if (accidental) marks.trillAccidental = accidental
              continue
            }
            if (each.name === 'trill-mark' && each.attrs['start-note'] === 'upper')
              marks.trillUpper = true
            if (each.name === 'tremolo' && each.attrs.type === 'stop') continue
            if (each.name === 'tremolo' && each.attrs.type === 'start') {
              const strokes = Math.min(5, Math.max(1, Number(textOf(each) || 3)))
              marks.twoNoteTremolo = TREMOLO_STROKES.find((count) => count === strokes) ?? 3
              continue
            }
            const ornament =
              each.name === 'tremolo' && each.attrs.type === 'unmeasured'
                ? 'buzz-roll'
                : each.name === 'tremolo' &&
                    each.attrs.type !== 'start' &&
                    each.attrs.type !== 'stop'
                  ? tremoloOf(Number(textOf(each) || 3))
                  : each.name === 'inverted-mordent' && each.attrs.long === 'yes'
                    ? 'long-mordent'
                    : each.name === 'turn' && each.attrs.slash === 'yes'
                      ? 'slashed-turn'
                      : each.name === 'other-ornament'
                        ? BAROQUE_OF.get(each.attrs.smufl ?? '')
                        : ORNAMENT_OF.get(each.name)
            if (ornament && !marks.ornament) marks.ornament = ornament
            else if (each.name === 'wavy-line') {
              if (each.attrs.type === 'start') wavy.starts = true
              if (each.attrs.type === 'stop') wavy.stops = true
            } else leftOut += 1
          }
          break
        case 'technical':
          for (const each of child.children) {
            if (typeof each === 'string') continue
            const technical = TECHNICAL_OF.get(each.name)
            if (each.name === 'fingering') fingerings.push(each)
            else if (technical)
              marks.articulations = [...new Set([...(marks.articulations ?? []), technical])]
            else leftOut += 1
          }
          break
        case 'non-arpeggiate':
          marks.arpeggio = 'nonarp'
          break
        case 'arpeggiate': {
          const direction = child.attrs.direction
          if (marks.arpeggio === 'curved') break
          marks.arpeggio = direction === 'up' || direction === 'down' ? direction : true
          break
        }
        case 'other-notation':
          if (textOf(child) === CURVED_ARPEGGIO) marks.arpeggio = 'curved'
          marks.upright = UPRIGHT_LINES.find((line) => line === textOf(child)) ?? marks.upright
          break
        default:
          break
      }
    }
  }
  const lyrics = childrenOf(note, 'lyric').flatMap((lyric) => {
    const number = lyric.attrs.number ?? '1'
    const words = lyricText(lyric)
    const extendElement = childOf(lyric, 'extend')
    const extend: Lyric['extend'] =
      extendElement === undefined
        ? undefined
        : extendElement.attrs.type === 'stop'
          ? 'stop'
          : extendElement.attrs.type === 'continue'
            ? 'continue'
            : 'start'
    if (words === '' && extend === undefined) return []
    return [
      {
        number,
        ...(words === ''
          ? {}
          : {
              syllable: {
                text: words,
                hyphen: lyricJoins(lyric).hyphen,
                held: 0,
                ...(isItalicLyric(lyric) ? { chorus: true as const } : {}),
              },
            }),
        ...(extend ? { extend: words === '' ? extend : ('start' as const) } : {}),
      },
    ]
  })
  const courtesy = bracketsWritten(childOf(note, 'accidental'))?.courtesy
  const fingered = readFingeringXml(fingerings)
  if (fingered) Object.assign(marks, fingered.marks)
  else leftOut += fingerings.length
  return {
    kind: 'note',
    ticks,
    staff,
    voice,
    chord,
    grace,
    appoggiatura: grace && graceElement.attrs.slash !== 'yes',
    midi,
    spelled: { letter, accidental },
    ...(fingered ? { finger: fingered.finger } : {}),
    ...(courtesy ? { courtesy } : {}),
    marks,
    lyrics,
    tieStart,
    tieStop,
    tieNumbered,
    leftOut,
    wavy,
    flagged,
    ...(beam ? { beam } : {}),
    ...(stem === 'up' || stem === 'down' ? { stem } : {}),
    slurs,
  }
}

function keyboardsJoined(
  parts: readonly ReadPart[],
  ids: readonly string[],
  braced: ReadonlySet<string>,
): ReadPart[] {
  const oneStaff = (part: ReadPart | undefined): part is ReadPart =>
    part?.staves.length === 1 && !part.instruments
  const joined: ReadPart[] = []
  for (let at = 0; at < parts.length; at += 1) {
    const part = parts[at]
    if (!part) continue
    const lower = parts[at + 1]
    if (braced.has(ids[at] ?? '') && oneStaff(part) && oneStaff(lower)) {
      joined.push({ ...part, staves: [...part.staves, ...lower.staves] })
      at += 1
    } else joined.push(part)
  }
  return joined
}

function keepWritten(
  notes: readonly Building[],
  starts: readonly Tick[],
  bars: readonly WrittenBar[],
): void {
  const barOf = (tick: Tick) => starts.findLastIndex((start) => start <= tick)
  const voices = new Map<string, { readonly bar: number; readonly notes: Building[] }>()
  for (const n of notes) {
    const bar = barOf(n.startTick)
    const id = `${n.staff} ${n.voice} ${bar}`
    const voice = voices.get(id)
    if (voice) voice.notes.push(n)
    else voices.set(id, { bar, notes: [n] })
  }
  for (const { bar, notes: own } of voices.values()) {
    const written = bars[bar]
    if (!written) continue
    const from = (starts[bar] ?? 0) - written.from
    const spans = new Map(
      own.map((n) => {
        const start = n.startTick - from
        return [`${start} ${n.durationTicks}`, { start, end: start + n.durationTicks }] as const
      }),
    )
    const split = new Set(
      splitAtBeats([...spans.values()], written.meter, written.beats).map(({ start }) => start),
    )
    for (const n of own)
      if (split.has(n.startTick - from) && !n.tieStart && !n.tieStop) n.marks.forced = true
  }
}

interface OpenTie {
  readonly note: Building
  readonly last: Building
}

function crossingTie({ note, last }: OpenTie, n: Building): ReadSpan {
  const { tieSide, tieDashed } = last.marks
  if (note === last) {
    delete last.marks.tieSide
    delete last.marks.tieDashed
  }
  return {
    staff: note.staff,
    voice: note.voice,
    end: { staff: n.staff, voice: n.voice },
    span: {
      kind: 'tie',
      from: note.startTick,
      to: n.startTick,
      ...(tieSide ? { side: tieSide } : {}),
      ...(tieDashed ? { dashed: true } : {}),
    },
  }
}

const graceTie = ({ staff, voice, tick, grace }: PlacedTie, n: Building): ReadSpan => ({
  staff,
  voice,
  end: { staff: n.staff, voice: n.voice },
  span: { kind: 'tie', from: tick, to: n.startTick, grace },
})

const sameEnds = (a: ReadSpan) => (b: ReadSpan) =>
  a.staff === b.staff &&
  a.voice === b.voice &&
  a.end?.staff === b.end?.staff &&
  a.end?.voice === b.end?.voice &&
  a.span.from === b.span.from &&
  a.span.to === b.span.to &&
  a.span.kind === 'tie' &&
  b.span.kind === 'tie' &&
  a.span.grace === b.span.grace

function partArticulations(notes: readonly Building[], ours: boolean): void {
  const events = new Map<string, Building[]>()
  for (const n of notes) {
    const event = `${n.staff} ${n.voice} ${n.startTick}`
    events.set(event, [...(events.get(event) ?? []), n])
  }
  for (const event of events.values()) {
    const held = event.filter((n) => n.tieStop)
    const struck = event.filter((n) => !n.tieStop)
    if (held.length === 0 || struck.length === 0) continue
    const marking = (ours ? struck : event).filter((n) => n.articulated)
    const shared = [...new Set(marking.flatMap((n) => n.marks.articulations ?? []))]
    for (const n of held) if (!ours || !n.articulated) delete n.marks.articulations
    for (const n of struck) {
      if (shared.length > 0) n.marks.articulations = shared
      else delete n.marks.articulations
    }
  }
}

function joinTies(
  notes: readonly Building[],
  graces: readonly PlacedTie[],
  staves: readonly { readonly part: number }[],
): { readonly notes: Building[]; readonly spans: ReadSpan[] } {
  const open = new Map<string, OpenTie>()
  const opened = new Set(graces)
  const kept: Building[] = []
  const spans: ReadSpan[] = []
  const partOf = (staff: number) => staves[staff]?.part ?? 0
  const meets = (from: Building | undefined, n: Building) =>
    from !== undefined && from.startTick + from.durationTicks === n.startTick
  for (const n of [...notes].sort((a, b) => a.startTick - b.startTick)) {
    const id = `${n.staff} ${n.voice} ${n.midi}`
    const fromId = n.tieAsLine
      ? undefined
      : meets(open.get(id)?.note, n)
        ? id
        : [...open].find(
            ([, { note }]) => note.staff === n.staff && note.midi === n.midi && meets(note, n),
          )?.[0]
    const from = fromId === undefined ? undefined : open.get(fromId)?.note
    if (n.tieStop && fromId !== undefined && from) {
      from.durationTicks += n.durationTicks
      const { articulations, articSide } = n.marks
      if (articulations) {
        from.marks.articulations = [
          ...new Set([...(from.marks.articulations ?? []), ...articulations]),
        ]
        if (articSide) from.marks.articSide ??= articSide
      }
      const doubles = (one: SlurFlag, other: SlurFlag) =>
        one.type === 'start' && other.type === 'stop' && one.number === other.number
      const begun = from.slurs
      from.slurs = [
        ...begun.filter((slur) => !n.slurs.some((each) => doubles(slur, each))),
        ...n.slurs.filter((slur) => !begun.some((each) => doubles(each, slur))),
      ]
      open.delete(fromId)
      if (n.tieStart) open.set(id, { note: from, last: n })
      continue
    }
    if (n.tieStop) {
      const graced = [...opened].find(
        (tie) =>
          tie.midi === n.midi && tie.tick === n.startTick && partOf(tie.staff) === partOf(n.staff),
      )
      const crossing = [...open]
        .filter(
          ([, { note }]) =>
            note.midi === n.midi &&
            note.startTick < n.startTick &&
            partOf(note.staff) === partOf(n.staff),
        )
        .toSorted(([, a], [, b]) => a.note.startTick - b.note.startTick)
        .at(-1)
      if (graced) {
        opened.delete(graced)
        spans.push(graceTie(graced, n))
      } else if (crossing) {
        open.delete(crossing[0])
        spans.push(crossingTie(crossing[1], n))
      } else n.marks.tieIn = true
    }
    kept.push(n)
    if (n.tieStart) open.set(id, { note: n, last: n })
    else open.delete(id)
  }
  return {
    notes: kept,
    spans: spans.filter((span, index) => spans.findIndex(sameEnds(span)) === index),
  }
}

function slursOf(
  notes: readonly Building[],
  placed: readonly PlacedSlurs[],
  staves: readonly { readonly part: number }[],
): { readonly spans: ReadSpan[]; readonly ends: Set<Building> } {
  const events = [
    ...placed.map((each) => ({ ...each, note: undefined })),
    ...notes.map((n) => ({
      staff: n.staff,
      voice: n.voice,
      tick: n.startTick,
      slurs: n.slurs,
      grace: undefined,
      note: n,
    })),
  ]
    .filter((event) => event.slurs.length > 0)
    .sort((a, b) => a.tick - b.tick)
  const open = new Map<
    string,
    { readonly event: (typeof events)[number]; readonly flag: SlurFlag }
  >()
  const spans: ReadSpan[] = []
  const ends = new Set<Building>()
  for (const event of events) {
    const part = staves[event.staff]?.part ?? 0
    for (const flag of event.slurs.filter((each) => each.type === 'stop')) {
      const kind = `${part} ${flag.number} `
      const own = [`${kind}${event.staff} ${event.voice} `, `${kind}${event.staff} `, kind]
      const begun = [...open].flatMap(([each, { event: from }]) =>
        from.tick < event.tick || from.grace !== undefined ? [each] : [],
      )
      const id = own
        .map((start) => begun.findLast((each) => each.startsWith(start)))
        .find((each) => each !== undefined)
      const from = id === undefined ? undefined : open.get(id)
      if (id === undefined || !from) continue
      open.delete(id)
      if (event.note && !from.flag.noteLine) ends.add(event.note)
      spans.push({
        staff: from.event.staff,
        voice: from.event.voice,
        end: { staff: event.staff, voice: event.voice },
        span: from.flag.noteLine
          ? {
              kind: 'noteLine',
              look: from.flag.noteLine,
              from: from.event.tick,
              to: event.tick,
              ...(from.flag.hidden ? { hidden: true } : {}),
            }
          : {
              kind: 'slur',
              from: from.event.tick,
              to: event.tick,
              ...(from.flag.side ? { side: from.flag.side } : {}),
              ...(from.flag.dashed ? { dashed: true } : {}),
              ...(from.flag.hidden ? { hidden: true } : {}),
              ...(from.event.grace === undefined ? {} : { grace: from.event.grace }),
              ...slurPlace(from.flag, flag),
            },
      })
    }
    for (const flag of event.slurs.filter((each) => each.type === 'start'))
      open.set(`${part} ${flag.number} ${event.staff} ${event.voice} `, { event, flag })
  }
  return { spans, ends }
}

function voicedSpan(read: ReadSpan, notes: readonly Building[]): ReadSpan {
  if (read.voice !== undefined) return read
  const next = notes
    .filter((n) => n.staff === read.staff && n.startTick >= read.span.from)
    .reduce<Building | undefined>(
      (best, n) => (best === undefined || n.startTick < best.startTick ? n : best),
      undefined,
    )
  return next ? { ...read, voice: next.voice } : read
}

function applyLines(notes: readonly Building[], lines: readonly LineSpan[]) {
  for (const span of lines)
    for (const n of notes) {
      if (n.staff !== span.staff || n.startTick < span.from || n.startTick >= span.to) continue
      if (span.voice !== undefined && n.voice !== span.voice) continue
      if (span.octave) n.marks.octave = span.octave
      if (span.bracket) n.marks.bracket = bracketOf(span.bracket)
      if (span.trill) n.marks.bracket = 'trill-line'
    }
}

const isOnGrid = (tick: Tick): boolean =>
  tick % (TICKS_PER_BEAT / 4) === 0 || tick % (TICKS_PER_BEAT / 3) === 0

function applyDirections(
  notes: readonly Building[],
  pending: readonly Pending[],
  rests: ReadRest[],
  barEnd: (tick: Tick) => Tick,
): number {
  let homeless = 0
  const byStaff = new Map<number, Building[]>()
  for (const n of notes) byStaff.set(n.staff, [...(byStaff.get(n.staff) ?? []), n])
  for (const { staff, tick, marks, voice, resolvesAfter } of pending) {
    const { figures } = marks
    const marksOver = (lasts: Tick): NoteMarks =>
      figures === undefined || resolvesAfter === undefined
        ? marks
        : { ...marks, figures: figuresResolving(figures, resolvesAfter, lasts) }
    const onStaff = byStaff.get(staff) ?? []
    const struck = onStaff.some(
      (n) => n.startTick === tick && (voice === undefined || n.voice === voice),
    )
    const resting = struck
      ? undefined
      : rests.find(
          (rest) =>
            rest.staff === staff &&
            rest.startTick === tick &&
            (voice === undefined || rest.voice === ANY_VOICE || rest.voice === voice),
        )
    if (resting) {
      const hidden = [...new Set([...(resting.marks.hidden ?? []), ...(marks.hidden ?? [])])]
      Object.assign(
        resting.marks,
        marksOver(resting.durationTicks),
        hidden.length > 0 ? { hidden } : {},
      )
      continue
    }
    const sounding =
      struck || !isOnGrid(tick) || !beatMarks([marks])
        ? []
        : onStaff.filter((n) => n.startTick < tick && tick < n.startTick + n.durationTicks)
    const holding =
      sounding.find((n) => n.voice === voice) ??
      (onStaff.some((n) => n.startTick === tick) ? undefined : sounding[0])
    if (holding) {
      const until = Math.min(holding.startTick + holding.durationTicks, barEnd(tick))
      rests.push({
        staff,
        voice: holding.voice,
        startTick: tick,
        durationTicks: until - tick,
        marks: { ...marksOver(until - tick) },
      })
      continue
    }
    const first =
      onStaff.find((n) => n.startTick >= tick && n.voice === voice) ??
      onStaff.find((n) => n.startTick >= tick)
    if (!first) {
      homeless += 1
      continue
    }
    for (const n of onStaff)
      if (n.startTick === first.startTick && n.voice === first.voice) {
        const hidden = [...new Set([...(n.marks.hidden ?? []), ...(marks.hidden ?? [])])]
        const offset = { ...n.marks.offset, ...marks.offset }
        Object.assign(
          n.marks,
          marksOver(n.durationTicks),
          hidden.length > 0 ? { hidden } : {},
          Object.keys(offset).length > 0 ? { offset } : {},
        )
      }
  }
  return homeless
}

function closeUpVerses(notes: readonly Building[]) {
  const sung = [
    ...new Set(
      notes.flatMap((n) => n.lyrics.flatMap((lyric) => (lyric.syllable ? [lyric.verse] : []))),
    ),
  ].sort((a, b) => a - b)
  for (const n of notes)
    n.lyrics = n.lyrics.flatMap((lyric) => {
      const verse = sung.indexOf(lyric.verse)
      return verse < 0 ? [] : [{ ...lyric, verse }]
    })
}

function withLyrics(notes: readonly Building[], read: ReadNote[], slurEnds: ReadonlySet<Building>) {
  const sings = notes.map((n, i) => ({ n, i })).filter(({ n }) => n.lyrics.length > 0)
  if (sings.length === 0) return
  const explicit = notes.some((n) =>
    n.lyrics.some((lyric) => lyric.extend === 'continue' || lyric.extend === 'stop'),
  )
  const byVoice = new Map<string, number[]>()
  notes.forEach((n, i) => {
    const onsets = byVoice.get(n.voice) ?? []
    const lastAt = onsets.at(-1)
    if (lastAt === undefined || notes[lastAt]?.startTick !== n.startTick) onsets.push(i)
    else if (n.lyrics.length > 0) onsets[onsets.length - 1] = i
    byVoice.set(n.voice, onsets)
  })
  for (const onsets of byVoice.values()) {
    if (!onsets.some((i) => (notes[i]?.lyrics.length ?? 0) > 0)) continue
    const verses = Math.max(
      ...onsets.flatMap((i) => notes[i]?.lyrics.map((lyric) => lyric.verse + 1) ?? []),
    )
    onsets.forEach((i, place) => {
      const n = notes[i]
      if (!n || !n.lyrics.some((lyric) => lyric.syllable)) return
      const lyrics: (Syllable | null)[] = Array.from({ length: verses }, () => null)
      for (const lyric of n.lyrics) {
        if (!lyric.syllable) continue
        let held = 0
        if (lyric.extend === 'start') {
          let end = n.startTick + n.durationTicks
          for (const next of onsets.slice(place + 1)) {
            const on = notes[next]
            const at = on?.lyrics.find((each) => each.verse === lyric.verse)
            if (!on || at?.syllable) break
            if (at?.extend === 'continue') held += 1
            else if (at?.extend === 'stop') {
              held += 1
              break
            } else if (explicit || on.startTick > end) break
            else {
              held += 1
              if (slurEnds.has(on)) break
            }
            end = on.startTick + on.durationTicks
          }
        }
        lyrics[lyric.verse] = { ...lyric.syllable, held }
      }
      while (lyrics.length > 0 && lyrics.at(-1) === null) lyrics.pop()
      const target = read[i]
      if (target && lyrics.length > 0) read[i] = { ...target, lyrics }
    })
  }
}

const ALIGNS: Readonly<Record<string, TextAlign>> = {
  left: 'left',
  center: 'centre',
  right: 'right',
}

function paragraphOfWords(attrs: Readonly<Record<string, string>>): string | undefined {
  const size = Number(attrs['font-size'])
  const align = attrs.justify === undefined ? undefined : ALIGNS[attrs.justify]
  if (!(size > 0) && align === undefined) return undefined
  const wanted = { size: size > 0 ? size : STAFF_TEXT_POINTS, align: align ?? 'left' }
  return PARAGRAPH_STYLE_IDS.find((id) => {
    const look = paragraphLook(id, [])
    return look.size === wanted.size && look.align === wanted.align
  })
}

function flagsOfWords(attrs: Readonly<Record<string, string>>): ReadonlySet<CharacterFlag> {
  const on: Readonly<Record<CharacterFlag, boolean>> = {
    bold: attrs['font-weight'] === 'bold',
    italic: attrs['font-style'] === 'italic',
    underline: Number(attrs.underline) > 0,
    strikethrough: Number(attrs['line-through']) > 0,
  }
  return new Set(CHARACTER_FLAGS.filter((flag) => on[flag]))
}

function wordsStyle(attrs: Readonly<Record<string, string>>) {
  const style = characterStyleWith(flagsOfWords(attrs))
  const paragraph = paragraphOfWords(attrs)
  return {
    ...(paragraph === undefined || paragraph === 'paragraph.defaulttext'
      ? {}
      : { textStyle: paragraph }),
    ...(style === undefined ? {} : { textRuns: [{ style }] }),
  }
}
