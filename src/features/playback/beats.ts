import type { Performance } from '@/shared/lib/arrangement'
import { beatsBefore, beatsToTicks, TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'
import { firstPlayedBar, writtenBarOf } from './written-bar'

export interface BeatCell {
  readonly from: Tick
  readonly to: Tick
  readonly chords: readonly number[]
}

export interface CellBar {
  readonly written: number
  readonly played: number
  readonly section: number
  readonly line: number
  readonly cells: readonly BeatCell[]
}

export interface PlayedBeat {
  readonly bar: number
  readonly beat: number
  readonly startTick: Tick
}

function beatSpans(performance: Performance, played: number): { from: Tick; to: Tick }[] {
  const bar = performance.bars[played]
  if (!bar) return []
  const length = beatsToTicks(bar.beats)
  const before = beatsToTicks(beatsBefore(performance.bars, played, performance.meter))
  const spans: { from: Tick; to: Tick }[] = []
  let from = 0
  while (from < length) {
    const to = Math.min(length, from + TICKS_PER_BEAT - ((before + from) % TICKS_PER_BEAT))
    spans.push({ from, to })
    from = to
  }
  return spans
}

function cellBar(performance: Performance, played: number): CellBar | null {
  const bar = performance.bars[played]
  if (!bar) return null
  const startsIn = (chord: number, from: Tick, to: Tick) => {
    const start = (performance.chords[chord]?.startTick ?? -1) - bar.startTick
    return start >= from && start < to
  }
  const written = writtenBarOf(performance, played)
  const first = firstPlayedBar(performance, written) ?? played
  const cells = beatSpans(performance, first).map(({ from, to }) => ({
    from,
    to,
    chords: bar.chords.filter((chord) => startsIn(chord, from, to)),
  }))
  return { written, played, section: bar.section, line: bar.line, cells }
}

export function beatCells(performance: Performance): CellBar[] {
  const written = new Set(performance.bars.map((_, played) => writtenBarOf(performance, played)))
  return [...written]
    .sort((a, b) => a - b)
    .flatMap((each) => {
      const played = firstPlayedBar(performance, each)
      return (played === null ? null : cellBar(performance, played)) ?? []
    })
}

export function playedBeatCells(performance: Performance): CellBar[] {
  return performance.bars.flatMap((_, played) => cellBar(performance, played) ?? [])
}

export function beatGroupFrom(performance: Performance, tick: Tick): number | null {
  const { beatGroups } = performance
  if (beatGroups.length === 0) return null
  const from = beatGroups.findIndex((group) => group.tick >= tick)
  return from < 0 ? beatGroups.length - 1 : from
}

export function beatAt(performance: Performance, tick: Tick): PlayedBeat {
  const played = Math.max(
    0,
    performance.bars.findLastIndex((bar) => bar.startTick <= tick),
  )
  const bar = performance.bars[played]
  if (!bar) return { bar: 0, beat: 0, startTick: 0 }
  const first = firstPlayedBar(performance, writtenBarOf(performance, played)) ?? played
  const spans = beatSpans(performance, first)
  const beat = Math.max(
    0,
    spans.findLastIndex((span) => span.from <= tick - bar.startTick),
  )
  return { bar: played, beat, startTick: bar.startTick + (spans[beat]?.from ?? 0) }
}
