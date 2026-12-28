import { expect, it } from 'vitest'
import { nextLineBar } from './next-line'

const line = { first: 4, last: 7 }

it.each([
  ['the line below', [4, 5, 6, 7, 8], null, 8],
  ['a repeat back up', [4, 5, 1, 2], null, 1],
  ['a repeat inside the line', [4, 5, 4, 5, 8], null, 8],
  ['the end of the piece', [4, 5, 6, 7], null, null],
  ['a loop from an earlier line', [4, 5, 6, 7, 8], { first: 2, last: 6 }, 2],
  ['a loop inside the line', [4, 5, 6, 7, 8], { first: 4, last: 6 }, null],
  ['a loop that goes on below', [4, 5, 6, 7, 8], { first: 4, last: 9 }, 8],
])('next after this line: %s', (_, ahead, loop, bar) => {
  expect(nextLineBar(ahead, loop, line)).toBe(bar)
})
