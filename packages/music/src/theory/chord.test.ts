import { expect, it } from 'vitest'
import { bassRole, chordSymbol, withQuality } from './chord'
import { readChordEntry, NO_CHORD_ENTRY } from './chord-symbol'
import type { ChordQuality } from './chord-quality'

const read = (symbol: string) => {
  const chord = readChordEntry(symbol, undefined)
  if (!chord || chord === NO_CHORD_ENTRY) throw new Error(`not a chord: ${symbol}`)
  return chord
}

it.each([
  ['C', 'root'],
  ['C/E', '3rd'],
  ['Cmaj7/B', '7th'],
  ['Cmaj7/Bb', null],
  ['C/D', null],
])('%s has its bass on the %s', (symbol, role) => {
  expect(bassRole(read(symbol))).toBe(role)
})

it.each<[string, ChordQuality, string]>([
  ['C/E', 'min', 'Cm/Eb'],
  ['C/G', 'd7', 'C7/G'],
  ['C7/Bb', 'maj', 'C'],
  ['C/D', 'min', 'Cm/D'],
  ['C', 'min', 'Cm'],
])('%s made %s is %s', (symbol, quality, changed) => {
  expect(chordSymbol(withQuality(read(symbol), quality))).toBe(chordSymbol(read(changed)))
})
