import { expect, it } from 'vitest'
import { note, noteName, type ScaleKind, type SpelledNote } from '@piano/music'
import type { Exercise, ExerciseDrill } from '@/entities/exercise'
import { exerciseOpening } from './exercise-opening'

const text = { en: 'x', ru: 'x' }
const exerciseOf = (drill: ExerciseDrill, kind: ScaleKind): Exercise => ({
  id: 'x',
  order: 1,
  drill,
  group: 'scales',
  stage: 'beginner',
  name: text,
  trains: text,
  how: text,
  tempo: 60,
  swing: 'straight',
  options: {},
  fields: { root: 'scale', kind: [kind] },
  own: {},
})

it.each<[ExerciseDrill, SpelledNote, ScaleKind, string]>([
  ['scale', note('A'), 'natural', 'A B C D E F G A …'],
  ['thirds', note('C'), 'major', 'C E · D F · E G …'],
  ['thirds', note('C'), 'chromatic', 'C E♭ · D♭ E · D F …'],
  ['sixths', note('C'), 'pent', 'C A · D C · C D …'],
  ['groups', note('C'), 'major', 'C D E F · D E F G …'],
  ['contrary', note('C'), 'major', 'C C · D B · E A …'],
  ['contrary', note('A'), 'melodic', 'A A · B G · C F …'],
])('begins %s as the exercise does, %s %s', (drill, root, kind, line) => {
  expect(exerciseOpening(exerciseOf(drill, kind), root, kind, noteName)).toBe(line)
})
