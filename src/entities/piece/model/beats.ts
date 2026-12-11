import { TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'

export function ticksIn(beats: number): Tick | null {
  const ticks = beats * TICKS_PER_BEAT
  const whole = Math.round(ticks)
  return Math.abs(ticks - whole) < 1e-6 ? whole : null
}

export const MAX_BEATS = 24

const FRACTION = /^(\d+):(\d+)$/

export function readBeats(text: string): number | null {
  const fraction = FRACTION.exec(text.trim())
  const beats = fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(text)
  return text.trim() !== '' && beats > 0 && beats <= MAX_BEATS ? beats : null
}
