import type { PieceId } from '@/entities/piece'
import type { SkillId } from '@/shared/lib/music'
import { CHORD_HOLDS, type ChordLessonKey, type LessonKey } from './lessons'
import { NO_ANSWERS } from './mastery'
import type { Answer, ProgressState, RunKey, TrainerRecord } from './types'
import type { StepId } from '@/entities/step'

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

export const selectAnswers =
  (skill: SkillId) =>
  (state: ProgressState): readonly Answer[] =>
    state.answers[skill] ?? NO_ANSWERS

export const selectTrainerRecord =
  (key: RunKey) =>
  (state: ProgressState): TrainerRecord | undefined =>
    state.trainers[key]

export function byLastOpened(practised: ProgressState['practised']): PieceId[] {
  return Object.entries(practised)
    .flatMap(([id, at]) => (at === undefined ? [] : [{ id, at: Date.parse(at) }]))
    .sort((a, b) => b.at - a.at)
    .map(({ id }) => id)
}

export const selectLessonDone =
  (key: LessonKey) =>
  (state: ProgressState): boolean =>
    state.lessons[key] !== undefined

export function lessonsDone(lessons: ProgressState['lessons'], keys: readonly LessonKey[]): number {
  return new Set(keys.filter((key) => lessons[key] !== undefined)).size
}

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
