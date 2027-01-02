import type { BarRange } from '@/features/playback'
import { opensOnPickup, type Meter } from '@piano/music'

export type LoopReach = 'bar' | 'end'

export function loopFrom(
  bar: number,
  { bars, meter }: { bars: Parameters<typeof opensOnPickup>[0]; meter: Meter },
): BarRange {
  const upbeat = bar === 0 && bars.length > 1 && opensOnPickup(bars, meter)
  return { first: bar, last: upbeat ? 1 : bar }
}

export function reachLoop(
  loop: BarRange | null,
  anchor: number | null,
  cursorBar: number,
  by: LoopReach,
  direction: -1 | 1,
  bars: number,
): { readonly loop: BarRange; readonly anchor: number } {
  const from =
    loop && anchor !== null && (anchor === loop.first || anchor === loop.last)
      ? anchor
      : (loop?.first ?? cursorBar)
  const head = loop ? (from === loop.first ? loop.last : loop.first) : cursorBar
  const to =
    by === 'end'
      ? direction < 0
        ? 0
        : bars - 1
      : Math.max(0, Math.min(bars - 1, head + direction))
  return { loop: { first: Math.min(from, to), last: Math.max(from, to) }, anchor: from }
}
