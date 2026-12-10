import { isRecord } from '@/shared/lib'
import type { LiveBeat } from '@/shared/lib/arrangement'

export interface LiveTempo {
  readonly on: boolean
  readonly beats: readonly LiveBeat[]
}

const FASTEST = 4
const SLOWEST = 0.25

function liveBeatOf(value: unknown): LiveBeat | null {
  if (!isRecord(value)) return null
  const { tick, until, factor } = value
  return typeof tick === 'number' &&
    typeof until === 'number' &&
    typeof factor === 'number' &&
    Number.isSafeInteger(tick) &&
    Number.isSafeInteger(until) &&
    tick >= 0 &&
    until > tick &&
    factor >= SLOWEST &&
    factor <= FASTEST
    ? { tick, until, factor }
    : null
}

export function liveTempoOf(value: unknown): LiveTempo | null {
  if (!isRecord(value) || !Array.isArray(value.beats)) return null
  const beats = value.beats.flatMap((beat) => liveBeatOf(beat) ?? [])
  return beats.length > 0 ? { on: value.on !== false, beats } : null
}

export const clampedFactor = (factor: number): number =>
  Math.min(FASTEST, Math.max(SLOWEST, factor))
