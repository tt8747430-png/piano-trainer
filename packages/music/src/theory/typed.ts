import type { OpenTime } from './bar-marks'
import {
  CHURCH_MODES,
  isChurchMode,
  isWrittenKey,
  modeKey,
  OPEN_KEY,
  signatureKey,
  type Key,
} from './key'
import {
  DYNAMICS,
  expressionsIn,
  expressionWords,
  isRelativeTempo,
  TEMPO_QUALIFIER_TEXT,
  TEMPO_QUALIFIERS,
  tempoQualifiesAfter,
  type Dynamic,
  type Expression,
  type TempoQualifier,
} from './marks'
import { parseNoteName, type SpelledNote } from './note'
import {
  additiveMeter,
  meterOf,
  isTempoUnit,
  meterParts,
  plainMeter,
  METERS,
  TEMPO_UNITS,
  unitNote,
  type Meter,
  type TempoEquation,
  type TempoUnit,
} from './time'
import { aroundTempo, marksRange, type TempoFlags } from './tempo-look'
import { tempoTermWritten } from './tempo-words'

const TYPED_UNITS: ReadonlyMap<string, TempoUnit> = new Map<string, TempoUnit>([
  ['b', 'breve'],
  ['2w', 'breve'],
  ['w', '1'],
  ['h', '2'],
  ['q', '4'],
  ['e', '8'],
  ['s', '16'],
  ['x', '16'],
  ['♩', '4'],
  ['♪', '8'],
  ...TEMPO_UNITS.filter((unit) => !unit.endsWith('.')).map(
    (unit) => [unitNote(unit).normalize('NFD'), unit] as const,
  ),
])
const UNIT =
  '\\u{1D15C}|\\u{1D15D}|\\u{1D157}\\u{1D165}|\\u{1D158}\\u{1D165}[\\u{1D16E}\\u{1D16F}]?|2w|[bwhqesx♩♪]'
const DOT = '\\.|\\u{1D16D}'

function typedUnit(unit: string, dot: string | undefined): TempoUnit | null {
  const plain = TYPED_UNITS.get(unit.toLowerCase())
  const code = plain === undefined ? '' : `${plain}${dot ? '.' : ''}`
  return isTempoUnit(code) ? code : null
}

interface TypedTempo {
  readonly mark: number | null
  readonly to: number | null
  readonly unit: TempoUnit | null
  readonly text: string | null
  readonly flags: TempoFlags
}

const TEMPO = new RegExp(
  `^(?<words>[^\\d=]*?)\\s*(?:(?<unit>${UNIT})(?<dot>${DOT})?\\s*=\\s*(?<about>c\\.?\\s*)?)?(?:(?<mark>\\d{1,3})(?:\\s*[-–]\\s*(?<to>\\d{1,3}))?)?$`,
  'iu',
)
const HIDDEN = /^\[([^[\]]*)\]$/
const BRACKETED_MARK = /\(([^()]*=[^()]*)\)$/
const HIDDEN_MARK = /\[([^[\]]*=[^[\]]*)\]$/
const ABOUT = /\bc\.\s*(?=\S+\s*=)/iu

export function parseTypedTempo(typed: string): TypedTempo | null {
  const whole = HIDDEN.exec(typed.trim())
  const shown = (whole?.[1] ?? typed).trim()
  const bracketed = BRACKETED_MARK.test(shown)
  const wordOnly = !bracketed && HIDDEN_MARK.test(shown)
  const plain = shown.replace(bracketed ? BRACKETED_MARK : HIDDEN_MARK, '$1')
  const found = TEMPO.exec(plain.replace(ABOUT, '').normalize('NFD'))
  if (!found?.groups) return null
  const { words = '', unit, dot, about, mark, to } = found.groups
  const text = words.trim().normalize('NFC')
  const term = tempoTermWritten(text)
  const parsedUnit = unit === undefined ? null : typedUnit(unit, dot)
  if (unit && parsedUnit === null) return null
  const ends = [mark, to].flatMap((each) => (each ? [Number(each)] : [])).toSorted((a, b) => a - b)
  const bpm = ends[0] ?? term?.bpm ?? null
  if (bpm === null && text === '') return null
  const upTo = ends[1]
  return {
    mark: bpm,
    to: upTo === undefined || upTo === bpm ? null : upTo,
    unit: parsedUnit,
    text: text === '' ? null : text.charAt(0).toUpperCase() + text.slice(1),
    flags: {
      ...(about || ABOUT.test(plain) ? { approx: true } : {}),
      ...(bracketed ? { bracketed: true } : {}),
      ...(wordOnly && text ? { wordOnly: true } : {}),
      ...(whole ? { hidden: true } : {}),
    },
  }
}

