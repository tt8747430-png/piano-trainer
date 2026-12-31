import { chordSymbol, OPEN_KEY, parseChordSymbol, parseKey } from '@piano/music'
import { expect, it } from 'vitest'
import { capoChord } from './capo'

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
