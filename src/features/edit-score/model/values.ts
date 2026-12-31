import type { Meter } from '@piano/music'
import {
  isTupletRatio,
  NOTE_VALUES,
  ticksOf,
  TUPLET_COUNTS,
  tupletOf,
  type Duration,
  type NoteValue,
  type Tuplet,
  type TupletCount,
} from '@piano/music/notation'

export type Dots = 1 | 2 | 3 | 4

export interface ChosenValue extends Duration {
  readonly value: NoteValue
}

export const takesDot = (value: ChosenValue['value'], meter: Meter, dots: Dots = 1): boolean =>
  Number.isInteger(ticksOf({ value, dots }, meter))

export const tupletChosen = (num: number, meter: Meter, numbase?: number): Tuplet | null =>
  numbase === undefined
    ? tupletOf(num, meter)
    : isTupletRatio(num, numbase)
      ? { num, numbase }
      : null

export const takesTuplet = (
  value: ChosenValue['value'],
  num: number,
  meter: Meter,
  numbase?: number,
): boolean => {
  const tuplet = tupletChosen(num, meter, numbase)
  return tuplet !== null && Number.isInteger(ticksOf({ value, dots: 0, tuplet }, meter))
}

const plain = ({ value, dots }: ChosenValue): ChosenValue => ({ value, dots })

export function withValue(
  chosen: ChosenValue,
  value: ChosenValue['value'],
  meter: Meter,
): ChosenValue {
  const { tuplet } = chosen
  if (tuplet) {
    return takesTuplet(value, tuplet.num, meter, tuplet.numbase)
      ? { value, dots: 0, tuplet }
      : { value, dots: 0 }
  }
  return {
    value,
    dots: chosen.dots !== 0 && takesDot(value, meter, chosen.dots) ? chosen.dots : 0,
  }
}

export function toggledDot(chosen: ChosenValue, meter: Meter, dots: Dots = 1): ChosenValue {
  if (chosen.dots === dots) return { ...plain(chosen), dots: 0 }
  return takesDot(chosen.value, meter, dots) ? { value: chosen.value, dots } : chosen
}

export const DOT_COUNTS = [1, 2, 3, 4] as const satisfies readonly Dots[]

export function cycledDots(chosen: ChosenValue, meter: Meter): ChosenValue {
  const next = DOT_COUNTS.find((dots) => dots > chosen.dots && takesDot(chosen.value, meter, dots))
  if (next !== undefined) return toggledDot(chosen, meter, next)
  const now = DOT_COUNTS.find((dots) => dots === chosen.dots)
  return now === undefined ? chosen : toggledDot(chosen, meter, now)
}

interface AskedTuplet {
  readonly num: number
  readonly numbase?: number
  readonly value?: NoteValue
}

export function toggledTuplet(
  chosen: ChosenValue,
  { num, numbase, value = chosen.value }: AskedTuplet,
  meter: Meter,
): ChosenValue {
  const tuplet = tupletChosen(num, meter, numbase)
  if (
    value === chosen.value &&
    chosen.tuplet?.num === num &&
    (numbase === undefined || tuplet?.numbase === chosen.tuplet.numbase)
  )
    return { value, dots: 0 }
  return tuplet && takesTuplet(value, num, meter, numbase) ? { value, dots: 0, tuplet } : chosen
}

const USUAL_FIRST = [3, 5, 6, 7, 9, 2, 4, 8] as const

const usualTuplets = (meter: Meter): Tuplet[] =>
  USUAL_FIRST.flatMap((num) => {
    const tuplet = tupletOf(num, meter)
    return tuplet ? [tuplet] : []
  })

export function valueOf(
  ticks: number,
  meter: Meter,
  ratio: Tuplet | null = null,
): ChosenValue | null {
  if (ratio) {
    const inside = NOTE_VALUES.find(
      (value) => ticksOf({ value, dots: 0, tuplet: ratio }, meter) === ticks,
    )
    if (inside !== undefined) return { value: inside, dots: 0, tuplet: ratio }
  }
  for (const value of NOTE_VALUES) {
    for (const dots of [0, 1, 2, 3, 4] as const) {
      const chosen = { value, dots }
      if (ticksOf(chosen, meter) === ticks) return chosen
    }
  }
  const usual = usualTuplets(meter)
  for (const value of NOTE_VALUES) {
    for (const tuplet of usual) {
      const chosen = { value, dots: 0 as const, tuplet }
      if (ticksOf(chosen, meter) === ticks) return chosen
    }
  }
  return null
}

export const TUPLET_WORDS = {
  2: 'duplet',
  3: 'triplet',
  4: 'quadruplet',
  5: 'quintuplet',
  6: 'sextuplet',
  7: 'septuplet',
  8: 'octuplet',
  9: 'nonuplet',
} as const satisfies Readonly<Record<TupletCount, string>>

export const tupletWord = (num: number) => {
  const named = TUPLET_COUNTS.find((count) => count === num)
  return named === undefined ? 'counted' : TUPLET_WORDS[named]
}
