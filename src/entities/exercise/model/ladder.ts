import { keyParam, pitchClassOf } from '@piano/music'
import type { Exercise } from './exercise-schema'
import type { ExerciseChoice } from './choice'
import { usualRoot } from './resolve'

const TEMPO_LADDER = [60, 72, 84, 96, 108, 120, 132] as const

const rungOf = (tempo: number): number => TEMPO_LADDER.findLast((rung) => rung <= tempo) ?? tempo

export const rungAbove = (tempo: number): number =>
  TEMPO_LADDER.find((rung) => rung > tempo) ?? tempo

export const rungBelow = (tempo: number): number =>
  TEMPO_LADDER.findLast((rung) => rung < rungOf(tempo)) ?? Math.min(tempo, TEMPO_LADDER[0])

export const CLEAN_TO_CLIMB = 4

export function tempoKey(exercise: Exercise, choice: ExerciseChoice): string {
  const key = keyParam({
    tonic: usualRoot(exercise, pitchClassOf(choice.root), choice),
    minor: exercise.fields.tonality === true && choice.tonality === 'minor',
  })
  return `${exercise.fields.hanon ? `${exercise.id}:${choice.hanon}` : exercise.id}:${key}`
}
