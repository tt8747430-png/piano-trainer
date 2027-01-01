import { expect, it } from 'vitest'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { firstLoop, grownLoop, type LoopGrowth } from './growing-loop'

const BARS = 16

it.each<[LoopGrowth, [number, number], [number, number]]>([
  ['before', [15, 15], [14, 15]],
  ['before', [0, 15], [0, 15]],
  ['after', [4, 7], [4, 8]],
  ['after', [4, 15], [4, 15]],
])('grows a bar %s %o to %o', (growth, loop, grown) => {
  const [first, last] = grown
  expect(grownLoop({ first: loop[0], last: loop[1] }, growth, BARS)).toEqual({
    first,
    last,
  })
})

const SONG = tappedLine('C3@0/lh C4@4 D4@8 C3@12/lh')

it.each([
  ['before', 'both', 3],
  ['before', 'rh', 2],
  ['after', 'both', 0],
  ['after', 'rh', 1],
] as const)(
  'begins a loop growing by the bar %s for %s at a bar it plays in',
  (growth, hands, bar) => {
    expect(firstLoop(SONG, { hands, mine: null }, growth)).toEqual({ first: bar, last: bar })
  },
)
