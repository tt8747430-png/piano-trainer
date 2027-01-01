import { expect, it } from 'vitest'
import { keyFor, keyProblem } from './switch-key'

it.each([
  ['Ноты с листа', 'empty'],
  ['7th chords', 'invalid'],
  ['Error reports', 'taken'],
  ['Duets', null],
])('the key made from “%s” is %s', (name, problem) => {
  expect(keyProblem(keyFor(name), ['error-reports'])).toBe(problem)
})
