import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import {
  typedBars,
  typedClef,
  typedHold,
  typedInterval,
  typedMove,
  typedOctaveLine,
  typedOrnament,
  typedRepeat,
  typedTechnique,
  typedTuplet,
} from './typed-text'

it.each([
  ['3', { moves: false, steps: [2] }],
  ['3, 5', { moves: false, steps: [2, 4] }],
  ['t3,5', null],
  ['-8', { moves: false, steps: [-7] }],
  ['t -2', { moves: true, steps: [-1] }],
  ['1', { moves: false, steps: [0] }],
  ['16', null],
])('reads the interval %s', (text, read) => {
  expect(typedInterval(text)).toEqual(read)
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
  [':|:', { type: 'barMarks', choice: 'repeatBoth' }],
  ['|', { type: 'barMarks', choice: 'plain' }],
  ['single', { type: 'barMarks', choice: 'plain' }],
  ['|]', { type: 'barMarks', choice: 'final' }],
  ['dashed', { type: 'barMarks', choice: 'dashed' }],
  ['mid ||', { type: 'midBarline', barline: 'double' }],
  ['mid dashed', { type: 'midBarline', barline: 'dashed' }],
  ['mid :|', null],
  ['4', null],
])('reads the bars %s', (text, action) => {
  expect(typedBars(text)).toEqual(action)
})

it('reads names whatever their case, dots and spaces', () => {
  expect(typedRepeat('D.C. al Fine')).toMatchObject({ type: 'barMarks', choice: 'dc-fine' })
  expect(typedClef('Treble 8vb')).toBe('treble-8vb')
  expect(typedOctaveLine('8VA')).toBe('8va')
  expect(typedClef('drum kit')).toBeUndefined()
})

it.each([
  [typedRepeat, 'da capo al fine', 'D.C. al Fine'],
  [typedRepeat, 'dal segno', 'D.S.'],
  [typedClef, 'treble 8', 'treble 8vb'],
  [typedClef, 'bass 8', 'bass 8vb'],
  [typedOctaveLine, '8', '8va'],
  [typedOctaveLine, '8ba', '8vb'],
  [typedOrnament, 'arpeggio', 'arp'],
  [typedOrnament, 'glissando', 'gliss'],
  [typedOrnament, 'short trill', 'mordent'],
  [typedTechnique, 'u.c.', 'una corda'],
  [typedTechnique, 't.c.', 'tre corde'],
  [typedHold, 'comma', ','],
])('reads the other name of a sign: %o %s', (read, other, name) => {
  expect(read(name)).toBeDefined()
  expect(read(other)).toEqual(read(name))
})

it('reads an ending by its numbers, and a pair by its name', () => {
  expect(typedRepeat('1.-4.')).toEqual({ type: 'ending', ending: { ending: 1, endingTo: 4 } })
  expect(typedRepeat('5')).toEqual({ type: 'ending', ending: { ending: 5 } })
  expect(typedRepeat('Ending')).toEqual({ type: 'addEndings' })
  expect(typedRepeat('10')).toBeNull()
})
