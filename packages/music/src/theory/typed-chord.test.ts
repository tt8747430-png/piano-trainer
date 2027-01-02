import { describe, expect, it } from 'vitest'
import { chordSymbol } from './chord'
import {
  CHORD_PRINT,
  namedRoots,
  printedParts,
  readChordEntry,
  rootsInCapitals,
  typedChord,
  type ChordRoots,
} from './chord-symbol'

const read = (typed: string, roots?: ChordRoots) => {
  const chord = readChordEntry(typedChord(typed, roots), undefined)
  return chord && typeof chord !== 'string' ? chordSymbol(chord) : chord
}

const printed = (symbol: string, roots: ChordRoots) => {
  const parts = printedParts(symbol, { ...CHORD_PRINT, roots })
  return `${parts.root}${parts.letters}${parts.raised}${parts.bass}`
}

describe('a chord typed as Dorico reads it', () => {
  it.each([
    ['h7', 'B7'],
    ['Fism7', 'F#m7'],
    ['des', 'D♭'],
    ['Es', 'E♭'],
    ['Esus4', 'Esus4'],
    ['Asus4', 'Asus4'],
    ['Assus4', 'A♭sus4'],
    ['As/Es', 'A♭/E♭'],
    ['B', 'B'],
    ['Bb', 'B♭'],
  ])('reads a German root with English names on the page: %s is %s', (typed, symbol) => {
    expect(read(typed)).toBe(symbol)
  })

  it.each([
    ['B7', 'B♭7'],
    ['Bb7', 'B♭7'],
    ['b/d', 'B♭/D'],
    ['H7/Dis', 'B7/D#'],
    ['G/H', 'G/B'],
    ['C|B', 'C/B♭maj'],
  ])('reads B as B flat with German names on the page: %s is %s', (typed, symbol) => {
    expect(read(typed, 'german')).toBe(symbol)
  })

  it.each([
    ['Cmaj7|D', 'Cmaj7/Dmaj'],
    ['cmaj7;d', 'Cmaj7/Dmaj'],
    ['D|C7', 'D/C7'],
    ['Cm,Eb', 'Cm/E♭'],
    ['none', 'noChord'],
  ])('reads a chord over a chord, a bass after a comma and no chord: %s is %s', (typed, symbol) => {
    expect(read(typed)).toBe(symbol)
  })
})

it.each([
  ['C add9', 'Cadd9'],
  ['eb dim', 'E♭°'],
  ['c aug', 'C+'],
  ['c7 b9', 'C7♭9'],
  ['C dom7', 'C7'],
  ['am7 / g', 'Am7/G'],
])('reads the quality typed after a space: %s is %s', (typed, symbol) => {
  expect(read(typed)).toBe(symbol)
})

it.each([
  ['c dim', 'C dim'],
  ['c b9', 'C B9'],
  ['d a g', 'D A G'],
])('capitalises the roots of a line and not its words: %s', (typed, capitals) => {
  expect(rootsInCapitals(typed)).toBe(capitals)
})

it('leaves a comma inside brackets alone', () => {
  expect(typedChord('c7(b9,b13)')).toBe('C7(b9,b13)')
})

describe('German root names on the page', () => {
  it.each([
    ['B7', 'H7'],
    ['Bb7', 'B7'],
    ['G/B', 'G/H'],
    ['Eb/Bb', 'E♭/B'],
    ['C/Bbmaj7', 'C/Bmaj7'],
    ['F#m', 'F♯m'],
  ])('prints %s as %s', (symbol, shown) => {
    expect(printed(symbol, 'german')).toBe(shown)
    expect(printed(symbol, 'letters')).toBe(printed(symbol, CHORD_PRINT.roots))
  })

  it('names a written chord so that typing the name writes the same chord', () => {
    for (const symbol of ['B', 'B♭', 'B♭m7/F', 'G/B♭', 'B/D#', 'D/B♭maj'])
      expect(read(namedRoots(symbol, 'german'), 'german')).toBe(symbol)
  })
})
