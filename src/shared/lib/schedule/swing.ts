import { TICKS_PER_BEAT, type SwingStrength, type SwingUnit, type Tick } from '@/shared/lib/music'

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

const RATIO: Readonly<Record<Exclude<SwingStrength, 'medium'>, { slow: number; fast: number }>> = {
  light: { slow: 1.5, fast: 1 },
  heavy: { slow: 3, fast: 1.5 },
  twoToOne: { slow: 2, fast: 2 },
  threeToOne: { slow: 3, fast: 3 },
}
const EASING: Readonly<Record<SwingUnit, { slow: number; fast: number }>> = {
  eighths: { slow: 90, fast: 250 },
  sixteenths: { slow: 45, fast: 125 },
}

export function writtenShare(
  unit: SwingUnit,
  strength: Exclude<SwingStrength, 'medium'>,
  tempo: number,
): number {
  const { slow, fast } = EASING[unit]
  const along = Math.min(1, Math.max(0, (tempo - slow) / (fast - slow)))
  const ratio = RATIO[strength].slow + (RATIO[strength].fast - RATIO[strength].slow) * along
  return ratio / (ratio + 1)
}

export const swingTick = (tick: Tick, feel: SwingFeel): number =>
  isSwung(feel) ? swungBy(tick, SWING_SHARE[feel]) : tick

export function swungBy(tick: Tick, share: number): number {
  const beat = Math.floor(tick / TICKS_PER_BEAT) * TICKS_PER_BEAT
  const into = tick - beat
  if (share === 1 / 2 || (into % TRIPLET === 0 && into % SIXTEENTH !== 0)) return tick
  const long = TICKS_PER_BEAT * share
  return (
    beat +
    (into <= HALF ? (into * long) / HALF : long + ((into - HALF) * (TICKS_PER_BEAT - long)) / HALF)
  )
}
