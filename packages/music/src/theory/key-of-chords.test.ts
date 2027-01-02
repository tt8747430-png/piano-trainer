import { describe, expect, it } from 'vitest'
import { keySymbol } from './key'
import { keyRegions, keysOfChords } from './key-of-chords'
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

describe('the keys a chart moves through', () => {
  const regions = (chords: string) =>
    keyRegions(chordsNamed(chords)).map(({ key, from, to }) => `${keySymbol(key)} ${from}-${to}`)

  it('finds where a chart moves to a new key: C F G C, then D A7 D G D', () => {
    expect(regions('C F G C D A7 D G D')).toEqual(['C 0-4', 'D 4-9'])
  })

  it('stays in one key through an applied dominant: C A7 Dm G7 C', () => {
    expect(regions('C A7 Dm G7 C')).toEqual(['C 0-5'])
  })

  it('reads a key that only returns as one key: C F G C', () => {
    expect(regions('C F G C')).toEqual(['C 0-4'])
  })

  it('stays in the mode a whole chart holds to: Dm Em F G Dm is D Dorian throughout', () => {
    expect(regions('Dm Em F G Dm')).toEqual(['D dorian 0-5'])
  })
})

describe('a modal chart', () => {
  it('reads the mode its first and last chord name: G F C G is G Mixolydian, Dm G Dm is D Dorian', () => {
    expect(keysOf('G F C G')[0]).toBe('G mixolydian')
    expect(keysOf('Dm G Dm')[0]).toBe('D dorian')
    expect(keysOf('Em F Em')[0]).toBe('E phrygian')
  })

  it('keeps a plain major or minor chart as it is', () => {
    expect(keysOf('C F G C')[0]).toBe('C')
    expect(keysOf('Am Dm E7 Am')[0]).toBe('Am')
  })
})

describe('a blues', () => {
  it.each([
    ['C7 F7 C7 G7 F7 C7', 'C'],
    ['G7 C7 G7 D7 C7 G7 D7', 'G'],
    ['F7 Bb7 B°7 F7 D7 Gm7 C7 F7', 'F'],
    ['E A7 E E7 A7 E B7 A7 E', 'E'],
  ])('%s is in the key of its I7, %s, from end to end', (chords, key) => {
    expect(keysOf(chords)[0]).toBe(key)
    expect(keyRegions(chordsNamed(chords)).map((region) => keySymbol(region.key))).toEqual([key])
  })

  it('is not heard in a chain of dominants that ends elsewhere: D7 G7 C A7 D7 G7 C is in C', () => {
    expect(keysOf('D7 G7 C A7 D7 G7 C')[0]).toBe('C')
  })
})
