import { expect, it } from 'vitest'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { nextTurn, turnsIn, withTurn } from './hands-in-turn'

const SONG = tappedLine('C4@0 C3@0/lh D4@4 C3@8/lh')

it.each([
  ['the right hand, the left, then both', { first: 0, last: 2 }, ['rh', 'lh', 'both']],
  ['both at once where the left hand rests', { first: 1, last: 1 }, ['both']],
  ['both at once where the right hand rests', { first: 2, last: 2 }, ['both']],
] as const)('takes %s', (_, bars, turns) => {
  expect(turnsIn(SONG, bars)).toEqual(turns)
})

it('goes round again after both, and begins again from a hand that rests', () => {
  const turns = ['rh', 'lh', 'both'] as const
  expect(turns.map((hands) => nextTurn(turns, hands))).toEqual(['lh', 'both', 'rh'])
  expect(nextTurn(['both'], 'rh')).toBe('both')
})

it.each([
  ['another loop begins with the right hand', { loop: '1-1' as const }, 'rh'],
  ['a loop one hand rests in takes both', { loop: '2-2' as const }, 'both'],
  ['no loop ends it', { loop: undefined }, undefined],
  ['a hand chosen ends it', { hands: 'lh' as const }, undefined],
  ['a tempo leaves it', { tempo: 60 }, 'lh'],
])('%s', (_, change, turn) => {
  expect({ turns: 'lh', ...withTurn(change, 'lh', SONG) }.turns).toBe(turn)
})
