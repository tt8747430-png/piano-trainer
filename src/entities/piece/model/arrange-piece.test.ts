import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern/@x/piece'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { arrangePiece, ownChoice } from './arrange-piece'
import type { Piece } from './types'

const song = (pattern: string): Piece => ({
  id: 'sections',
  kind: 'song',
  title: 'Sections',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: [`{verse pattern=${pattern}} C F G C`],
})

describe('a section that names its own pattern', () => {
  it('plays when the pattern is no longer in the library, with the song’s own', () => {
    const piece = song('pattern-404')
    expect(() => arrangePiece(piece, ownChoice(piece), catalogPatterns)).not.toThrow()
  })
})

describe('a player with an instrument change and a divided staff', () => {
  const piece: Piece = {
    ...song('r1'),
    lines: ['{verse} C C C C'],
    leadSheet: true,
    staves: [
      { name: 'Flute', notes: 'C5/4 | D5/4 | r/4 | r/4 |' },
      { name: 'Piccolo', notes: 'r/4 | r/4 | G5/4 | A5/4 |' },
      { name: '2.', notes: 'r/4 | B4/4 | r/4 | r/4 |' },
    ],
    players: [
      {
        id: 'fl',
        kind: 'section',
        instruments: [
          {
            instrument: 'other',
            staves: ['staff0'],
            divisi: {
              staves: ['staff2'],
              changes: [
                { bar: 2, parts: 2 },
                { bar: 3, parts: 1 },
              ],
            },
          },
          { instrument: 'other', name: 'Piccolo', staves: ['staff1'] },
        ],
      },
    ],
  }

  it('plays each instrument’s music from its own staff, and every division', () => {
    const sounds = schedule(
      arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns),
      {
        tempo: 80,
        hands: audibleHands('both'),
      },
    ).sounds.flatMap((sound) =>
      sound.kind === 'note' && sound.part === 'staff' ? [[sound.staff ?? 0, sound.midi]] : [],
    )
    expect(sounds).toHaveLength(5)
    expect(sounds).toEqual(
      expect.arrayContaining([
        [0, 72],
        [0, 74],
        [2, 71],
        [1, 79],
        [1, 81],
      ]),
    )
  })
})
