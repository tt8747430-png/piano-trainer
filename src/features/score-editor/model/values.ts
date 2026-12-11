import type { Meter } from '@/shared/lib/music'
import { ticksOf, tupletOf, type Duration, type TupletCount } from '@/shared/lib/notation'

export const NOTE_VALUES = [0.5, 1, 2, 4, 8, 16, 32, 64] as const

export type Dots = 1 | 2 | 3

export interface ChosenValue extends Duration {
  readonly value: (typeof NOTE_VALUES)[number]
}

export const takesDot = (value: ChosenValue['value'], meter: Meter, dots: Dots = 1): boolean =>
  Number.isInteger(ticksOf({ value, dots }, meter))

export const takesTuplet = (value: ChosenValue['value'], num: number, meter: Meter): boolean => {
  const tuplet = tupletOf(num, meter)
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
    return takesTuplet(value, tuplet.num, meter) ? { value, dots: 0, tuplet } : { value, dots: 0 }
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

export function toggledTuplet(chosen: ChosenValue, num: TupletCount, meter: Meter): ChosenValue {
  if (chosen.tuplet?.num === num) return { value: chosen.value, dots: 0 }
  const tuplet = tupletOf(num, meter)
  return tuplet && takesTuplet(chosen.value, num, meter)
    ? { value: chosen.value, dots: 0, tuplet }
    : chosen
}

export function valueOf(ticks: number, meter: Meter): ChosenValue | null {
  const tuplets = ([3, 5, 6, 7, 9, 2, 4, 8] as const).flatMap((num) => {
    const tuplet = tupletOf(num, meter)
    return tuplet ? [tuplet] : []
  })
  for (const value of NOTE_VALUES) {
    for (const dots of [0, 1, 2, 3] as const) {
      const chosen = { value, dots }
      if (ticksOf(chosen, meter) === ticks) return chosen
    }
  }
  for (const value of NOTE_VALUES) {
    for (const tuplet of tuplets) {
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
