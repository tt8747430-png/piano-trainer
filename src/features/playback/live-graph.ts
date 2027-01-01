import type { LiveBeat, Performance } from '@piano/music/arrangement'
import { printedBars } from './written-bar'

interface LiveGraphPoint {
  readonly at: number
  readonly bpm: number
}

interface LiveGraphBar {
  readonly at: number
  readonly bar: number
}

export interface LiveGraph {
  readonly tempo: number
  readonly low: number
  readonly high: number
  readonly points: readonly LiveGraphPoint[]
  readonly bars: readonly LiveGraphBar[]
  readonly first: number
  readonly last: number
}

const AXIS_STEP = 4

export function liveGraphOf(
  beats: readonly LiveBeat[],
  tempo: number,
  performance: Performance,
): LiveGraph | null {
  const from = beats[0]?.tick
  const to = beats.at(-1)?.tick
  if (from === undefined || to === undefined || to <= from) return null
  const at = (tick: number) => (tick - from) / (to - from)
  const points = beats.map((beat) => ({ at: at(beat.tick), bpm: Math.round(tempo * beat.factor) }))
  const reach = Math.max(AXIS_STEP, ...points.map((point) => Math.abs(point.bpm - tempo)))
  const span = Math.ceil(reach / AXIS_STEP) * AXIS_STEP
  const numbers = printedBars(performance)
  const inside = performance.bars.flatMap((bar, i) =>
    bar.startTick >= from && bar.startTick <= to
      ? [{ at: at(bar.startTick), bar: numbers[i] ?? i + 1 }]
      : [],
  )
  return {
    tempo,
    low: tempo - span,
    high: tempo + span,
    points,
    bars: inside,
    first: inside[0]?.bar ?? 1,
    last: inside.at(-1)?.bar ?? 1,
  }
}
