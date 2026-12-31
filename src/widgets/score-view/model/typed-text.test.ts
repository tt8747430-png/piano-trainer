import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import type { AddedInterval } from '@/features/edit-score'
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

const adds = (...intervals: readonly AddedInterval[]) => ({ type: 'interval', intervals })

it.each([
  ['3', adds({ steps: 2 })],
  ['3, 5', adds({ steps: 2 }, { steps: 4 })],
  ['-8', adds({ steps: -7 })],
  ['1', adds({ steps: 0 })],
  ['m3', adds({ steps: 2, semitones: 3 })],
  ['M3, p5', adds({ steps: 2, semitones: 4 }, { steps: 4, semitones: 7 })],
  ['-min6', adds({ steps: -5, semitones: -8 })],
  ['aug 4th', adds({ steps: 3, semitones: 6 })],
  ['M10', adds({ steps: 9, semitones: 16 })],
  [
    '-M2,m3 bottom',
    { ...adds({ steps: -1, semitones: -2 }, { steps: 2, semitones: 3 }), base: 'bottom' },
  ],
  ['t -2', { type: 'step', steps: -1 }],
  ['t-m3', { type: 'shift', steps: -2, semitones: -3 }],
  ['t C Eb', { type: 'shift', steps: 2, semitones: 3 }],
  ['tG-F', { type: 'shift', steps: -1, semitones: -2 }],
  ['t Gb to G', { type: 'shift', steps: 0, semitones: 1 }],
  ['t C Cb', { type: 'shift', steps: -7, semitones: -1 }],
  ['t3,5', null],
  ['p3', null],
  ['M5', null],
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
