import { expect, it } from 'vitest'
import { midi, note } from '@piano/music'
import { intervalQuestion } from './draw'
import { whyAnswer } from './why'

it.each([
  ['M3', 3],
  ['P8', 8],
  ['M10', 10],
  ['P15', 15],
] as const)('counts the letter names a %s spans', (interval, number) => {
  const question = {
    mode: 'build-interval',
    ...intervalQuestion(interval, midi(60), note('C'), 'up'),
  } as const
  expect(whyAnswer(question).values).toMatchObject({ number })
})
