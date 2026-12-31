import {
  isMeter,
  MID_BARLINES,
  isTempoUnit,
  TEMPO_WORDS,
  meterParts,
  meterSymbol,
  parseKey,
  type BarMarks,
  type Meter,
  type MeterChange,
  type MidBarline,
  type TempoChange,
  type TempoWord,
  type Tick,
} from '@piano/music'
import { isKeyText, keyText } from './key-text'
import { barMarkOfToken } from './bar-tokens'
import { beatsText, readBeats, ticksIn } from './beats'
import { fieldsOf, isSectionToken, isWordsToken, lineTokens, valueText } from './section-mark'

const isTempoWord = (value: unknown): value is TempoWord =>
  TEMPO_WORDS.some((word) => word === value)

export type ChangeMarks = Pick<
  BarMarks,
  'meterChange' | 'keyChange' | 'tempoChanges' | 'midBarlines'
>

export const TEMPO_MARK = { from: 5, to: 999 } as const

const COUNT = /^[1-9]\d*$/

function groupingOf(text: string, meter: Meter): readonly number[] | null {
  const parts = text.split('+')
  if (parts.length < 2 || !parts.every((part) => COUNT.test(part))) return null
  const grouping = parts.map(Number)
  return isGrouping(grouping, meter) ? grouping : null
}

export function isGrouping(grouping: readonly number[], meter: Meter): boolean {
  const { count, parts, printsCount } = meterParts(meter)
  return (
    (parts === undefined || printsCount === true) &&
    grouping.length > 1 &&
    grouping.every((each) => Number.isInteger(each) && each > 0) &&
    grouping.reduce((sum, each) => sum + each, 0) === count
  )
}

function meterChangeOf(fields: ReadonlyMap<string, string | null>): MeterChange | null {
  const meter = fields.get('meter')
  if (!isMeter(meter)) return null
  const change: { -readonly [K in keyof MeterChange]: MeterChange[K] } = { meter }
  for (const [name, value] of fields) {
    if (name === 'meter') continue
    if (name === 'group' && value !== null) {
      const grouping = groupingOf(value, meter)
      if (grouping === null) return null
      change.grouping = grouping
    } else if (name === 'symbol' && value !== null && value === meterSymbol(meter))
      change.symbol = value
    else if (name === 'hidden' && (value === null || value === 'x')) change.hidden = value ?? true
    else if (name === 'alone' && value === null) change.with = []
    else if (name === 'with' && value !== null) {
      const others = value.split(',')
      if (!others.every(isMeter)) return null
      change.with = others
    } else return null
  }
  return change
}

function tempoChangeOf(fields: ReadonlyMap<string, string | null>): TempoChange | null {
  const written = fields.get('tempo')
  if (written === null || written === undefined || !COUNT.test(written)) return null
  const tempo = Number(written)
  if (tempo < TEMPO_MARK.from || tempo > TEMPO_MARK.to) return null
  const change: { -readonly [K in keyof TempoChange]: TempoChange[K] } = { tempo }
  for (const [name, value] of fields) {
    if (name === 'tempo') continue
    const at = name === 'at' && value !== null ? readBeats(value, Infinity) : null
    const ticks = at === null ? null : ticksIn(at)
    if (name === 'unit' && isTempoUnit(value)) change.unit = value
    else if (name === 'text' && value) change.text = value
    else if (ticks !== null && ticks > 0) change.at = ticks
    else if (name === 'word' && isTempoWord(value)) change.word = value
    else if (name === 'to' && value !== null && COUNT.test(value)) change.to = Number(value)
    else if (name === 'approx' && value === null) change.approx = true
    else if (name === 'bracketed' && value === null) change.bracketed = true
    else if (name === 'wordonly' && value === null) change.wordOnly = true
    else if (name === 'hidden' && value === null) change.hidden = true
    else return null
  }
  if (change.to !== undefined && (change.to <= tempo || change.to > TEMPO_MARK.to)) return null
  return change.wordOnly && !change.word && !change.text ? null : change
}

function midBarlineOf(fields: ReadonlyMap<string, string | null>): MidBarline | null {
  const barline = MID_BARLINES.find((each) => each === fields.get('barline'))
  const beats = readBeats(fields.get('at') ?? '', Infinity)
  const at = beats === null ? null : ticksIn(beats)
  return fields.size === 2 && barline && at !== null && at > 0 ? { at, barline } : null
}

