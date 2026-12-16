import { describe, expect, it } from 'vitest'
import { EXERCISES } from '../content/catalog'
import { parseExercise, parseExerciseDraft } from './exercise-schema'

const asRow = (value: unknown): unknown => JSON.parse(JSON.stringify(value))

const text = (en: string, ru = en) => ({ en, ru })

const exercise = (fields: object = {}) => ({
  id: 'scale',
  drill: 'scale',
  group: 'scales',
  stage: 'beginner',
  name: text('Scale', 'Гамма'),
  trains: text('Any scale', 'Любая гамма'),
  how: text('Up and down', 'Вверх и вниз'),
  options: {},
  fields: { root: 'scale' },
  own: {},
  tempo: 80,
  swing: 'straight',
  ...fields,
})

describe('parseExercise', () => {
  it.each(EXERCISES.map((each) => [each.id, asRow(each)] as const))(
    'reads the built-in exercise %s as it is written',
    (id, row) => {
      expect(parseExercise(id, row)).toStrictEqual({ ok: true, value: row })
    },
  )

  it('reads an exercise whose id is not its drill', () => {
    const row = exercise({ id: 'warm-up' })
    expect(parseExercise('warm-up', row)).toStrictEqual({ ok: true, value: row })
  })

  it.each([
    ['another exercise', 'id', exercise({ id: 'thirds' })],
    ['a drill the engine does not play', 'drill', exercise({ drill: 'trills' })],
    ['a group of no known kind', 'group', exercise({ group: 'etudes' })],
    ['a stage of no known kind', 'stage', exercise({ stage: 'master' })],
    ['a root of no known kind', 'fields.root', exercise({ fields: { root: 'bass' } })],
    [
      'a scale kind the engine does not know',
      'fields.kind.0',
      exercise({ fields: { root: 'scale', kind: ['hexatonic'] } }),
    ],
    ['an own choice out of range', 'own.octaves', exercise({ own: { octaves: 9 } })],
    ['a Hanon number that does not exist', 'own.hanon', exercise({ own: { hanon: 21 } })],
    ['a tempo of no beats', 'tempo', exercise({ tempo: 0 })],
    ['a swing of no known kind', 'swing', exercise({ swing: 'shuffle' })],
    ['too few numbers described', 'numbers', exercise({ numbers: [text('One')] })],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseExercise('scale', row)).toMatchObject({ ok: false, field })
    expect(parseExerciseDraft('scale', row)).toMatchObject({ ok: false, field })
  })

  it('takes a draft still to be translated, and refuses it for publishing', () => {
    const draft = exercise({ how: { en: 'Up and down', ru: '' } })
    expect(parseExerciseDraft('scale', draft)).toStrictEqual({ ok: true, value: draft })
    expect(parseExercise('scale', draft)).toMatchObject({ ok: false, field: 'how.ru' })
  })
})
