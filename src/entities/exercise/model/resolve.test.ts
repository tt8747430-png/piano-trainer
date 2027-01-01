import { describe, expect, it } from 'vitest'
import { note, noteParam, type SpelledNote } from '@piano/music'
import type { Exercise } from './exercise-schema'
import { tempoKey } from './ladder'
import { exerciseChoice, type ExerciseParams } from './resolve'

const text = { en: 'x', ru: 'x' }
const exerciseIn = (root: Exercise['fields']['root']): Exercise => ({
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
  fields: { root, tonality: true, kind: ['major', 'natural'], quality: true },
  own: {},
})

const rootOf = (
  field: Exercise['fields']['root'],
  root: SpelledNote,
  params: Omit<ExerciseParams, 'root'> = {},
) => exerciseChoice(exerciseIn(field), { ...params, root: noteParam(root) }).root

const D_FLAT = note('D', -1)
const C_SHARP = note('C', 1)
const G_FLAT = note('G', -1)
const F_SHARP = note('F', 1)

describe('the name of an exercise’s key', () => {
  it.each([G_FLAT, F_SHARP, C_SHARP, D_FLAT, note('C', -1), note('B')])(
    'stays as chosen in major: %o',
    (root) => {
      expect(rootOf('key', root)).toEqual(root)
      expect(rootOf('scale', root)).toEqual(root)
      expect(rootOf('chord', root)).toEqual(root)
    },
  )

  it('takes the usual name where no signature writes the chosen one', () => {
    expect(rootOf('key', D_FLAT, { tonality: 'minor' })).toEqual(C_SHARP)
    expect(rootOf('scale', D_FLAT, { kind: 'natural' })).toEqual(C_SHARP)
    expect(rootOf('chord', D_FLAT, { quality: 'min' })).toEqual(C_SHARP)
    expect(rootOf('key', note('G', 1))).toEqual(note('A', -1))
  })

  it('shares one saved tempo between both names of a key', () => {
    const exercise = exerciseIn('key')
    const tempoOf = (root: SpelledNote) =>
      tempoKey(exercise, exerciseChoice(exercise, { root: noteParam(root) }))
    expect(tempoOf(G_FLAT)).toBe(tempoOf(F_SHARP))
    expect(tempoOf(C_SHARP)).toBe(tempoOf(D_FLAT))
  })

  it('keeps a tempo of its own for each scale and chord, the usual one under the key alone', () => {
    const tempoOf = (root: 'scale' | 'chord', params: ExerciseParams) => {
      const exercise = exerciseIn(root)
      return tempoKey(exercise, exerciseChoice(exercise, params))
    }
    const [scale, chord] = [tempoOf('scale', {}), tempoOf('chord', {})]
    expect(scale).toMatch(/^[a-z-]+:C$/)
    expect(tempoOf('scale', { kind: 'natural' })).toBe(scale.replace(':', ':natural:'))
    expect(tempoOf('chord', { quality: 'hd' })).toBe(chord.replace(':', ':hd:'))
  })
})
