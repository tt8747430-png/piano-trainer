import { useEffect, useEffectEvent } from 'react'
import { beatGroupInBar, useMidiCommands, writtenBarAt } from '@/features/playback'
import type { PracticePlayer } from '@/widgets/player'
import type { Performance } from '@piano/music/arrangement'

export function useBarSteps(
  performance: Performance,
  practice: PracticePlayer['practice'],
  asked: number | undefined,
  onOpened: () => void,
): number {
  const bar = writtenBarAt(performance, practice.state.beatGroup)
  const goTo = (written: number) => {
    const group = beatGroupInBar(performance, written)
    if (group !== null) practice.jumpToBeatGroup(group)
  }
  useMidiCommands({
    play: practice.state.playing ? practice.stop : practice.play,
    next: () => goTo(bar + 1),
    previous: () => goTo(bar - 1),
  })
  const openAt = useEffectEvent((at: number) => {
    goTo(at - 1)
    onOpened()
  })
  useEffect(() => {
    if (asked !== undefined) openAt(asked)
  }, [asked])
  return bar
}
