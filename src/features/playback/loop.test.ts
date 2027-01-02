import { expect, it } from 'vitest'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { readLoop } from './loop'

const blankSecondBar = tappedLine('C5@0 D5@8')

it.each([
  ['1-2', { first: 0, last: 1 }],
  ['2-3', { first: 1, last: 2 }],
  ['2-2', null],
  ['2-4', null],
] as const)('reads %s as a loop only where there is music to repeat', (param, loop) => {
  expect(readLoop(param, blankSecondBar)).toEqual(loop)
})
