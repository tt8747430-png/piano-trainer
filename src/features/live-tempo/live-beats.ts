import { clampedFactor, type LiveTempoOptions } from '@/entities/piece'
import type { LiveBeat } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'

export interface LiveTap {
  readonly tick: Tick
  readonly at: number
  readonly beat: number
}

export interface Tapping {
  readonly counted: readonly number[]
  readonly taps: readonly LiveTap[]
  readonly beat: number
}

export interface TapGrid {
  readonly beatTicks: Tick
  readonly countBeats: number
  readonly subdivision: number
  readonly end: Tick
}

export type TapResult =
  | { readonly kind: 'count'; readonly first: boolean }
  | { readonly kind: 'beat'; readonly tick: Tick; readonly until: Tick; readonly beat: number }
  | { readonly kind: 'end' }

const SHORTER = 0.75
const LONGER = 1.6
const SLOWEST_TAP = 4
const LEAST_FOLLOW = 0.1
const FULL = 100

export const startTapping = (beat: number): Tapping => ({ counted: [], taps: [], beat })

function countedBeat(counted: readonly number[], beat: number): number {
  const first = counted[0]
  const last = counted.at(-1)
  return first !== undefined && last !== undefined && counted.length > 1
    ? (last - first) / (counted.length - 1)
    : beat
}

function stepOf(ratio: number, options: LiveTempoOptions, subdivision: number): number {
  if (!options.multiples) return 1
  if (ratio < SHORTER) return 1 / subdivision
  if (ratio > LONGER) return 2
  return 1
}

export function tapAt(
  tapping: Tapping,
  at: number,
  options: LiveTempoOptions,
  grid: TapGrid,
): { readonly tapping: Tapping; readonly result: TapResult } {
  if (options.countIn && tapping.counted.length < grid.countBeats) {
    const counted = [...tapping.counted, at]
    return {
      tapping: { ...tapping, counted, beat: countedBeat(counted, tapping.beat) },
      result: { kind: 'count', first: tapping.counted.length === 0 },
    }
  }
  const last = tapping.taps.at(-1)
  if (!last) {
    const tap = { tick: 0, at, beat: tapping.beat }
    return {
      tapping: { ...tapping, taps: [tap] },
      result: { kind: 'beat', tick: 0, until: grid.beatTicks, beat: tapping.beat },
    }
  }
  const raw = Math.min(at - last.at, tapping.beat * SLOWEST_TAP)
  const step = stepOf(raw / tapping.beat, options, grid.subdivision)
  const tick = last.tick + Math.round(grid.beatTicks * step)
  if (tick >= grid.end) return { tapping, result: { kind: 'end' } }
  const follow = Math.max(LEAST_FOLLOW, options.sensitivity / FULL)
  const beat = tapping.beat + follow * (raw / step - tapping.beat)
  return {
    tapping: { ...tapping, taps: [...tapping.taps, { tick, at, beat }], beat },
    result: { kind: 'beat', tick, until: tick + grid.beatTicks, beat },
  }
}

export function liveBeatsOf(taps: readonly LiveTap[], writtenBeat: number, end: Tick): LiveBeat[] {
  const beats = taps.slice(1).map((tap, i): LiveBeat => ({
    tick: (taps[i] ?? tap).tick,
    until: tap.tick,
    factor: clampedFactor(writtenBeat / Math.max(tap.beat, Number.EPSILON)),
  }))
  const last = beats.at(-1)
  return last && last.until < end ? [...beats, { ...last, tick: last.until, until: end }] : beats
}
