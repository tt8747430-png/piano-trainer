import { TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'

export function ticksIn(beats: number): Tick | null {
  const ticks = beats * TICKS_PER_BEAT
  const whole = Math.round(ticks)
  return Math.abs(ticks - whole) < 1e-6 ? whole : null
}

export const MAX_BEATS = 24

const FRACTION = /^(\d+):(\d+)$/
const DECIMAL = /^\d*\.?\d+$/

export function readBeats(text: string, most: number = MAX_BEATS): number | null {
  const trimmed = text.trim()
  const fraction = FRACTION.exec(trimmed)
  const beats = fraction
    ? Number(fraction[1]) / Number(fraction[2])
    : DECIMAL.test(trimmed)
      ? Number(trimmed)
      : Number.NaN
  return beats > 0 && beats <= most ? beats : null
}

const MOST_PLACES = 4

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

export function beatsText(ticks: Tick): string {
  const beats = ticks / TICKS_PER_BEAT
  const places = Array.from({ length: MOST_PLACES + 1 }, (_, n) => n)
  const digits = places.find((n) => ticksIn(Number(beats.toFixed(n))) === ticks)
  if (digits !== undefined) return String(Number(beats.toFixed(digits))).replace(/^0\./, '.')
  const divisor = gcd(ticks, TICKS_PER_BEAT)
  return `${ticks / divisor}:${TICKS_PER_BEAT / divisor}`
}
