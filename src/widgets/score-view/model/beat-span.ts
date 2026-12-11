import {
  firstPlayedBar,
  writtenBarOf,
  type BarRange,
  type CellBar,
  type PlayedBeat,
} from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import type { Span } from './lyric-lines'

const NONE: ReadonlySet<number> = new Set()

export function loopedBars(performance: Performance, loop: BarRange | null): ReadonlySet<number> {
  if (!loop) return NONE
  const bars = new Set<number>()
  for (let played = loop.first; played <= loop.last; played++)
    bars.add(writtenBarOf(performance, played))
  return bars
}

export function playedOf(
  performance: Performance,
  written: number,
  near: number,
  min: number,
  max: number,
): number | null {
  let best: number | null = null
  for (let played = min; played <= max; played++) {
    if (writtenBarOf(performance, played) !== written) continue
    if (best === null || Math.abs(played - near) < Math.abs(best - near)) best = played
  }
  return best
}

export function beatSpan(
  performance: Performance,
  played: readonly CellBar[],
  beat: PlayedBeat,
): { readonly played: Span; readonly written: Span } {
  const bar = played[beat.bar]
  const cell = bar?.cells[beat.beat]
  const start = performance.bars[beat.bar]?.startTick ?? 0
  const first = bar ? (firstPlayedBar(performance, bar.written) ?? beat.bar) : beat.bar
  const writtenStart = performance.bars[first]?.startTick ?? start
  const from = cell?.from ?? 0
  const to = cell?.to ?? from
  return {
    played: { from: start + from, to: start + to },
    written: { from: writtenStart + from, to: writtenStart + to },
  }
}
