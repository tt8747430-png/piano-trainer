import { expect, it } from 'vitest'
import { nextLevelAfter } from './next-level'

const LEVELS = ['first', 'second', 'third']
const run = (answered: number, accuracy: number, cards = false, review = false) => ({
  answered,
  accuracy,
  cards,
  review,
})

it.each([
  ['a good full run', run(10, 90), 'first', 'second'],
  ['a run ended early', run(6, 100), 'first', undefined],
  ['a weaker run', run(20, 85), 'first', undefined],
  ['a deck of cards', run(10, 100, true), 'first', undefined],
  ['a review of mistakes', run(10, 100, false, true), 'first', undefined],
  ['the last level', run(10, 100), 'third', undefined],
  ['a level of their own', run(10, 100), 'custom', undefined],
])('after %s', (_, summary, level, next) => {
  expect(nextLevelAfter(summary, LEVELS, level)).toBe(next)
})
