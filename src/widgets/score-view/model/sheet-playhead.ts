import type { Tick } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import type { ScorePlayhead } from '@piano/ui/score'
import type { BarRange } from '@/features/playback'
import { lineOfBar, nextLineBar } from './next-line'

export function sheetPlayhead(
  { beatGroups }: Performance,
  line: BarRange,
  at: {
    readonly current: number
    readonly ahead?: (() => readonly number[]) | undefined
    readonly clock?: (() => Tick | null) | null | undefined
    readonly loop: BarRange | null
    readonly playing?: boolean
    readonly shown: boolean
  },
): ScorePlayhead | undefined {
  const group = beatGroups[at.current]
  if (!group || group.bar < line.first || group.bar > line.last) return undefined
  return {
    tick: group.tick,
    clock: at.clock,
    playing: at.playing === true,
    hidden: !at.shown,
    lights: true,
    nextLine: () => {
      const bar = nextLineBar(
        at.ahead?.() ?? beatGroups.slice(at.current).map((each) => each.bar),
        at.loop,
        line,
      )
      return bar === null ? null : lineOfBar(bar)
    },
  }
}
