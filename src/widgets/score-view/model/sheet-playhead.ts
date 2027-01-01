import type { RefObject } from 'react'
import type { Performance } from '@piano/music/arrangement'
import type { ScorePlayhead } from '@piano/ui/score'
import type { BarRange } from '@/features/playback'
import type { PlayheadAt } from './played-sheet'
import { lineOfBar, nextLineBar } from './next-line'

export function sheetPlayhead(
  { beatGroups }: Performance,
  line: BarRange,
  loop: BarRange | null,
  at: PlayheadAt,
  system?: RefObject<HTMLElement | null>,
): ScorePlayhead | undefined {
  const group = beatGroups[at.current]
  if (!group || group.bar < line.first || group.bar > line.last) return undefined
  return {
    tick: group.tick,
    clock: at.clock,
    playing: at.playing,
    hidden: !at.shown,
    lights: !at.recording,
    recording: at.recording ?? false,
    nextLine: () => {
      const bar = nextLineBar(
        at.ahead?.() ?? beatGroups.slice(at.current).map((each) => each.bar),
        loop,
        line,
      )
      return bar === null ? null : lineOfBar(bar, system?.current ?? null)
    },
  }
}
