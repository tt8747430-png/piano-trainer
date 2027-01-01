import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { timeChoice } from './time-choice'

const was = { meter: '4/4', symbol: false, pickup: 1 } as const

it.each([
  ['the time is hidden', { ...was, hidden: true }, undefined],
  ['another time is chosen', { ...was, meter: '3/4' }, undefined],
  ['two beats are chosen', { ...was, pickup: 2 }, 2 * TICKS_PER_BEAT],
  ['no pick-up is chosen', { ...was, pickup: 0 }, 4 * TICKS_PER_BEAT],
] as const)('changes the pick-up only by itself: %s', (_, time, pickup) => {
  expect(timeChoice(was, time).pickup).toBe(pickup)
})
