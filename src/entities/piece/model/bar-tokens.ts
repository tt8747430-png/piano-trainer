import { wordsOfToken, wordsToken } from './section-mark'
import {
  BAR_NUMBERS,
  endingOfNumbers,
  endingToken,
  MULTI_REST,
  type BarMarks,
  type Jump,
} from '@piano/music'

export const NO_CHORD = '_'
export const FRAME_BREAK_TOKEN = '{frame}'
export const HIDDEN_CHORD = '_'
export const ANSWER_CHORD = '?'

export const JUMP_TOKENS: Readonly<Record<Jump, string>> = {
  dc: 'DC',
  'dc-fine': 'DC.Fine',
  'dc-coda': 'DC.Coda',
  ds: 'DS',
  'ds-fine': 'DS.Fine',
  'ds-coda': 'DS.Coda',
}

export const END_TOKENS: Readonly<Record<string, BarMarks>> = {
  ':|': { barline: 'repeat' },
  '||': { barline: 'double' },
  '|.': { barline: 'final' },
  Dashed: { barline: 'dashed' },
  Dotted: { barline: 'dotted' },
  Heavy: { barline: 'heavy' },
  HeavyDouble: { barline: 'heavyDouble' },
  Tick: { barline: 'tick' },
  Short: { barline: 'short' },
  Invisible: { barline: 'invisible' },
  ...Object.fromEntries(Object.entries(JUMP_TOKENS).map(([jump, token]) => [token, { jump }])),
  Fine: { fine: true },
  ToCoda: { toCoda: true },
  Ferm: { barFermata: true },
}
export function repeatTimes(token: string): BarMarks | undefined {
  const times = /^:\|x([3-9])$/.exec(token)?.[1]
  return times ? { barline: 'repeat', times: Number(times) } : undefined
}

export const endingTokenOf = (bar: BarMarks): string =>
  `[${endingToken(bar)}${bar.endingText === undefined ? '' : wordsToken(bar.endingText)}`

export function endingOfToken(token: string): BarMarks | undefined {
  const [, numbers = '', written] = /^\[(\d(?:[-,]\d)*)("(?:[^"\\]|\\.)*")?$/.exec(token) ?? []
  const ending = endingOfNumbers(numbers)
  if (!ending) return undefined
  if (written === undefined) return ending
  const endingText = wordsOfToken(written)
  return endingText === null ? undefined : { ...ending, endingText }
}

export const START_TOKENS: Readonly<Record<string, BarMarks>> = {
  '|:': { repeatStart: true },
  Segno: { segno: true },
  Reh: { rehearsalMark: true },
  Coda: { coda: true },
  [FRAME_BREAK_TOKEN]: { frameBreak: true },
  Uncounted: { uncounted: true },
  Count1: { counted: 'first' },
  Count: { counted: 'next' },
  '%': { barRepeat: 1 },
  '%%': { barRepeat: 2 },
  '%%%%': { barRepeat: 4 },
}

export function numberFrom(token: string): BarMarks | undefined {
  const number = Number(/^No(\d+)$/.exec(token)?.[1])
  return number >= BAR_NUMBERS.from && number <= BAR_NUMBERS.to ? { numberFrom: number } : undefined
}

export function multiRest(token: string): BarMarks | undefined {
  const count = Number(/^Rest(\d+)$/.exec(token)?.[1])
  return count >= MULTI_REST.from && count <= MULTI_REST.to ? { multiRest: count } : undefined
}

export const barMarkOfToken = (token: string): BarMarks | undefined =>
  END_TOKENS[token] ??
  repeatTimes(token) ??
  START_TOKENS[token] ??
  endingOfToken(token) ??
  multiRest(token) ??
  numberFrom(token)