export function typedTempoSaid({
  mark,
  to,
  unit,
  text,
  flags = {},
}: {
  readonly mark: number
  readonly to?: number | undefined
  readonly unit: TempoUnit
  readonly text?: string | null | undefined
  readonly flags?: TempoFlags
}): string {
  const { before, after } = aroundTempo(flags)
  const words = text?.trim() ? `${text.trim()} ` : ''
  const metronome = `${before}${unitNote(unit)} = ${marksRange(mark, to)}${after}`
  const said = `${words}${words && flags.wordOnly ? `[${metronome}]` : metronome}`
  return flags.hidden ? `[${said}]` : said
}

const EQUATION = new RegExp(
  `^(?<from>${UNIT})(?<fromDot>${DOT})?\\s*=\\s*(?<to>${UNIT})(?<toDot>${DOT})?$`,
  'iu',
)

export function parseTempoEquation(typed: string): TempoEquation | null {
  const found = EQUATION.exec(typed.trim().normalize('NFD'))
  if (!found?.groups) return null
  const { from, fromDot, to, toDot } = found.groups
  if (from === undefined || to === undefined) return null
  const left = typedUnit(from, fromDot)
  const right = typedUnit(to, toDot)
  return left && right && left !== right ? { from: left, to: right } : null
}

export const tempoEquationSaid = (equation: TempoEquation): string =>
  `${unitNote(equation.from)} = ${unitNote(equation.to)}`

const plainWords = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\p{M}\s.'’-]+/gu, '')

const TEMPO_CHANGES: ReadonlyMap<string, Expression> = new Map<string, Expression>([
  ...expressionsIn('tempo').flatMap((expression) => [
    [plainWords(expression), expression] as const,
    [plainWords(expressionWords(expression)), expression] as const,
  ]),
  ['ritardando', 'rit'],
  ['rallentando', 'rall'],
  ['accelerando', 'accel'],
  ['ritenuto', 'riten'],
  ['pocoritardando', 'poco-rit'],
  ['moltoritardando', 'molto-rit'],
  ['pocoaccelerando', 'poco-accel'],
  ['moltoaccelerando', 'molto-accel'],
  ['tempo1', 'tempo-i'],
])

interface TypedTempoChange {
  readonly expression: Expression
  readonly qualifier?: TempoQualifier
}

export function parseTempoChange(typed: string): TypedTempoChange | null {
  if (tempoTermWritten(typed)) return null
  const words = plainWords(typed)
  const expression = TEMPO_CHANGES.get(words)
  if (expression) return { expression }
  for (const qualifier of TEMPO_QUALIFIERS) {
    const said = plainWords(TEMPO_QUALIFIER_TEXT[qualifier])
    const after = tempoQualifiesAfter(qualifier)
    if (!(after ? words.endsWith(said) : words.startsWith(said))) continue
    const qualified = TEMPO_CHANGES.get(
      after ? words.slice(0, -said.length) : words.slice(said.length),
    )
    if (qualified && isRelativeTempo(qualified)) return { expression: qualified, qualifier }
  }
  return null
}

type TypedHairpin = 'cresc' | 'dim' | 'messa' | 'messaDown'

