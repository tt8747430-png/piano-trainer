import { clampedFactor, type LiveTempoOptions } from '@/entities/piece'
import type { LiveBeat, Performance } from '@piano/music/arrangement'
import { barTicks, type Tick } from '@piano/music'
import { barClicks, barGrid } from '@/shared/lib/schedule'

export interface LiveTap {
  readonly tick: Tick
  readonly place: number
  readonly at: number
  readonly beat: number
}

export interface Tapping {
  readonly counted: readonly number[]
  readonly taps: readonly LiveTap[]
  readonly beat: number
}

interface TapGrid {
  readonly points: readonly Tick[]
  readonly beatTicks: Tick
  readonly countBeats: number
  readonly subdivision: number
  readonly end: Tick
}

export function tapPoints(music: Performance, points: LiveTempoOptions['points']): Tick[] {
  return music.bars.flatMap((bar, index) => {
    const { start } = barGrid(music, index)
    const inBar =
      points === 'beat'
        ? barClicks(music, index).map(({ tick }) => tick)
        : points === 'half'
          ? [start, start + barTicks(bar.meter ?? music.meter) / 2]
          : [start]
    const next = music.bars[index + 1]?.startTick ?? music.totalTicks
    const inside = inBar.filter((tick) => tick >= bar.startTick && tick < next)
    return index === 0 && inside[0] !== bar.startTick ? [bar.startTick, ...inside] : inside
  })
}

function tickAtPlace({ points, end }: TapGrid, place: number): Tick {
  const from = points[Math.floor(place)] ?? end
  const to = points[Math.floor(place) + 1] ?? end
  return Math.round(from + (to - from) * (place % 1))
}

type TapResult =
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
    const tap = { tick: tickAtPlace(grid, 0), place: 0, at, beat: tapping.beat }
    return {
      tapping: { ...tapping, taps: [tap] },
      result: { kind: 'beat', tick: tap.tick, until: tickAtPlace(grid, 1), beat: tapping.beat },
    }
  }
  const raw = Math.min(at - last.at, tapping.beat * SLOWEST_TAP)
  const beatsTo = (place: number) => (tickAtPlace(grid, place) - last.tick) / grid.beatTicks
  const step = stepOf(raw / (tapping.beat * beatsTo(last.place + 1)), options, grid.subdivision)
  const place = last.place + step
  const tick = tickAtPlace(grid, place)
  if (tick >= grid.end) return { tapping, result: { kind: 'end' } }
  const follow = Math.max(LEAST_FOLLOW, options.sensitivity / FULL)
  const beat = tapping.beat + follow * (raw / beatsTo(place) - tapping.beat)
  return {
    tapping: { ...tapping, taps: [...tapping.taps, { tick, place, at, beat }], beat },
    result: { kind: 'beat', tick, until: tickAtPlace(grid, place + 1), beat },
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
