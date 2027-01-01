import { beatGroupInBar, useMidiCommands, writtenBarAt } from '@/features/playback'
import type { PracticePlayer } from '@/widgets/player'
import type { Performance } from '@piano/music/arrangement'

type Practice = PracticePlayer['practice']

export function usePlayerPedals({
  performance,
  practice,
  play,
  loop,
  hearBar,
  playsOnly = false,
}: {
  performance: Performance
  practice: Pick<Practice, 'stop' | 'jumpToBeatGroup'> & {
    readonly state: Pick<Practice['state'], 'playing' | 'beatGroup'>
  }
  play: () => void
  loop: () => void
  hearBar?: (() => void) | undefined
  playsOnly?: boolean
}): void {
  const turn = (by: -1 | 1) => {
    if (playsOnly) return
    const group = beatGroupInBar(
      performance,
      writtenBarAt(performance, practice.state.beatGroup) + by,
    )
    if (group !== null) practice.jumpToBeatGroup(group)
  }
  useMidiCommands({
    play: practice.state.playing ? practice.stop : play,
    next: () => turn(1),
    previous: () => turn(-1),
    ...(playsOnly ? {} : { loop, ...(hearBar ? { hearBar } : {}) }),
  })
}
