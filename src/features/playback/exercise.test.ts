import { describe, expect, it } from 'vitest'
import { exerciseChoice, type Exercise, type ExerciseDrill } from '@/entities/exercise'
import { noteParam, sameNote, signatureKey } from '@/shared/lib/music'
import { arrangeExercise } from './exercise'

const text = { en: 'x', ru: 'x' }
const exerciseOf = (drill: ExerciseDrill, root: Exercise['fields']['root']): Exercise => ({
  id: 'x',
  order: 1,
  drill,
  group: 'x',
  stage: 'beginner',
  name: text,
  trains: text,
  how: text,
  tempo: 60,
  swing: 'straight',
  options: {},
  fields: { root, tonality: true, kind: ['major', 'natural'], quality: true },
  own: {},
})

const EVERY_MAJOR = Array.from({ length: 15 }, (_, i) => signatureKey(i - 7, false).tonic)

const IN_ITS_KEY = [
  ['scale', 'scale'],
  ['thirds', 'scale'],
  ['groups', 'scale'],
  ['contrary', 'scale'],
  ['scale-routine', 'scale'],
  ['arpeggio', 'chord'],
  ['inversions', 'chord'],
  ['sixth-diminished', 'key'],
  ['sixth-diminished-chords', 'key'],
  ['from-third', 'key'],
  ['drop-two', 'key'],
  ['five-finger', 'key'],
] as const satisfies readonly (readonly [ExerciseDrill, Exercise['fields']['root']])[]

describe('an exercise’s key signature', () => {
  it.each(IN_ITS_KEY)('is the one of the key chosen: %s', (drill, field) => {
    const exercise = exerciseOf(drill, field)
    const others = EVERY_MAJOR.filter((root) => {
      const choice = exerciseChoice(exercise, { root: noteParam(root) })
      return !sameNote(arrangeExercise(drill, choice).key.tonic, root)
    })
    expect(others).toEqual([])
  })
})
