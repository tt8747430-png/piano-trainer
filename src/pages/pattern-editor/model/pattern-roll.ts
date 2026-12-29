import type { Roll } from '@piano/ui/music'
import { beatsToTicks } from '@piano/music'
import type { TimedMusic, TimedNote } from '@piano/music/notation'

interface PatternMusic {
  readonly bars: readonly Pick<TimedMusic['bars'][number], 'startTick' | 'beats'>[]
  readonly notes: readonly Pick<TimedNote, 'midi' | 'startTick' | 'durationTicks' | 'hand'>[]
}

export function patternRoll({ bars, notes }: PatternMusic): Roll {
  const start = bars[0]?.startTick ?? 0
  const last = bars.at(-1)
  return {
    notes: notes.flatMap(({ midi, startTick, durationTicks, hand }) =>
      hand === 'staff' ? [] : [{ midi, hand, at: startTick - start, held: durationTicks }],
    ),
    bars: bars.map((bar, index) => ({ at: bar.startTick - start, number: index + 1 })),
    length: last ? last.startTick + beatsToTicks(last.beats) - start : 1,
  }
}
