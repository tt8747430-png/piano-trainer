import { expect, it } from 'vitest'
import { exerciseChoice, type Exercise } from '@/entities/exercise'
import { note, noteParam } from '@/shared/lib/music'
import { keyPlace, nextKey } from './next-key'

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
  fields: { root: 'key' },
  own: {},
}

it.each([undefined, 'chromatic'] as const)(
  'counts the keys from the one the run began in',
  (order) => {
    const choice = exerciseChoice(exercise, { root: noteParam(note('E', -1)) })
    const second = nextKey(exercise, choice, order)
    const third = nextKey(exercise, { ...choice, root: second }, order)
    expect(keyPlace(choice.root, choice.root, order)).toBe(1)
    expect(keyPlace(second, choice.root, order)).toBe(2)
    expect(keyPlace(third, choice.root, order)).toBe(3)
  },
)
