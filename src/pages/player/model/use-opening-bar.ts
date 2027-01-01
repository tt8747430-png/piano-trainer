import { useEffect, useEffectEvent } from 'react'
import { beatGroupInBar } from '@/features/playback'
import type { PracticePlayer } from '@/widgets/player'
import type { Performance } from '@piano/music/arrangement'

export function useOpeningBar(
  performance: Performance,
  practice: Pick<PracticePlayer['practice'], 'jumpToBeatGroup'>,
  asked: number | undefined,
  onOpened: () => void,
): void {
  const openAt = useEffectEvent((at: number) => {
    const group = beatGroupInBar(performance, at - 1)
    if (group !== null) practice.jumpToBeatGroup(group)
    onOpened()
  })
  useEffect(() => {
    if (asked !== undefined) openAt(asked)
  }, [asked])
}
