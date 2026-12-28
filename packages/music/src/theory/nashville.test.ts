import { describe, expect, it } from 'vitest'
import { parseChordSymbol } from './chord-symbol'
import { nashvilleNumber, printedNashville, readNashville } from './nashville'
import { keyNamed } from './testing'

describe('the Nashville number of a chord counts along the major scale, in a minor key along its relative major', () => {
  it.each([
    ['C F G Am', 'C', '1 4 5 6m'],
    ['Bb Eb Ab', 'C', '♭7 ♭3 ♭6'],
    ['F#m7b5 C#°7', 'C', '♯4m7♭5 ♯1°7'],
    ['Am C F G E7', 'Am', '6m 1 4 5 37'],
    ['Cm Ab Eb Bb', 'Cm', '6m 4 1 5'],
    ['C#m A E B', 'C#m', '6m 4 1 5'],
    ['Dm G Dm C', 'D dorian', '6m 2 6m 5'],
    ['G F C', 'G mixolydian', '1 ♭7 4'],
    ['C/E G/B D/F#', 'C', '1/3 5/7 2/♯4'],
    ['Am/G F/A', 'Am', '6m/5 4/6'],
    ['F6/9 F6/9/C', 'C', '46/9 46(9)/1'],
    ['D/C7 D/Cmaj', 'C', '2/17 2/1maj'],
    ['Bbb', 'C', '♭♭7'],
  ])('%s in %s: %s', (chords, key, numbers) => {
    const named = chords
      .split(' ')
      .map((symbol) => nashvilleNumber(parseChordSymbol(symbol), keyNamed(key)))
    expect(named.join(' ')).toBe(numbers)
    expect(named.map(readNashville)).toEqual(named)
  })
})

it.each([
  ['Cmaj7', 'C', '1maj⁷'],
  ['Bm7b5', 'C', '7m⁷♭⁵'],
  ['G7#9', 'C', '5⁷♯⁹'],
  ['E7/G#', 'Am', '3⁷/♯5'],
  ['D/C7', 'C', '2/1⁷'],
])(
  'raises the figures after the number, never the number: %s in %s is %s',
  (symbol, key, printed) => {
    expect(printedNashville(parseChordSymbol(symbol), keyNamed(key))).toBe(printed)
  },
)

describe('a typed or saved Nashville number', () => {
  it.each([
    ['b3', '♭3'],
    ['#4m7b5', '♯4m7b5'],
    [' 5/7 ', '5/7'],
    ['3', '3'],
    ['1/b7', '1/♭7'],
  ])('%j reads as %s', (typed, read) => {
    expect(readNashville(typed)).toBe(read)
  })

  it.each(['8', '0', '5y', 'IV', '1/8', '4 bars', '2/2/2'])(
    '%j is no Nashville number',
    (typed) => {
      expect(readNashville(typed)).toBeNull()
    },
  )
})
