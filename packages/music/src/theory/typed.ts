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
  METERS,
  TEMPO_UNITS,
  unitNote,
  type Meter,
  type TempoEquation,
  type TempoUnit,
} from './time'
import { tempoTermWritten } from './tempo-words'

const TYPED_UNITS: ReadonlyMap<string, TempoUnit> = new Map<string, TempoUnit>([
  ['h', '2'],
  ['q', '4'],
  ['e', '8'],
  ['s', '16'],
  ['♩', '4'],
  ['♪', '8'],
  ...TEMPO_UNITS.filter((unit) => !unit.endsWith('.')).map(
    (unit) => [unitNote(unit).normalize('NFD'), unit] as const,
  ),
])

function typedUnit(unit: string, dot: string | undefined): TempoUnit | null {
  const plain = TYPED_UNITS.get(unit.toLowerCase())
  const code = plain === undefined ? '' : `${plain}${dot ? '.' : ''}`
  return isTempoUnit(code) ? code : null
}

interface TypedTempo {
  readonly mark: number | null
  readonly unit: TempoUnit | null
  readonly text: string | null
}

const TEMPO =
  /^(?<words>[^\d=]*?)\s*(?:(?<unit>\u{1D157}\u{1D165}|\u{1D158}\u{1D165}[\u{1D16E}\u{1D16F}]?|[hqes♩♪])(?<dot>\.|\u{1D16D})?\s*=\s*)?(?<mark>\d{1,3})?$/iu
const BRACKETED_MARK = /\(([^()]*=[^()]*)\)$/

export function parseTypedTempo(typed: string): TypedTempo | null {
  const found = TEMPO.exec(typed.trim().replace(BRACKETED_MARK, '$1').normalize('NFD'))
  if (!found?.groups) return null
  const { words = '', unit, dot, mark } = found.groups
  const text = words.trim().normalize('NFC')
  const term = tempoTermWritten(text)
  const parsedUnit = unit === undefined ? null : typedUnit(unit, dot)
  if (unit && parsedUnit === null) return null
  const bpm = mark ? Number(mark) : (term?.bpm ?? null)
  if (bpm === null && text === '') return null
  return {
    mark: bpm,
    unit: parsedUnit,
    text: text === '' ? null : text.charAt(0).toUpperCase() + text.slice(1),
  }
}

export function typedTempoSaid(mark: number, unit: TempoUnit, text?: string | null): string {
  const words = text?.trim() ? `${text.trim()} ` : ''
  return `${words}${unitNote(unit)} = ${mark}`
}

const EQUATION =
  /^(?<from>\u{1D157}\u{1D165}|\u{1D158}\u{1D165}[\u{1D16E}\u{1D16F}]?|[hqes♩♪])(?<fromDot>\.|\u{1D16D})?\s*=\s*(?<to>\u{1D157}\u{1D165}|\u{1D158}\u{1D165}[\u{1D16E}\u{1D16F}]?|[hqes♩♪])(?<toDot>\.|\u{1D16D})?$/iu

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

export function parseTypedTime(typed: string): TypedTime | null {
  const text = typed.trim().replace(/\s+/g, '')
  const pickedUp = PICKUP.exec(text)
  const typedPickup = pickedUp ? Number(pickedUp[2]) : 0
  const time = typedMeter(pickedUp ? (pickedUp[1] ?? '') : text)
  if (!time) return null
  if (pickedUp && (typedPickup <= 0 || typedPickup >= meterParts(time.meter).count)) return null
  return { ...time, pickup: typedPickup }
}

export const typedTimeSaid = (meter: Meter, pickup: number): string =>
  pickup > 0 ? `${meter},${Number(pickup.toFixed(4))}` : meter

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
