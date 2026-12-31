import { BAR_NUMBERS, endingOfNumbers, MULTI_REST, type BarMarks, type Jump } from '@piano/music'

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

export function endingRun(token: string): BarMarks | undefined {
  const run = /^\[(\d(?:[-,]\d)+)$/.exec(token)
  const read = run?.[1] ? endingOfNumbers(run[1]) : null
  return read?.endingTo === undefined ? undefined : read
}

export const START_TOKENS: Readonly<Record<string, BarMarks>> = {
  '|:': { repeatStart: true },
  '[1': { ending: 1 },
  '[2': { ending: 2 },
  '[3': { ending: 3 },
  '[4': { ending: 4 },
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
  endingRun(token) ??
  multiRest(token) ??
  numberFrom(token)
