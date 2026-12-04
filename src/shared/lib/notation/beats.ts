import { meterBeats, meterOf, type Tick, type TimeSignature } from '@/shared/lib/music'

export interface BeatMark {
  readonly measure: number
  readonly tick: Tick
  readonly end: Tick
}

export interface TickRange {
  readonly from: Tick
  readonly to: Tick
}

type Bar = { readonly startTick: Tick; readonly ticks: Tick; readonly time: TimeSignature }

export function beatGrid(measures: readonly Bar[]): BeatMark[] {
  return measures.flatMap((bar, measure) => {
    const meter = meterOf(bar.time.count, bar.time.unit)
    const lengths = meter ? meterBeats(meter) : [bar.ticks]
    const end = bar.startTick + bar.ticks
    const beats: BeatMark[] = []
    let tick = bar.startTick
    for (const length of lengths) {
      if (tick >= end) break
      beats.push({ measure, tick, end: Math.min(end, tick + length) })
      tick += length
    }
    return beats
  })
}

export function barRange(grid: readonly BeatMark[], measure: number): TickRange | null {
  const beats = grid.filter((beat) => beat.measure === measure)
  const first = beats[0]
  const last = beats.at(-1)
  return first && last ? { from: first.tick, to: last.end } : null
}

export function snapRange(range: TickRange, grid: readonly BeatMark[]): TickRange {
  const at = (tick: Tick) => grid.find((beat) => beat.tick <= tick && tick < beat.end)
  const from = at(range.from)?.tick ?? range.from
  const to = at(Math.max(range.from, range.to - 1))?.end ?? range.to
  return { from, to }
}
