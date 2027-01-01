import { expect, it } from 'vitest'
import { grownLoop, type LoopGrowth } from './growing-loop'

const BARS = 16

it.each<[LoopGrowth, [number, number] | null, [number, number]]>([
  ['before', null, [15, 15]],
  ['before', [15, 15], [14, 15]],
  ['before', [0, 15], [0, 15]],
  ['after', null, [0, 0]],
  ['after', [4, 7], [4, 8]],
  ['after', [4, 15], [4, 15]],
])('grows a bar %s %o to %o', (growth, loop, grown) => {
  const [first, last] = grown
  expect(grownLoop(loop && { first: loop[0], last: loop[1] }, growth, BARS)).toEqual({
    first,
    last,
  })
})
