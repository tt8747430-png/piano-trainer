import { expect, it } from 'vitest'
import { hiddenBars, type FromMemory } from './from-memory'

it.each<[FromMemory, number[]]>([
  ['some', [1, 3, 5, 7]],
  ['most', [1, 2, 3, 5, 6, 7]],
  ['all', [0, 1, 2, 3, 4, 5, 6, 7]],
])('hides %s of eight bars', (amount, bars) => {
  expect([...hiddenBars(8, amount, null)]).toEqual(bars)
})

it('shows the bar with a wrong note in it', () => {
  expect([...hiddenBars(4, 'all', 2)]).toEqual([0, 1, 3])
})
