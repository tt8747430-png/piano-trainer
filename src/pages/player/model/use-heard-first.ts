import { useEffect, useEffectEvent, useState } from 'react'
import { usePracticePlayer, type PracticePlayer, type PracticeView } from '@/widgets/player'
import type { Performance } from '@piano/music/arrangement'

export type HeardFirst = 'before' | 'hearing' | 'answering'

export function useHeardFirst(
  performance: Performance,
  search: PracticeView,
  setView: (patch: Partial<PracticeView>) => void,
  ownTempo: number,
): {
  readonly stage: HeardFirst
  readonly view: PracticeView
  readonly player: PracticePlayer
  readonly restart: () => void
} {
  const [stage, setStage] = useState<HeardFirst>('before')
  const rhythm = search.mode === 'rhythm'
  const mode = stage === 'hearing' ? 'listen' : search.mode
  const view: PracticeView = {
    ...search,
    mode,
    hands: 'rh',
    loop: undefined,
    rest: undefined,
    speedTraining: false,
  }
  const answer = () => setStage('answering')
  const player = usePracticePlayer(
    performance,
    view,
    setView,
    ownTempo,
    null,
    undefined,
    null,
    answer,
  )
  const { practice } = player
  const { playing } = practice.state
  const fromTheStart = () => {
    practice.back()
    practice.play()
  }
  const begin = useEffectEvent(fromTheStart)
  useEffect(() => {
    if (stage !== 'before') begin()
  }, [stage])
  return {
    stage,
    view,
    player: {
      ...player,
      practice: {
        ...practice,
        state: { ...practice.state, playing: (rhythm || stage === 'hearing') && playing },
        play: () => (stage === 'hearing' ? fromTheStart() : setStage('hearing')),
        stop: () => {
          practice.stop()
          if (stage === 'hearing') answer()
        },
      },
    },
    restart: () => {
      practice.stop()
      setStage('before')
    },
  }
}
