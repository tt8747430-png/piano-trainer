import { useEffect, useMemo, useRef } from 'react'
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
import { keepTempo } from '@/features/keep-tempo'
import { arrangeExercise } from '@/features/practice'
import { usePracticePlayer, type PracticeView } from '@/widgets/practice-player'
import {
  exercisePatch,
  exerciseView,
  viewPatch,
  type ExerciseChange,
  type ExerciseSearch,
} from './exercise-search'
import type { PlayerOf } from './player-of'

export function useExercisePlayer(
  exercise: Exercise,
  search: ExerciseSearch,
  setSearch: (patch: Partial<ExerciseSearch>) => void,
): PlayerOf<ExerciseChoice, ExerciseChange> & { readonly view: PracticeView } {
  const {
    root,
    kind,
    octaves,
    start,
    fingering,
    quality,
    inversion,
    figure,
    voicing,
    from,
    tonality,
    hanon,
  } = search
  const choice = useMemo(
    () =>
      exerciseChoice(exercise, {
        root,
        kind,
        octaves,
        start,
        fingering,
        quality,
        inversion,
        figure,
        voicing,
        from,
        tonality,
        hanon,
      }),
    [
      exercise,
      root,
      kind,
      octaves,
      start,
      fingering,
      quality,
      inversion,
      figure,
      voicing,
      from,
      tonality,
      hanon,
    ],
  )
  const performance = useMemo(() => arrangeExercise(exercise.id, choice), [exercise.id, choice])
  const view = exerciseView(exercise, search)
  const progress = useProgressStoreApi()
  const kept = tempoKey(exercise, choice)
  const ownTempo = useProgress(selectTempo(kept)) ?? exercise.tempo
  const player = usePracticePlayer(
    performance,
    view,
    (patch) => {
      if (patch.tempo !== undefined) keepTempo(progress, kept, patch.tempo)
      setSearch(viewPatch(exercise, patch))
    },
    ownTempo,
  )
  const { passes, lastPassSlips } = player.practice.state
  const lastPassClean =
    lastPassSlips === null ? null : Object.values(lastPassSlips).every((count) => !count)
  const cleanRun = useRef(0)
  const counted = useRef(passes)
  useEffect(() => {
    if (passes === counted.current) return
    counted.current = passes
    if (lastPassClean === false) {
      cleanRun.current = 0
      player.setTempo(rungBelow(player.tempo))
      return
    }
    cleanRun.current += 1
    if (cleanRun.current < CLEAN_TO_CLIMB) return
    cleanRun.current = 0
    player.setTempo(rungAbove(player.tempo))
  }, [passes, lastPassClean, player])
  return {
    choice,
    performance,
    player,
    view,
    changeSetup: (change) => setSearch(exercisePatch(exercise, change)),
  }
}
