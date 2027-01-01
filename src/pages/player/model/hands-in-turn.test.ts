import { expect, it } from 'vitest'
import { FIRST_TURN, nextTurn } from './hands-in-turn'

it('goes from the right hand to the left, to both, and round again', () => {
  expect([FIRST_TURN, nextTurn('rh'), nextTurn('lh'), nextTurn('both')]).toEqual([
    'rh',
    'lh',
    'both',
    'rh',
  ])
})
