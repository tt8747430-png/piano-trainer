import { expect, it } from 'vitest'
import { loopFrom } from './loop-reach'

it.each([
  ['takes bar 1 along with the upbeat', 0, [1, 3, 3], { first: 0, last: 1 }],
  ['takes one bar after the upbeat', 1, [1, 3, 3], { first: 1, last: 1 }],
  ['takes one bar of a song with no upbeat', 0, [3, 3], { first: 0, last: 0 }],
])('%s', (_, from, beats, loop) => {
  expect(loopFrom(from, { bars: beats.map((each) => ({ beats: each })), meter: '3/4' })).toEqual(
    loop,
  )
})
