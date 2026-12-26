import { describe, expect, it } from 'vitest'
import { exerciseChoice, type Exercise, type ExerciseChoice } from '@/entities/exercise'
import { exerciseParams, exercisePatch, type ExerciseSearch } from './exercise-search'

const SEARCH: ExerciseSearch = { mode: 'listen', speedTraining: false, hands: 'both' }

const text = { en: 'x', ru: 'x' }
const exercise: Exercise = {
  id: 'x',
  order: 1,
  drill: 'scale',
  group: 'x',
  stage: 'beginner',
  name: text,
  trains: text,
  how: text,
  tempo: 60,
  swing: 'straight',
  options: {},
  fields: { root: 'key', rhythm: true, handOctaves: true },
  own: {},
}

const reopened = (change: Partial<ExerciseChoice>) =>
  exerciseChoice(exercise, exerciseParams({ ...SEARCH, ...exercisePatch(exercise, change) }))

describe('an exercise’s setup in the address', () => {
  it('keeps the rhythm', () => {
    expect(reopened({ rhythm: 'dotted' }).rhythm).toBe('dotted')
  })

  it('keeps an octave for each hand', () => {
    expect(reopened({ rhOctave: 5, lhOctave: 2 })).toMatchObject({ rhOctave: 5, lhOctave: 2 })
  })

  it('leaves out what is the exercise’s own', () => {
    expect(exercisePatch(exercise, { rhythm: 'even' })).toEqual({ rhythm: undefined })
  })
})
