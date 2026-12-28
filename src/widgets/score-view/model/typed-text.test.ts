import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import {
  typedBars,
  typedClef,
  typedInterval,
  typedMove,
  typedOctaveLine,
  typedRepeat,
  typedTuplet,
} from './typed-text'

it.each([
  ['3', { moves: false, steps: 2 }],
  ['-8', { moves: false, steps: -7 }],
  ['t -2', { moves: true, steps: -1 }],
  ['1', { moves: false, steps: 0 }],
  ['16', null],
])('reads the interval %s', (text, read) => {
  const typed = typedInterval(text)
  expect(typed && { ...typed, steps: typed.steps + 0 }).toEqual(read)
})

it.each([
  ['3', { count: 3, inPlaceOf: undefined }],
  ['5 : 4', { count: 5, inPlaceOf: 4 }],
  ['1', null],
])('reads the tuplet %s', (text, read) => {
  expect(typedTuplet(text)).toEqual(read)
})

it.each([
  ['1', TICKS_PER_BEAT],
  ['-1/2', -TICKS_PER_BEAT / 2],
  ['+1.5', TICKS_PER_BEAT * 1.5],
  ['0', null],
  ['1/0', null],
])('reads the move %s', (text, ticks) => {
  expect(typedMove(text)).toBe(ticks)
})

it.each([
  ['+4', { type: 'barsBy', count: 4 }],
  ['-2', { type: 'barsBy', count: -2 }],
  ['| :', { type: 'barMarks', choice: 'repeatStart' }],
  ['4', null],
])('reads the bars %s', (text, action) => {
  expect(typedBars(text)).toEqual(action)
})

it('reads names whatever their case, dots and spaces', () => {
  expect(typedRepeat('D.C. al Fine')).toBe('dc-fine')
  expect(typedClef('Treble 8vb')).toBe('treble-8vb')
  expect(typedOctaveLine('8VA')).toBe('8va')
  expect(typedClef('drum kit')).toBeUndefined()
})
