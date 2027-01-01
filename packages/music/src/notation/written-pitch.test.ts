import { expect, it } from 'vitest'
import { C_MAJOR } from '../theory'
import { notate } from './notate'
import { writtenChords } from './written-pitch'

const duet = {
  key: C_MAJOR,
  meter: '4/4' as const,
  bars: [{ startTick: 0, beats: 4 }],
  chords: [],
  staves: [{ clef: 'treble' as const, transposition: 2 }, { clef: 'treble' as const }],
  notes: [],
}

const CHORDS = [
  { startTick: 0, symbol: 'C/E', capo: { symbol: 'B♭', place: 'above' as const } },
  { startTick: 1, symbol: 'Am7' },
]

it.each([
  ['a clarinet at written pitch', 'written', 'staff0', ['D/F#', 'Bm7'], 'C'],
  ['a clarinet at concert pitch', 'concert', 'staff0', ['C/E', 'Am7'], 'B♭'],
  ['a flute', 'written', 'staff1', ['C/E', 'Am7'], 'B♭'],
] as const)('names the chords over %s as its player reads them', (_, pitch, top, names, capo) => {
  const written = writtenChords(notate(duet, { pitch }), CHORDS, top)
  expect(written.map((chord) => chord.symbol)).toEqual(names)
  expect(written[0]?.capo?.symbol).toBe(capo)
})
