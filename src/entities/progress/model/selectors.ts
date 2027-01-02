import type { PieceId } from '@/entities/piece/@x/progress'
import type { SkillId } from '@piano/music'
import { CHORD_HOLDS, type ChordLessonKey, type LessonKey } from './lessons'
import { NO_ANSWERS } from './mastery'
import type { Answer, ProgressState, RunKey, TrainerRecord } from './types'
import type { StepId } from '@/entities/step/@x/progress'

export const selectLearned = (state: ProgressState) => state.learned
export const selectDays = (state: ProgressState) => state.days
export const selectPractised = (state: ProgressState) => state.practised
export const selectExercised = (state: ProgressState) => state.exercised

export const selectAllAnswers = (state: ProgressState) => state.answers
export const selectRead = (state: ProgressState) => state.read

export const selectTempo =
  (key: string) =>
  (state: ProgressState): number | undefined =>
    state.tempos[key]

export const isLearned = (learned: ProgressState['learned'], id: StepId): boolean =>
  learned[id] !== undefined

export const selectIsLearned =
  (id: StepId) =>
  (state: ProgressState): boolean =>
    isLearned(state.learned, id)

const NOTHING_READ: readonly number[] = []

export const selectSectionsRead =
  (id: StepId) =>
  (state: ProgressState): readonly number[] =>
    state.read[id] ?? NOTHING_READ

export const selectIsReadThrough =
  (id: StepId, sections: number) =>
  (state: ProgressState): boolean => {
    const read = new Set(state.read[id])
    return (
      sections > 0 && Array.from({ length: sections }, (_, at) => at).every((at) => read.has(at))
    )
  }

export const selectAnswers =
  (skill: SkillId) =>
  (state: ProgressState): readonly Answer[] =>
    state.answers[skill] ?? NO_ANSWERS

export const selectTrainerRecord =
  (key: RunKey) =>
  (state: ProgressState): TrainerRecord | undefined =>
    state.trainers[key]

export const selectLessonDone =
  (key: LessonKey) =>
  (state: ProgressState): boolean =>
    state.lessons[key] !== undefined

export const selectHolds =
  (key: ChordLessonKey) =>
  (state: ProgressState): number =>
    state.lessons[key] !== undefined ? CHORD_HOLDS : (state.holds[key] ?? 0)

export const selectHistory = (state: ProgressState): ProgressState['history'] => state.history

export const selectRun =
  (id: string) =>
  (state: ProgressState): ProgressState['history'][number] | undefined =>
    state.history.find((run) => run.id === id)

export const selectSongPlay = (pieceId: PieceId) => (state: ProgressState) => state.songs[pieceId]
