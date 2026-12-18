import { describe, expect, it } from 'vitest'
import { keySymbol } from './key'
import { keysOfChords } from './key-of-chords'
import { chordsNamed } from './testing'

const keysOf = (chords: string) =>
  keysOfChords(chordsNamed(chords))
    .slice(0, 3)
    .map((reading) => keySymbol(reading.key))

describe('the key from chords, golden table', () => {
  it.each([
    ['C F G C', ['C', 'F', 'Am']],
    ['C F G7 C', ['C', 'F', 'Am']],
    ['G C D7 G', ['G', 'C', 'Am']],
    ['F Bb C7 F', ['F', 'B♭', 'Dm']],
    ['Am Dm E7 Am', ['Am', 'Dm', 'C']],
    ['Em Am B7 Em', ['Em', 'Am', 'C']],
    ['Dm G7 C', ['C', 'Dm', 'Am']],
    ['C Am F G', ['C', 'Am', 'G']],
  ])('%s reads %j', (chords, keys) => {
    expect(keysOf(chords)).toEqual(keys)
  })
})

describe('the key from chords, known gaps', () => {
  it.fails('finds the key a chart moves to: C F G C D A7 D G D ends in D', () => {
    expect(keysOf('C F G C D A7 D G D')[0]).toBe('D')
  })
})
