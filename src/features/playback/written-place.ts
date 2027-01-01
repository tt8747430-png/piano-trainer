import type { Tick } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { writtenBarOf } from './written-bar'

type ByBar = Readonly<Partial<Record<number, number>>>

interface WrittenPlace {
  readonly tick: (played: Tick) => Tick
  readonly beatGroup: (played: number) => number
  readonly played: (beatGroup: number) => number
  readonly byBar: (counts: ByBar) => ByBar
}

export function writtenTicks(
  performance: Performance,
  starts: readonly Tick[],
): (tick: Tick) => Tick {
  return (tick) => {
    const bar = performance.bars.findLast((each) => each.startTick <= tick)
    if (!bar || bar.written === undefined) return tick
    return (starts[bar.written] ?? bar.startTick) + tick - bar.startTick
  }
}

export const beatGroupAtTick = ({ beatGroups }: Performance, tick: Tick): number =>
  Math.max(
    0,
    beatGroups.findLastIndex((group) => group.tick <= tick),
  )

export function writtenPlace(written: Performance, played: Performance): WrittenPlace {
  const tick = writtenTicks(
    played,
    written.bars.map((bar) => bar.startTick),
  )
  const printed = played.beatGroups.map((group) => beatGroupAtTick(written, tick(group.tick)))
  return {
    tick,
    beatGroup: (index) => printed[index] ?? 0,
    played: (beatGroup) => Math.max(0, printed.indexOf(beatGroup)),
    byBar: (counts) => {
      const worst: Partial<Record<number, number>> = {}
      for (const [index, count = 0] of Object.entries(counts)) {
        const bar = writtenBarOf(played, Number(index))
        worst[bar] = Math.max(worst[bar] ?? 0, count)
      }
      return worst
    },
  }
}
