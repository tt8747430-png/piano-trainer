import { expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type Piece } from '@/entities/piece'
import { playedBeatCells } from '@/features/playback'
import { stripNames } from './strip-names'

const named = (line: string, bars: number) => {
  const piece: Piece = {
    id: 'late',
    kind: 'song',
    title: 'Late',
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: [`{verse} ${line}`],
    hands: { rh: Array.from({ length: bars }, () => 'C5/4').join(' | ') },
  }
  const performance = arrangePiece(piece, ownChoice(piece), catalogPatterns)
  return stripNames(performance, playedBeatCells(performance)).map((cells) =>
    cells.map(({ symbols, rest }) => (rest ? 'rest' : symbols.join(' '))),
  )
}

it.each([
  [
    'a chord that holds over bars is named once',
    'C C',
    [
      ['C', '', '', ''],
      ['', '', '', ''],
    ],
  ],
  [
    'silence has one rest where it begins',
    'C _ _',
    [
      ['C', '', '', ''],
      ['rest', '', '', ''],
      ['', '', '', ''],
    ],
  ],
  ['a bar silent up to its first chord begins with a rest', '_@2-G@2', [['rest', '', 'G', '']]],
  [
    'the same chord is named again after silence',
    'C _@2-C@2',
    [
      ['C', '', '', ''],
      ['rest', '', 'C', ''],
    ],
  ],
])('%s', (_rule, line, expected) => {
  expect(named(line, expected.length)).toEqual(expected)
})
