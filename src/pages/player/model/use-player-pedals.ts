import { useMidiCommands } from '@/features/playback'
import type { PracticePlayer } from '@/widgets/player'

type Practice = PracticePlayer['practice']

export function usePlayerPedals({
  practice,
  play,
  loop,
  hearBar,
  playsOnly = false,
}: {
  practice: Pick<Practice, 'stop' | 'turnBar'> & {
    readonly state: Pick<Practice['state'], 'playing'>
  }
  play: () => void
  loop: () => void
  hearBar?: (() => void) | undefined
  playsOnly?: boolean
}): void {
  const turn = (by: -1 | 1) => {
    if (!playsOnly) practice.turnBar(by)
  }
  useMidiCommands({
    play: practice.state.playing ? practice.stop : play,
    next: () => turn(1),
    previous: () => turn(-1),
    ...(playsOnly ? {} : { loop, ...(hearBar ? { hearBar } : {}) }),
  })
}