export interface TypedDynamicLine {
  readonly from: Dynamic | null
  readonly hairpin: TypedHairpin
  readonly peak: Dynamic | null
  readonly to: Dynamic | null
  readonly words: boolean
  readonly niente: readonly boolean[]
}

const DYNAMIC_LINE =
  /^(?<from>[a-z]*?)\s*(?<opens><|>|cresc(?:\.|endo)?|dim(?:\.|inuendo)?|decresc(?:\.|endo)?)\s*(?:(?<peak>[a-z]*)\s*(?<turns>[<>])\s*)?(?<to>[a-z]*)$/

const NIENTE: readonly string[] = ['n', 'niente']

export function parseTypedDynamicLine(typed: string): TypedDynamicLine | null {
  const found = DYNAMIC_LINE.exec(typed.trim().toLowerCase())
  if (!found?.groups) return null
  const { from = '', opens = '', peak = '', turns, to = '' } = found.groups
  const words = /^[a-z]/.test(opens)
  const grows = opens === '<' || opens.startsWith('cresc')
  if (turns !== undefined && (words || turns === opens)) return null
  const levels = turns === undefined ? [from, to] : [from, peak, to]
  const tips = levels.slice(1).map((_, at) => ((at === 0) === grows ? at : at + 1))
  const vanishes = (at: number) => NIENTE.includes(levels[at] ?? '')
  const known = levels.every(
    (level, at) =>
      level === '' ||
      DYNAMICS.some((each) => each === level) ||
      (vanishes(at) && tips.includes(at)),
  )
  if (!known) return null
  const dynamic = (text: string) => DYNAMICS.find((each) => each === text) ?? null
  return {
    from: dynamic(from),
    hairpin: turns === undefined ? (grows ? 'cresc' : 'dim') : grows ? 'messa' : 'messaDown',
    peak: dynamic(peak),
    to: dynamic(to),
    words,
    niente: tips.map(vanishes),
  }
}

interface TypedTime {
  readonly meter: Meter
  readonly grouping?: readonly number[]
  readonly symbol: boolean
  readonly pickup: number
  readonly others?: readonly Meter[]
  readonly turns?: boolean
}

const PICKUP = /^(.+),(\d{1,2}(?:\.\d+)?)$/
const ADDITIVE =
  /^(?:\[(?<bracketed>\d{1,2}(?:\+\d{1,2})+)\]|(?<plain>\d{1,2}(?:\+\d{1,2})+))\/(?<unit>\d{1,2})$/

function typedMeter(text: string): Omit<TypedTime, 'pickup'> | null {
  if (/^(c|common|𝄴)$/i.test(text)) return { meter: '4/4', symbol: true }
  if (/^(c\||cut|allabreve|¢|𝄵)$/i.test(text)) return { meter: '2/2', symbol: true }
  const additive = ADDITIVE.exec(text)
  const unit = Number(additive?.groups?.unit)
  const grouped = additive?.groups?.bracketed?.split('+').map(Number)
  if (grouped) {
    const meter = meterOf(
      grouped.reduce((sum, each) => sum + each, 0),
      unit,
    )
    return meter ? { meter, grouping: grouped, symbol: false } : null
  }
  const parts = additive?.groups?.plain
  const meter = parts
    ? additiveMeter(parts.split('+').map(Number), unit)
    : METERS.find((each) => each === text)
  return meter ? { meter, symbol: false } : null
}

const TIME = String.raw`(?:\[[\d+]+\]|\d+(?:\+\d+)*)\/\d+`
const IN_TURN = new RegExp(String.raw`^(${TIME})((?:\s*\+\s*${TIME})+)$`)
const EITHER = new RegExp(
  String.raw`^(${TIME})(?:\s*\(((?:${TIME})(?:\s*,\s*${TIME})*)\)|\s+[/=–-]\s+(${TIME}))$`,
)
const MOST_METERS = 4

