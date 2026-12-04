import { TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'

export const SWING_FEELS = ['straight', 'light', 'medium', 'hard'] as const
export type SwingFeel = (typeof SWING_FEELS)[number]

export const SWING_SHARE: Readonly<Record<SwingFeel, number>> = {
  straight: 1 / 2,
  light: 3 / 5,
  medium: 2 / 3,
  hard: 3 / 4,
}

export const isSwung = (feel: SwingFeel): boolean => feel !== 'straight'

const HALF = TICKS_PER_BEAT / 2
const TRIPLET = TICKS_PER_BEAT / 3
const SIXTEENTH = TICKS_PER_BEAT / 4

export function swingTick(tick: Tick, feel: SwingFeel): number {
  const beat = Math.floor(tick / TICKS_PER_BEAT) * TICKS_PER_BEAT
  const into = tick - beat
  if (!isSwung(feel) || (into % TRIPLET === 0 && into % SIXTEENTH !== 0)) return tick
  const long = TICKS_PER_BEAT * SWING_SHARE[feel]
  return (
    beat +
    (into <= HALF ? (into * long) / HALF : long + ((into - HALF) * (TICKS_PER_BEAT - long)) / HALF)
  )
}
