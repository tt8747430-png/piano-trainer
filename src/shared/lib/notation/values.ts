import {
  eighthTicks,
  TICKS_PER_BEAT,
  type Meter,
  type Tick,
  type TupletRatio,
} from '@/shared/lib/music'
import type { Duration, NoteValue, Tuplet } from './types'

export const NOTE_VALUES: readonly NoteValue[] = [0.5, 1, 2, 4, 8, 16, 32, 64, 128]

export const TUPLET_COUNTS = [2, 3, 4, 5, 6, 7, 8, 9] as const
export type TupletCount = (typeof TUPLET_COUNTS)[number]
export const TUPLET_BASES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const

const DOTTED = [8, 12, 14, 15, 15.5] as const

export const ticksOf = (duration: Duration, meter: Meter): number =>
  (8 * eighthTicks(meter) * DOTTED[duration.dots] * (duration.tuplet?.numbase ?? 1)) /
  (duration.value * 8 * (duration.tuplet?.num ?? 1))

const isPowerOfTwo = (n: number) => Number.isInteger(Math.log2(n))

export function tupletOf(num: number, meter: Meter): Tuplet | null {
  for (const value of NOTE_VALUES) {
    const numbase = TICKS_PER_BEAT / ticksOf({ value, dots: 0 }, meter)
    if (!Number.isInteger(numbase) || numbase * 2 < num) continue
    return isPowerOfTwo(num / numbase) ? null : { num, numbase }
  }
  return null
}

export const isTupletRatio = (num: number, numbase: number): boolean =>
  TUPLET_COUNTS.some((count) => count === num) &&
  TUPLET_BASES.some((base) => base === numbase) &&
  !isPowerOfTwo(num / numbase)

export const isUsualTuplet = (tuplet: Tuplet, meter: Meter): boolean =>
  tupletOf(tuplet.num, meter)?.numbase === tuplet.numbase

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

export function valuesOf(meter: Meter, tuplet?: Tuplet): Duration[] {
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