export function readChangeMark(token: string): ChangeMarks | null {
  if (!isSectionToken(token)) return null
  const fields = fieldsOf(token.slice(1, -1))
  const [first] = fields?.keys() ?? []
  if (!fields || first === undefined) return null
  if (first === 'meter') {
    const meterChange = meterChangeOf(fields)
    return meterChange && { meterChange }
  }
  if (first === 'key') {
    const written = fields.get('key')
    const keyChange = fields.size === 1 && isKeyText(written) ? parseKey(written) : null
    return keyChange && { keyChange }
  }
  if (first === 'tempo') {
    const tempoChange = tempoChangeOf(fields)
    return tempoChange && { tempoChanges: [tempoChange] }
  }
  if (first === 'barline') {
    const midBarline = midBarlineOf(fields)
    return midBarline && { midBarlines: [midBarline] }
  }
  return null
}

const meterChangeToken = ({ meter, grouping, symbol, hidden, with: others }: MeterChange): string =>
  `{${[
    `meter=${meter}`,
    ...(grouping ? [`group=${grouping.join('+')}`] : []),
    ...(symbol ? [`symbol=${symbol}`] : []),
    ...(hidden ? [hidden === 'x' ? 'hidden=x' : 'hidden'] : []),
    ...(others ? [others.length > 0 ? `with=${others.join(',')}` : 'alone'] : []),
  ].join(' ')}}`

const tempoChangeToken = ({
  tempo,
  to,
  at,
  unit,
  text,
  word,
  approx,
  bracketed,
  wordOnly,
  hidden,
}: TempoChange): string =>
  `{${[
    `tempo=${tempo}`,
    ...(to ? [`to=${to}`] : []),
    ...(at ? [`at=${beatsText(at)}`] : []),
    ...(unit ? [`unit=${unit}`] : []),
    ...(text ? [`text=${valueText(text)}`] : []),
    ...(word ? [`word=${word}`] : []),
    ...(approx ? ['approx'] : []),
    ...(bracketed ? ['bracketed'] : []),
    ...(wordOnly ? ['wordonly'] : []),
    ...(hidden ? ['hidden'] : []),
  ].join(' ')}}`

export const changeTokens = (marks: ChangeMarks): string[] => [
  ...(marks.keyChange ? [`{key=${valueText(keyText(marks.keyChange))}}`] : []),
  ...(marks.meterChange ? [meterChangeToken(marks.meterChange)] : []),
  ...(marks.tempoChanges ?? []).map(tempoChangeToken),
  ...(marks.midBarlines ?? []).map(({ at, barline }) => `{barline=${barline} at=${beatsText(at)}}`),
]

const inOrder = (
  before: readonly { readonly at?: Tick }[] | undefined,
  change: readonly { readonly at?: Tick }[] | undefined,
): boolean => {
  const last = before?.at(-1)
  const next = change?.[0]
  return !last || !next || (next.at ?? 0) > (last.at ?? 0)
}

export function withChangeMark(before: ChangeMarks, change: ChangeMarks): ChangeMarks | null {
  if ((change.meterChange && before.meterChange) || (change.keyChange && before.keyChange))
    return null
  if (
    !inOrder(before.tempoChanges, change.tempoChanges) ||
    !inOrder(before.midBarlines, change.midBarlines)
  )
    return null
  const tempoChanges = [...(before.tempoChanges ?? []), ...(change.tempoChanges ?? [])]
  const midBarlines = [...(before.midBarlines ?? []), ...(change.midBarlines ?? [])]
  return {
    ...before,
    ...change,
    ...(tempoChanges.length > 0 ? { tempoChanges } : {}),
    ...(midBarlines.length > 0 ? { midBarlines } : {}),
  }
}

export const isBarToken = (token: string): boolean =>
  !isSectionToken(token) && !isWordsToken(token) && barMarkOfToken(token) === undefined

export function withChangesOf(line: string, bars: string): string {
  const changes: string[][] = [[]]
  for (const token of lineTokens(line)) {
    if (readChangeMark(token)) changes.at(-1)?.push(token)
    else if (isBarToken(token)) changes.push([])
  }
  let at = 0
  return lineTokens(bars)
    .filter((token) => !readChangeMark(token))
    .flatMap((token) => (isBarToken(token) ? [...(changes[at++] ?? []), token] : [token]))
    .join(' ')
}
