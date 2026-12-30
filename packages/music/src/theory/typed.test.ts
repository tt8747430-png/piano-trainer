import { describe, expect, it } from 'vitest'
import { keySymbol } from './key'
import { parseTempoChange, parseTypedKey, parseTypedTime } from './typed'

describe('a typed time signature', () => {
  it('reads beats in brackets as the grouping of the meter they add up to', () => {
    expect(parseTypedTime('[2+2+3]/8')).toEqual({
      meter: '7/8',
      grouping: [2, 2, 3],
      symbol: false,
      pickup: 0,
    })
  })

  it('reads beats without brackets as an additive meter', () => {
    expect(parseTypedTime('2+2+3/8')).toEqual({ meter: '2+2+3/8', symbol: false, pickup: 0 })
  })
})

describe('a tempo change typed in words', () => {
  it.each([
    ['rit.', { expression: 'rit' }],
    ['Mosso', { expression: 'mosso' }],
    ['più mosso', { expression: 'mosso', qualifier: 'piu' }],
    ['piu lento', { expression: 'lento', qualifier: 'piu' }],
    ['meno mosso', { expression: 'mosso', qualifier: 'meno' }],
    ['Mosso non troppo', { expression: 'mosso', qualifier: 'non-troppo' }],
    ['poco rit.', { expression: 'poco-rit' }],
    ['Lento', null],
    ['meno rit.', null],
  ])('reads %s', (typed, change) => {
    expect(parseTempoChange(typed)).toEqual(change)
  })
})

describe('a key signature typed by its name', () => {
  it.each([
    ['D dorian', 'D dorian'],
    ['D Dorian', 'D dorian'],
    ['d DORIAN', 'D dorian'],
    ['Bb Mixolydian', 'B♭ mixolydian'],
    ['f sharp Phrygian', 'F# phrygian'],
    ['f#', 'F#m'],
    ['E flat major', 'E♭'],
    ['3b', 'E♭'],
    ['2# minor', 'Bm'],
    ['Cb', 'C♭'],
    ['open', 'open'],
  ])('%s is %s', (typed, key) => {
    const read = parseTypedKey(typed)
    expect(read && keySymbol(read)).toBe(key)
  })

  it.each(['G##', 'G#', 'Fb', 'D ionian', 'Gb locrian', 'H', ''])(
    '%s is no key a signature writes',
    (typed) => {
      expect(parseTypedKey(typed)).toBeNull()
    },
  )
})
