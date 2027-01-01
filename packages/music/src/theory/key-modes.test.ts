import { describe, expect, it } from 'vitest'
import { parseChordSymbol } from './chord-symbol'
import {
  keyAndMode,
  keyFromParam,
  keySignature,
  keySymbol,
  parseKey,
  signatureKey,
  transposedKey,
  withoutMode,
} from './key'
import { note } from './note'
import { keyShown } from './key-shown'
import { findNumerals, numeralReadings } from './numeral-find'
import { numeralChord, numeralOf, numeralsParam, parseNumerals } from './numerals'
import { keyScale } from './scale'

describe('keys in the church modes', () => {
  it('keeps D as the tonic of a Dorian key with no sharps or flats', () => {
    const dorian = signatureKey(0, false, 'dorian')
    expect(dorian).toEqual({ tonic: note('D'), minor: true, mode: 'dorian' })
    expect(keySignature(dorian)).toBe(0)
    expect(keyScale(dorian)).toBe('dorian')
  })

  it('writes each mode with its own signature', () => {
    expect(keySignature({ tonic: note('G'), minor: false, mode: 'mixolydian' })).toBe(0)
    expect(keySignature({ tonic: note('F'), minor: false, mode: 'lydian' })).toBe(0)
    expect(keySignature({ tonic: note('E'), minor: true, mode: 'phrygian' })).toBe(0)
    expect(keySignature({ tonic: note('B'), minor: true, mode: 'locrian' })).toBe(0)
    expect(keySignature({ tonic: note('A'), minor: true, mode: 'dorian' })).toBe(1)
  })

  it('reads and writes "D dorian", and keeps the mode when transposed', () => {
    const key = parseKey('D dorian')
    expect(key && keySymbol(key)).toBe('D dorian')
    expect(key && keySymbol(transposedKey(key, 2))).toBe('E dorian')
    expect(parseKey('D ionian')).toBeNull()
  })
})

describe('a modal key on screen', () => {
  it('names the mode in the learner’s language', () => {
    const key = parseKey('Bb dorian')
    expect(key && keyShown(key, 'en')).toBe('B♭ Dorian')
    expect(key && keyShown(key, 'ru')).toBe('B♭ дорийский')
  })
})

it.each([
  ['G mixolydian', 'F'],
  ['D dorian', 'G'],
  ['E phrygian', 'F'],
  ['F lydian', 'G'],
])('a chord of a song in %s stays %s when its numeral is opened from a link', (text, symbol) => {
  const key = parseKey(text)
  const chord = parseChordSymbol(symbol)
  if (!key || !chord) throw new Error(text)
  const link = keyAndMode(key)
  const numeral = numeralOf(chord, withoutMode(key))
  if (!numeral) throw new Error(symbol)
  const [read] = parseNumerals(numeralsParam([numeral])) ?? []
  if (!read) throw new Error(symbol)
  expect(numeralChord(read, keyFromParam(link.key), 'triads', link.mode).root).toEqual(chord.root)
})

it('finds a Mixolydian line in a song written in that mode, as in one written in major', () => {
  const chords = ['G', 'F', 'G'].map(parseChordSymbol).filter((chord) => chord !== null)
  const line = parseNumerals('I-bVII-I') ?? []
  for (const text of ['G mixolydian', 'G']) {
    const key = parseKey(text)
    if (!key) throw new Error(text)
    expect(findNumerals(numeralReadings(chords, key), line, key)).toEqual([{ first: 0, last: 2 }])
  }
})
