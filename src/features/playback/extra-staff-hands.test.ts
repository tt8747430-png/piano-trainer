import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type Piece } from '@/entities/piece'
import type { Hands } from '@piano/music'
import { initialPractice } from './practice-machine'

const SONG: Piece = {
  id: 'three-staves',
  kind: 'song',
  title: 'Three staves',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/4', lh: 'C3/4' },
  staves: [{ extra: { hand: 'rh', side: 'above', bars: [{ first: 0, last: 0 }] }, notes: 'E6/4' }],
}

describe('a note on an extra piano staff', () => {
  it.each<[Hands, readonly number[]]>([
    ['rh', [72, 88]],
    ['lh', [48]],
    ['both', [48, 72, 88]],
  ])('is practised with the hand the staff belongs to (%s)', (hands, keys) => {
    const performance = arrangePiece(SONG, ownChoice(SONG), catalogPatterns)
    expect(initialPractice(performance, 'wait', hands).expected).toEqual(keys)
  })
})
