import {
  isMeter,
  isTempoUnit,
  TEMPO_WORDS,
  meterParts,
  meterSymbol,
  parseKey,
  type BarMarks,
  type Meter,
  type MeterChange,
  type TempoChange,
  type TempoWord,
} from '@piano/music'
import { isKeyText, keyText } from './key-text'
import { barMarkOfToken } from './bar-tokens'
import { beatsText, readBeats, ticksIn } from './beats'
import { fieldsOf, isSectionToken, isWordsToken, lineTokens, valueText } from './section-mark'

const isTempoWord = (value: unknown): value is TempoWord =>
  TEMPO_WORDS.some((word) => word === value)

export type ChangeMarks = Pick<BarMarks, 'meterChange' | 'keyChange' | 'tempoChanges'>

export const TEMPO_MARK = { from: 5, to: 999 } as const

const COUNT = /^[1-9]\d*$/

function groupingOf(text: string, meter: Meter): readonly number[] | null {
  const parts = text.split('+')
  if (parts.length < 2 || !parts.every((part) => COUNT.test(part))) return null
  const grouping = parts.map(Number)
  return isGrouping(grouping, meter) ? grouping : null
}

export function isGrouping(grouping: readonly number[], meter: Meter): boolean {
  const { count, parts } = meterParts(meter)
  return (
    parts === undefined &&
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
    else if (name === 'hidden' && value === null) change.hidden = true
    else return null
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
  return null
}

const meterChangeToken = ({ meter, grouping, symbol, hidden }: MeterChange): string =>
  `{${[
    `meter=${meter}`,
    ...(grouping ? [`group=${grouping.join('+')}`] : []),
    ...(symbol ? [`symbol=${symbol}`] : []),
    ...(hidden ? ['hidden'] : []),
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
]

export function withChangeMark(before: ChangeMarks, change: ChangeMarks): ChangeMarks | null {
  if ((change.meterChange && before.meterChange) || (change.keyChange && before.keyChange))
    return null
  const last = before.tempoChanges?.at(-1)
  const next = change.tempoChanges?.[0]
  if (last && next && (next.at ?? 0) <= (last.at ?? 0)) return null
  const tempoChanges = [...(before.tempoChanges ?? []), ...(change.tempoChanges ?? [])]
  return { ...before, ...change, ...(tempoChanges.length > 0 ? { tempoChanges } : {}) }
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
