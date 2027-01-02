import { expect, it } from 'vitest'
import { midi, note, SCALE_KINDS } from '@piano/music'
import { buildScale, intervalQuestion } from './draw'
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
  expect(whyAnswer(question)).toMatchObject({ number })
})

it.each(SCALE_KINDS)('the steps of %s fill an octave', (kind) => {
  const why = whyAnswer(buildScale(note('C'), kind, undefined))
  const steps = why?.kind === 'scale' ? why.steps : []
  expect(steps.reduce<number>((sum, step) => sum + step, 0)).toBe(12)
})
