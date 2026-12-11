import type { Performance } from '@/shared/lib/arrangement'
import type { TimedMusic } from '@/shared/lib/notation'

function barsBetween(performance: Performance, from: number, to: number): TimedMusic {
  const start = performance.bars[from]?.startTick ?? 0
  const end = performance.bars[to]?.startTick ?? performance.totalTicks
  const within = (tick: number) => tick >= start && tick < end
  return {
    ...performance,
    plain: true,
    timeHidden: true,
    bars: performance.bars
      .slice(from, to)
      .map((bar) => ({ ...bar, startTick: bar.startTick - start })),
    notes: performance.notes
      .filter((each) => within(each.startTick))
      .map((each) => ({ ...each, startTick: each.startTick - start })),
    chords: performance.chords
      .filter((each) => within(each.startTick))
      .map((each) => ({ ...each, startTick: each.startTick - start })),
    pedal: performance.pedal
      .filter((each) => within(each.tick))
      .map((each) => ({ ...each, tick: each.tick - start })),
  }
}

interface OpeningSystem {
  readonly music: TimedMusic
  readonly from: number
}

export function openingSystems(
  performance: Performance,
  count: number,
  perSystem: number,
): readonly OpeningSystem[] {
  const last = Math.min(count, performance.bars.length)
  const systems: OpeningSystem[] = []
  for (let from = 0; from < last; from += perSystem)
    systems.push({ music: barsBetween(performance, from, Math.min(from + perSystem, last)), from })
  return systems
}
