import { expect, it } from 'vitest'
import { nextLineBar } from './next-line'

const played = (...bars: number[]) => bars.map((bar) => ({ bar }))
const line = { first: 4, last: 7 }

it.each([
  ['the line below', played(4, 5, 6, 7, 8), null, 8],
  ['a repeat back up', played(4, 5, 1, 2), null, 1],
  ['a repeat inside the line', played(4, 5, 4, 5, 8), null, 8],
  ['the end of the piece', played(4, 5, 6, 7), null, null],
  ['a loop from an earlier line', played(4, 5, 6, 7, 8), { first: 2, last: 6 }, 2],
  ['a loop inside the line', played(4, 5, 6, 7, 8), { first: 4, last: 6 }, null],
  ['a loop that goes on below', played(4, 5, 6, 7, 8), { first: 4, last: 9 }, 8],
])('next after this line: %s', (_, groups, loop, bar) => {
  expect(nextLineBar(groups, 0, loop, line)).toBe(bar)
})
