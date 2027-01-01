import { eighthTicks, TICKS_PER_BEAT, type Meter, type Tick, type TupletRatio } from '@piano/music'
import type { Duration, NoteValue, Tuplet } from './types'

export const NOTE_VALUES: readonly NoteValue[] = [0.5, 1, 2, 4, 8, 16, 32, 64, 128]

export const TUPLET_COUNTS = [2, 3, 4, 5, 6, 7, 8, 9] as const
export type TupletCount = (typeof TUPLET_COUNTS)[number]
const MOST_IN_TUPLET = 128

const DOTTED = [8, 12, 14, 15, 15.5] as const

export const ticksOf = (duration: Duration, meter: Meter): number =>
  (8 * eighthTicks(meter) * DOTTED[duration.dots] * (duration.tuplet?.numbase ?? 1)) /
  (duration.value * 8 * (duration.tuplet?.num ?? 1))

export const isPowerOfTwo = (n: number) => Number.isInteger(Math.log2(n))

export function tupletOf(num: number, meter: Meter): Tuplet | null {
  for (const value of NOTE_VALUES) {
    const numbase = TICKS_PER_BEAT / ticksOf({ value, dots: 0 }, meter)
    if (!Number.isInteger(numbase) || numbase * 2 < num) continue
    return isPowerOfTwo(num / numbase) ? null : { num, numbase }
  }
  return null
}

export const isTupletRatio = (num: number, numbase: number): boolean =>
  [num, numbase].every((n) => Number.isInteger(n) && n >= 1 && n <= MOST_IN_TUPLET) &&
  num > 1 &&
  !isPowerOfTwo(num / numbase)

export const isUsualTuplet = (tuplet: Tuplet, meter: Meter): boolean =>
  tupletOf(tuplet.num, meter)?.numbase === tuplet.numbase

export const needsRatio = (tuplet: Tuplet, meter: Meter): boolean =>
  !TUPLET_COUNTS.some((count) => count === tuplet.num) || !isUsualTuplet(tuplet, meter)

export function ratioWindow(
  ratio: TupletRatio,
  meter: Meter,
): { readonly tuplet: Tuplet; readonly ticks: Tick } | null {
  const unit = NOTE_VALUES.find((value) => value === ratio.unit)
  if (unit === undefined || !isTupletRatio(ratio.num, ratio.numbase)) return null
  const tuplet = { num: ratio.num, numbase: ratio.numbase }
  if (!Number.isInteger(ticksOf({ value: unit, dots: 0, tuplet }, meter))) return null
  return { tuplet, ticks: ratio.numbase * ticksOf({ value: unit, dots: 0 }, meter) }
}

const VALUES = new Map<string, readonly Duration[]>()

export function valuesOf(meter: Meter, tuplet?: Tuplet): readonly Duration[] {
  const key = `${eighthTicks(meter)} ${tuplet ? `${tuplet.num}:${tuplet.numbase}` : ''}`
  const values = VALUES.get(key) ?? valuesIn(meter, tuplet)
  VALUES.set(key, values)
  return values
}

function valuesIn(meter: Meter, tuplet?: Tuplet): Duration[] {
  const durations: Duration[] = NOTE_VALUES.flatMap((value): Duration[] =>
    tuplet
      ? [
          { value, dots: 1, tuplet },
          { value, dots: 0, tuplet },
        ]
      : [
          { value, dots: 4 },
          { value, dots: 3 },
          { value, dots: 2 },
          { value, dots: 1 },
          { value, dots: 0 },
        ],
  )
  return durations
    .filter((duration) => Number.isInteger(ticksOf(duration, meter)))
    .sort((a, b) => ticksOf(b, meter) - ticksOf(a, meter))
}

export const finestValue = (meter: Meter): Tick => ticksOf({ value: 128, dots: 0 }, meter)
