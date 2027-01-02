import { useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { say } from '@piano/ui'
import {
  CLEAN_TO_CLIMB,
  exerciseChoice,
  rungAbove,
  rungBelow,
  tempoKey,
  type ExerciseChoice,
  type Exercise,
} from '@/entities/exercise'
import { selectTempo, useProgress, useProgressStoreApi } from '@/entities/progress'
import { keepTempo, arrangeExercise, isCleanPass } from '@/features/playback'
import { useShallowStable } from '@/shared/lib'
import type { PracticeView } from '@/widgets/player'
import {
  exerciseParams,
  exercisePatch,
  exerciseView,
  practisedTempo,
  viewPatch,
  type ExerciseChange,
  type ExerciseSearch,
} from './exercise-search'
import type { PlayerOf } from './player-of'
import { useTimedPlayer } from './use-timed-player'

export function useExercisePlayer(
  exercise: Exercise,
  search: ExerciseSearch,
  setSearch: (patch: Partial<ExerciseSearch>) => void,
): PlayerOf<ExerciseChoice, ExerciseChange> & { readonly view: PracticeView } {
  const params = useShallowStable(exerciseParams(search))
  const choice = useMemo(() => exerciseChoice(exercise, params), [exercise, params])
  const performance = useMemo(
    () => arrangeExercise(exercise.drill, choice),
    [exercise.drill, choice],
  )
  const view = exerciseView(exercise, search)
  const progress = useProgressStoreApi()
  const kept = tempoKey(exercise, choice)
  const ownTempo = useProgress(selectTempo(kept)) ?? exercise.tempo
  const { player } = useTimedPlayer(
    performance,
    view,
    (patch) => {
      const practised = practisedTempo(patch)
      if (practised !== undefined) keepTempo(progress, kept, practised)
      setSearch(viewPatch(exercise, patch, view.mode === 'listen'))
    },
    ownTempo,
  )
  const { passes, lastPassSlips } = player.practice.state
  const { t } = useTranslation('player')
  const cleanInARow = useRef(0)
  useEffect(() => {
    cleanInARow.current = 0
  }, [kept, view.hands, view.loop])
  const step = (tempo: number, way: 'raised' | 'lowered') => {
    cleanInARow.current = 0
    if (tempo === player.tempo) return
    player.setTempo(tempo)
    say(t(`exerciseTempo.${way}`, { tempo }))
  }
  const countPass = useEffectEvent(() => {
    if (lastPassSlips === null) return
    if (!isCleanPass(lastPassSlips)) return step(rungBelow(player.tempo), 'lowered')
    cleanInARow.current += 1
    if (cleanInARow.current >= CLEAN_TO_CLIMB) step(rungAbove(player.tempo), 'raised')
  })
  useEffect(() => {
    if (passes > 0) countPass()
  }, [passes])
  return {
    choice,
    performance,
    player,
    view,
    changeSetup: (change) => setSearch(exercisePatch(exercise, change)),
  }
}