function severalTimes(text: string): TypedTime | null {
  const inTurn = IN_TURN.exec(text)
  const either = inTurn ? null : EITHER.exec(text)
  const [, first = ''] = inTurn ?? either ?? []
  const rest = inTurn?.[2] ?? either?.[2] ?? either?.[3] ?? ''
  const time = typedMeter(first.replace(/\s+/g, ''))
  const others = [...rest.matchAll(new RegExp(TIME, 'g'))].flatMap(
    ([each]) => typedMeter(each)?.meter ?? [],
  )
  if (!time || others.length === 0 || others.length >= MOST_METERS) return null
  return { ...time, pickup: 0, others, turns: inTurn !== null }
}

export interface TypedOpenTime {
  readonly open: OpenTime
}

const OPEN_TIME: ReadonlyMap<string, OpenTime> = new Map<string, OpenTime>([
  ['open', true],
  ['x', 'x'],
])

export const openTimeSaid = (open: OpenTime): string => (open === 'x' ? 'X' : 'open')

export function parseTypedTime(typed: string): TypedTime | TypedOpenTime | null {
  const open = OPEN_TIME.get(typed.trim().toLowerCase())
  if (open) return { open }
  const several = severalTimes(typed.trim())
  if (several) return several
  const text = typed.trim().replace(/\s+/g, '')
  const pickedUp = PICKUP.exec(text)
  const typedPickup = pickedUp ? Number(pickedUp[2]) : 0
  const time = typedMeter(pickedUp ? (pickedUp[1] ?? '') : text)
  if (!time) return null
  if (pickedUp && (typedPickup <= 0 || typedPickup >= meterParts(time.meter).count)) return null
  return { ...time, pickup: typedPickup }
}

export function typedTimeSaid(
  meter: Meter,
  pickup: number,
  several?: { readonly meters: readonly Meter[]; readonly turns: boolean } | null,
): string {
  if (several) {
    const [first = '', ...others] = several.meters.map(plainMeter)
    return several.turns ? [first, ...others].join(' + ') : `${first} (${others.join(', ')})`
  }
  return pickup > 0 ? `${meter},${Number(pickup.toFixed(4))}` : meter
}

const COUNTED_KEY = /^([0-7])\s*(#|♯|s|b|♭|f)\s*(m|M|min|minor|maj|major)?$/i

const countedMinor = (mode: string) => mode === 'm' || /^min(or)?$/i.test(mode)

export function parseTypedKey(typed: string): Key | null {
  const text = typed.trim().replace(/\s+/g, ' ')
  if (/^(open|atonal)$/i.test(text)) return OPEN_KEY
  const counted = COUNTED_KEY.exec(text)
  if (counted) {
    const count = Number(counted[1])
    const sharps = /[#♯s]/i.test(counted[2] ?? '')
    return signatureKey(sharps ? count : -count, countedMinor(counted[3] ?? ''))
  }
  const modal = MODAL_KEY.exec(text)
  const mode = modal?.[2]?.toLowerCase()
  const minorWord = /\s*(m|[Mm]in|[Mm]inor)$/.exec(text)
  const majorWord = minorWord ? null : /\s*(M|[Mm]aj|[Mm]ajor)$/.exec(text)
  const modeWord = minorWord ?? majorWord
  const name = modal?.[1] ?? (modeWord ? text.slice(0, modeWord.index) : text)
  const tonic = typedTonic(name)
  if (!tonic) return null
  const minor = minorWord !== null || (majorWord === null && /^[a-g]/.test(name))
  const key = isChurchMode(mode) ? modeKey(tonic, mode) : { tonic, minor }
  return isWrittenKey(key) ? key : null
}

const MODAL_KEY = new RegExp(`^(.+?) (${CHURCH_MODES.join('|')})$`, 'i')

const typedTonic = (name: string): SpelledNote | null =>
  parseNoteName(
    name.charAt(0).toUpperCase() +
      name
        .slice(1)
        .replace(/^ ?(flat|sharp)$/i, (word) => (word.trim().toLowerCase() === 'flat' ? '♭' : '♯')),
  )
