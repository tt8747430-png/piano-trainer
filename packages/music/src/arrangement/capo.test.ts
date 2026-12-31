import { chordSymbol, OPEN_KEY, parseChordSymbol, parseKey } from '@piano/music'
import { expect, it } from 'vitest'
import { capoChord, withCapo } from './capo'

it.each([
  ['Am7', 'C', 2, 'Gm7'],
  ['Bb', 'F', 3, 'G'],
  ['F/A', 'F', 1, 'E/G#'],
  ['Eb', 'Eb', 1, 'D'],
  ['F#m', 'A', 2, 'Em'],
])('%s in %s is played as a capo chord at fret %i: %s', (sounds, key, fret, played) => {
  const chord = parseChordSymbol(sounds)
  const written = parseKey(key)
  if (!chord || !written) throw new Error('unreadable')
  expect(chordSymbol(capoChord(chord, written, fret))).toBe(played)
})

it('finds the capo chord in music without a key too', () => {
  const chord = parseChordSymbol('D')
  if (!chord) throw new Error('unreadable')
  expect(chordSymbol(capoChord(chord, OPEN_KEY, 2))).toBe('C')
})

it('writes the capo chord of the key in force, and none for words it cannot read', () => {
  const [C, A] = ['C', 'A'].map((key) => parseKey(key))
  if (!C || !A) throw new Error('unreadable')
  const music = { key: C, bars: [{ startTick: 0 }, { startTick: 10, key: A }] }
  const chords = [
    { startTick: 0, symbol: 'F' },
    { startTick: 5, symbol: '???' },
    { startTick: 10, symbol: 'F#m' },
  ]
  const written = withCapo(chords, music, { fret: 2, place: 'below' })
  expect(written.map(({ capo }) => capo?.symbol)).toEqual(['E♭', undefined, 'Em'])
  expect(withCapo(chords, music, undefined)).toBe(chords)
})
