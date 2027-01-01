import { OPEN_KEY, parseKey, type Key } from '@piano/music'
import { expect, it } from 'vitest'
import { withCapo } from './capo'

const capoSymbol = (symbol: string, key: Key, fret: number): string | undefined =>
  withCapo([{ startTick: 0, symbol }], { key, bars: [] }, { fret, place: 'below' })[0]?.capo?.symbol

it.each([
  ['Am7', 'C', 2, 'Gm7'],
  ['Bb', 'F', 3, 'G'],
  ['F/A', 'F', 1, 'E/G#'],
  ['Eb', 'Eb', 1, 'D'],
  ['F#m', 'A', 2, 'Em'],
])('%s in %s is played as a capo chord at fret %i: %s', (sounds, key, fret, played) => {
  const written = parseKey(key)
  if (!written) throw new Error('unreadable')
  expect(capoSymbol(sounds, written, fret)).toBe(played)
})

it('finds the capo chord in music without a key too', () => {
  expect(capoSymbol('D', OPEN_KEY, 2)).toBe('C')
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

it('goes back to the song’s own key when a bar names no other', () => {
  const [C, D] = ['C', 'D'].map((key) => parseKey(key))
  if (!C || !D) throw new Error('unreadable')
  const music = { key: C, bars: [{ startTick: 0 }, { startTick: 10, key: D }, { startTick: 20 }] }
  const chords = [0, 10, 20].map((startTick) => ({ startTick, symbol: 'G' }))
  const written = withCapo(chords, music, { fret: 1, place: 'below' })
  expect(written[2]?.capo?.symbol).toBe(written[0]?.capo?.symbol)
})
