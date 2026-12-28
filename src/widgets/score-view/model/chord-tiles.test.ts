import { expect, it } from 'vitest'
import { chordTiles } from './chord-tiles'

it.each([
  ['one chord fills the bar', [['C'], [], [], []], [[0, 4, 'C']]],
  [
    'each chord lasts until the next',
    [['C'], [], ['G'], ['F']],
    [
      [0, 2, 'C'],
      [2, 1, 'G'],
      [3, 1, 'F'],
    ],
  ],
  [
    'a chord held over the barline leaves its beats unnamed',
    [[], ['G'], []],
    [
      [0, 1, ''],
      [1, 2, 'G'],
    ],
  ],
])('%s', (_, cells, tiles) => {
  expect(chordTiles(cells).map(({ from, beats, chords }) => [from, beats, chords.join()])).toEqual(
    tiles,
  )
})
