import { describe, expect, it } from 'vitest'
import { layoutOf, notationLayoutOf, readDraft, type PieceMusic } from '@/entities/piece'
import { notate, scoreToMei } from '@/shared/lib/notation'
import { draftMusic } from './draft-music'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  leadSheet: true,
  staves: [
    {
      notes: 'C5/4[p,off:dynamic=0;-3] | E5/4',
      spans: [{ kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 2, beat: '0' } }],
    },
  ],
  pedal: 'down@0/1,2',
  layouts: {
    score: {
      moves: {
        'staff0@0': { dynamic: { x: 2, y: 4 }, slur: { x: 0, y: 5 } },
        'pedal@0': { pedal: { x: 0, y: -6 } },
      },
    },
  },
}

const meiOf = (music: PieceMusic) =>
  scoreToMei(notate(draftMusic(readDraft(music)), notationLayoutOf(layoutOf(music, 'score'))))

describe('a layout’s own moves in the printed score', () => {
  it('draws the layout’s moves over the marks’ own', () => {
    const mei = meiOf(MUSIC)
    expect(mei).toMatch(/<dynam [^>]*vo="4" ho="2"/)
    expect(mei).not.toContain('vo="-3"')
    expect(mei).toMatch(/<slur [^>]*startvo="5" endvo="5"/)
    expect(mei).toMatch(/<pedal [^>]*dir="down" vo="-6"/)
  })

  it('draws the marks’ own moves where the layout has none', () => {
    const { layouts: _none, ...plain } = MUSIC
    const mei = meiOf(plain)
    expect(mei).toMatch(/<dynam [^>]*vo="-3"/)
    expect(mei).toMatch(/<pedal [^>]*ho="1" vo="2"/)
  })
})
