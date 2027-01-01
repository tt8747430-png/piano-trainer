import { isRecord } from '@/shared/lib'
import type { LiveBeat } from '@piano/music/arrangement'

export const TAP_POINTS = ['beat', 'half', 'bar'] as const
type TapPoints = (typeof TAP_POINTS)[number]

export interface LiveTempoOptions {
  readonly countIn: boolean
  readonly points: TapPoints
  readonly multiples: boolean
  readonly sensitivity: number
}

export interface WrittenLiveBeat extends LiveBeat {
  readonly time: number
}

export interface LiveTempo {
  readonly on: boolean
  readonly beats: readonly WrittenLiveBeat[]
  readonly options?: LiveTempoOptions
}

export const LIVE_TEMPO_OPTIONS: LiveTempoOptions = {
  countIn: true,
  points: 'beat',
  multiples: true,
  sensitivity: 50,
}

const FASTEST = 4
const SLOWEST = 0.25
const MOST_SENSITIVE = 100

function liveBeatOf(value: unknown): WrittenLiveBeat | null {
  if (!isRecord(value)) return null
  const { tick, until, factor, time } = value
  return typeof tick === 'number' &&
    typeof until === 'number' &&
    typeof factor === 'number' &&
    typeof time === 'number' &&
    Number.isSafeInteger(time) &&
    time >= 0 &&
    Number.isSafeInteger(tick) &&
    Number.isSafeInteger(until) &&
    tick >= 0 &&
    until > tick &&
    factor >= SLOWEST &&
    factor <= FASTEST
    ? { tick, until, factor, time }
    : null
}

function optionsOf(value: unknown): LiveTempoOptions | null {
  if (!isRecord(value)) return null
  const { countIn, points, multiples, sensitivity } = value
  const tapPoints = TAP_POINTS.find((each) => each === points)
  return typeof countIn === 'boolean' &&
    tapPoints !== undefined &&
    typeof multiples === 'boolean' &&
    typeof sensitivity === 'number' &&
    Number.isInteger(sensitivity) &&
    sensitivity >= 0 &&
    sensitivity <= MOST_SENSITIVE
    ? { countIn, points: tapPoints, multiples, sensitivity }
    : null
}

export function liveTempoOf(value: unknown): LiveTempo | null {
  if (!isRecord(value) || !Array.isArray(value.beats)) return null
  const beats = value.beats.flatMap((beat) => liveBeatOf(beat) ?? [])
  const options = optionsOf(value.options)
  if (beats.length === 0 && !options) return null
  return {
    on: beats.length > 0 && value.on !== false,
    beats,
    ...(options ? { options } : {}),
  }
}

export const clampedFactor = (factor: number): number =>
  Math.min(FASTEST, Math.max(SLOWEST, factor))
