import { describe, expect, it } from 'vitest'
import type { PieceMusic } from '@/entities/piece'
import { movementCredits } from './export-graphics'

const music: PieceMusic = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C'] }

describe('a later movement’s heading', () => {
  it('names the movement’s own composer, lyricist and arranger, as Dorico’s flow headings do', () => {
    expect(
      movementCredits({ ...music, header: { composer: 'J. S. Bach', lyricist: 'Picander' } }),
    ).toEqual({
      words: ['Picander'],
      music: ['J. S. Bach'],
      arranger: '',
    })
    expect(movementCredits(music)).toBeUndefined()
  })
})
