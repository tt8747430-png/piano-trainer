import { OPEN_KEY, parseKey, signatureKey, type Key } from './key'
import {
  DYNAMICS,
  EXPRESSION_GROUPS,
  EXPRESSION_TEXT,
  type Dynamic,
  type Expression,
} from './marks'
import { parseNoteName } from './note'
import {
  additiveMeter,
  isTempoUnit,
  meterParts,
  METERS,
  TEMPO_UNITS,
  unitNote,
  type Meter,
  type TempoEquation,
  type TempoUnit,
} from './time'
import { TEMPO_TERMS } from './tempo-words'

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

export interface TypedTempo {
  readonly mark: number | null
  readonly unit: TempoUnit | null
  readonly text: string | null
}

const TEMPO =
  /^(?<words>[^\d=]*?)\s*(?:(?<unit>\u{1D157}\u{1D165}|\u{1D158}\u{1D165}[\u{1D16E}\u{1D16F}]?|[hqes♩♪])(?<dot>\.|\u{1D16D})?\s*=\s*)?(?<mark>\d{1,3})?$/iu

export function parseTypedTempo(typed: string): TypedTempo | null {
  const found = TEMPO.exec(typed.trim().normalize('NFD'))
  if (!found?.groups) return null
  const { words = '', unit, dot, mark } = found.groups
  const text = words.trim().normalize('NFC')
  const term = TEMPO_TERMS.find((each) => each.word === text.toLowerCase())
  const parsedUnit = unit === undefined ? null : typedUnit(unit, dot)
  if (unit && parsedUnit === null) return null
  const bpm = mark
    ? Number(mark)
    : term
      ? Math.round((term.from + (term.to ?? term.from)) / 2)
      : null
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
    .replace(/[\s.'’-]+/g, '')

const TEMPO_CHANGES: ReadonlyMap<string, Expression> = new Map<string, Expression>([
  ...EXPRESSION_GROUPS.tempo.flatMap((expression) => [
    [plainWords(expression), expression] as const,
    [plainWords(EXPRESSION_TEXT[expression]), expression] as const,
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
  ['piùmosso', 'mosso'],
  ['piumosso', 'mosso'],
])

export const parseTempoChange = (typed: string): Expression | null =>
  TEMPO_CHANGES.get(plainWords(typed)) ?? null

export const tempoChangeSaid = (expression: Expression): string => EXPRESSION_TEXT[expression]

export type TypedHairpin = 'cresc' | 'dim' | 'messa' | 'messaDown'

export interface TypedDynamicLine {
  readonly from: Dynamic | null
  readonly hairpin: TypedHairpin
  readonly to: Dynamic | null
}

const HAIRPIN_WORDS: Readonly<Record<string, TypedHairpin>> = {
  '<': 'cresc',
  '>': 'dim',
  '<>': 'messa',
  '><': 'messaDown',
  cresc: 'cresc',
  'cresc.': 'cresc',
  crescendo: 'cresc',
  dim: 'dim',
  'dim.': 'dim',
  diminuendo: 'dim',
  decresc: 'dim',
  'decresc.': 'dim',
  decrescendo: 'dim',
}

const DYNAMIC_LINE =
  /^(?<from>[a-z]*)\s*(?<line><>|><|<|>|cresc(?:\.|endo)?|dim(?:\.|inuendo)?|decresc(?:\.|endo)?)\s*(?<to>[a-z]*)$/

const typedDynamic = (text: string | undefined): Dynamic | null | undefined =>
  text === undefined || text === '' ? null : DYNAMICS.find((each) => each === text)

export function parseTypedDynamicLine(typed: string): TypedDynamicLine | null {
  const found = DYNAMIC_LINE.exec(typed.trim().toLowerCase())
  if (!found?.groups) return null
  const hairpin = HAIRPIN_WORDS[found.groups.line ?? '']
  const from = typedDynamic(found.groups.from)
  const to = typedDynamic(found.groups.to)
  if (!hairpin || from === undefined || to === undefined) return null
  return { from, hairpin, to }
}

const HAIRPIN_SIGNS: Readonly<Record<TypedHairpin, string>> = {
  cresc: '<',
  dim: '>',
  messa: '<>',
  messaDown: '><',
}

export const dynamicLineSaid = (line: TypedDynamicLine): string =>
  `${line.from ?? ''}${HAIRPIN_SIGNS[line.hairpin]}${line.to ?? ''}`

export interface TypedTime {
  readonly meter: Meter
  readonly symbol: boolean
  readonly pickup: number
}

const PICKUP = /^(.+),(\d{1,2})$/
const ADDITIVE =
  /^(?:\[(?<bracketed>\d{1,2}(?:\+\d{1,2})+)\]|(?<plain>\d{1,2}(?:\+\d{1,2})+))\/(?<unit>\d{1,2})$/

function typedMeter(text: string): Omit<TypedTime, 'pickup'> | null {
  if (/^(c|𝄴)$/i.test(text)) return { meter: '4/4', symbol: true }
  if (/^(c\||¢|𝄵)$/i.test(text)) return { meter: '2/2', symbol: true }
  const additive = ADDITIVE.exec(text)
  const parts = additive?.groups?.bracketed ?? additive?.groups?.plain
  const meter = parts
    ? additiveMeter(parts.split('+').map(Number), Number(additive?.groups?.unit))
    : METERS.find((each) => each === text)
  return meter ? { meter, symbol: false } : null
}

export function parseTypedTime(typed: string): TypedTime | null {
  const text = typed.trim().replace(/\s+/g, '')
  const pickedUp = PICKUP.exec(text)
  const typedPickup = pickedUp ? Number(pickedUp[2]) : 0
  const time = typedMeter(pickedUp ? (pickedUp[1] ?? '') : text)
  if (!time) return null
  if (pickedUp && (typedPickup < 1 || typedPickup >= meterParts(time.meter).count)) return null
  return { ...time, pickup: typedPickup }
}

export const typedTimeSaid = (meter: Meter, pickup: number): string =>
  pickup > 0 ? `${meter},${pickup}` : meter

const COUNTED_KEY = /^([0-7])\s*(#|♯|b|♭)\s*(m|M|min|minor|maj|major)?$/i

const countedMinor = (mode: string) => mode === 'm' || /^min(or)?$/i.test(mode)

export function parseTypedKey(typed: string): Key | null {
  const text = typed.trim().replace(/\s+/g, ' ')
  if (/^(open|atonal)$/i.test(text)) return OPEN_KEY
  const counted = COUNTED_KEY.exec(text)
  if (counted) {
    const count = Number(counted[1])
    const sharps = counted[2] === '#' || counted[2] === '♯'
    return signatureKey(sharps ? count : -count, countedMinor(counted[3] ?? ''))
  }
  const minorWord = /\s*(m|[Mm]in|[Mm]inor)$/.exec(text)
  const majorWord = minorWord ? null : /\s*(M|[Mm]aj|[Mm]ajor)$/.exec(text)
  const modeWord = minorWord ?? majorWord
  const name = modeWord ? text.slice(0, modeWord.index) : text
  const spelled =
    name.charAt(0).toUpperCase() +
    name
      .slice(1)
      .replace(/^ ?(flat|sharp)$/i, (word) => (word.trim().toLowerCase() === 'flat' ? '♭' : '♯'))
  const tonic = parseNoteName(spelled)
  if (!tonic) return parseKey(text)
  const minor = minorWord !== null || (majorWord === null && /^[a-g]/.test(name))
  return { tonic, minor }
}
