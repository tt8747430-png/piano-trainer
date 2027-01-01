import { practisedBy, type BarRange, type Practised } from '@/features/playback'
import { isStruck, type Performance } from '@piano/music/arrangement'

export const LOOP_GROWTHS = ['before', 'after'] as const
export type LoopGrowth = (typeof LOOP_GROWTHS)[number]

export function firstLoop(
  { beatGroups, notes, bars }: Pick<Performance, 'beatGroups' | 'notes' | 'bars'>,
  by: Practised,
  growth: LoopGrowth,
): BarRange {
  const practised = practisedBy(by)
  const played = beatGroups.filter((group) =>
    group.notes.some((index) => {
      const note = notes[index]
      return note !== undefined && isStruck(note) && practised(note)
    }),
  )
  const bar = growth === 'before' ? (played.at(-1)?.bar ?? bars.length - 1) : (played[0]?.bar ?? 0)
  return { first: bar, last: bar }
}

export const grownLoop = (loop: BarRange, growth: LoopGrowth, bars: number): BarRange =>
  growth === 'before'
    ? { ...loop, first: Math.max(0, loop.first - 1) }
    : { ...loop, last: Math.min(bars - 1, loop.last + 1) }
