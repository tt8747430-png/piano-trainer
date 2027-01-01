import { expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { printedChords } from './printed-chords'

const SONG: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F/A'],
  staves: [{ clef: 'treble', transposition: 2, notes: 'C5/4 | F5/4' }],
}
const performance = arrangePiece(SONG, ownChoice(SONG), catalogPatterns)

it('names and spells the chords as the top staff of the printed part reads them', () => {
  const chords = printedChords(performance, { staves: ['staff0'], pitch: 'written' })
  expect(chords.map(({ symbol }) => symbol)).toEqual(['D', 'G/B'])
  expect(chords[0]?.tones.map(({ pitchClass }) => pitchClass)).toEqual([2, 6, 9])
})

it.each([
  ['at concert pitch', { pitch: 'concert' as const }, ['C', 'F/A']],
  ['in a part without chord symbols', { staves: ['staff0' as const], chords: false }, []],
])('keeps to what is printed %s', (_, laidOut, symbols) => {
  expect(printedChords(performance, laidOut).map(({ symbol }) => symbol)).toEqual(symbols)
})
