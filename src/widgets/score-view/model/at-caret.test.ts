import { expect, it } from 'vitest'
import { atCaret } from './at-caret'

const SPACE = 10

it.each([
  [100, true],
  [94, true],
  [118, true],
  [92, false],
  [121, false],
])('aims at a caret drawn at 100 from %i: %s', (x, aimed) => {
  expect(atCaret(x, 100, SPACE)).toBe(aimed)
})

it('aims at no caret where none takes notes', () => {
  expect(atCaret(100, null, SPACE)).toBe(false)
})
