import type { LiveTempo, WrittenLiveBeat } from '@/entities/piece'
import type { LiveBeat, Performance } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'

interface PlayedBar {
  readonly from: Tick
  readonly to: Tick
  readonly written: Tick
  readonly time: number
}

function barsPlayed(performance: Performance, starts: readonly Tick[]): PlayedBar[] {
  const times = new Map<number, number>()
  return performance.bars.map((bar, at) => {
    const index = bar.written ?? at
    const time = times.get(index) ?? 0
    times.set(index, time + 1)
    return {
      from: bar.startTick,
      to: performance.bars[at + 1]?.startTick ?? performance.totalTicks,
      written: starts[index] ?? bar.startTick,
      time,
    }
  })
}

export const writtenBeats = (
  beats: readonly LiveBeat[],
  performance: Performance,
  starts: readonly Tick[],
): WrittenLiveBeat[] =>
  barsPlayed(performance, starts).flatMap((bar) =>
    beats.flatMap(({ tick, until, factor }) => {
      const from = Math.max(tick, bar.from)
      const to = Math.min(until, bar.to)
      const moved = bar.written - bar.from
      return from < to ? [{ tick: from + moved, until: to + moved, factor, time: bar.time }] : []
    }),
  )

function playedBeats(
  beats: readonly WrittenLiveBeat[],
  performance: Performance,
  starts: readonly Tick[],
): LiveBeat[] {
  return barsPlayed(performance, starts).flatMap((bar) => {
    const moved = bar.from - bar.written
    const inBar = beats.filter(
      ({ tick, until }) => tick + moved < bar.to && until + moved > bar.from,
    )
    const earlier = inBar.map((beat) => beat.time).filter((time) => time <= bar.time)
    const time = Math.max(...earlier)
    return inBar
      .filter((beat) => beat.time === time)
      .map(({ tick, until, factor }) => ({
        tick: Math.max(tick + moved, bar.from),
        until: Math.min(until + moved, bar.to),
        factor,
      }))
  })
}

export const withLiveTempo = (
  performance: Performance,
  live: LiveTempo | undefined,
  starts: readonly Tick[],
): Performance =>
  live?.on && live.beats.length > 0
    ? { ...performance, liveTempo: playedBeats(live.beats, performance, starts) }
    : performance
