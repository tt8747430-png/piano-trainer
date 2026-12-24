import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  layoutOf,
  notationLayoutOf,
  ownChoice,
  readDraft,
  type LayoutWords,
  type Piece,
  type PieceMusic,
} from '@/entities/piece'
import { notate, scoreToMei, type Score } from '@/shared/lib/notation'
import { draftMusic } from './draft-music'

const WORDS: LayoutWords = {
  name: (name) => (typeof name === 'string' ? name : name.en),
  kind: (instrument) => instrument,
  to: (name) => `To ${name}`,
  divisi: 'div.',
  unison: 'unis.',
}

const flutes: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  leadSheet: true,
  staves: [
    { name: 'Flute', notes: 'C5/4 | D5/4 | r/4 | r/4 |' },
    { name: 'Piccolo', notes: 'r/4 | r/4 | r/2 G5/2 | A5/4 |' },
  ],
  players: [
    {
      id: 'fl',
      kind: 'solo',
      instruments: [
        { instrument: 'other', staves: ['staff0'] },
        { instrument: 'other', name: 'Piccolo', staves: ['staff1'] },
      ],
    },
  ],
}

const clarinets: PieceMusic = {
  ...flutes,
  layouts: { score: { pitch: 'written' } },
  staves: [
    { name: 'Clarinet in B♭', transposition: 2, notes: 'C5/4 | D5/4 | r/4 | r/4 |' },
    { name: 'Clarinet in A', transposition: 3, notes: 'r/4 | r/4 | C5/4 | A4/4 |' },
  ],
}

const strings: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  leadSheet: true,
  staves: [
    { name: 'Violins', notes: 'C5/4 | E5/4 | E5/4 | C5/4 |' },
    { name: '2.', notes: 'r/4 | C5/4 | C5/4 | G4/4 |' },
  ],
  players: [
    {
      id: 'vn',
      kind: 'section',
      instruments: [
        {
          instrument: 'other',
          staves: ['staff0'],
          divisi: {
            staves: ['staff1'],
            changes: [
              { bar: 2, parts: 2 },
              { bar: 4, parts: 1 },
            ],
          },
        },
      ],
    },
  ],
}

const scoreOf = (music: PieceMusic): Score =>
  notate(draftMusic(readDraft(music)), notationLayoutOf(layoutOf(music), WORDS))

const heads = (score: Score, staff: 'staff0' | 'staff1', bar: number) =>
  (score.measures[bar]?.staves[staff] ?? [])
    .flatMap((voice) => voice.events)
    .flatMap((event) => (event.kind === 'notes' ? event.notes.map((n) => n.midi) : []))

describe('an instrument change within one player, as Dorico draws it', () => {
  it('draws the second instrument’s music on the player’s staff from where it starts, with labels', () => {
    const score = scoreOf(flutes)
    expect(score.staves).toEqual(['staff0'])
    expect(heads(score, 'staff0', 2)).toEqual([79])
    expect(heads(score, 'staff0', 3)).toEqual([81])
    expect(score.measures[1]?.labels).toEqual([
      { staff: 'staff0', tick: expect.any(Number), text: 'To Piccolo', kind: 'warning' },
    ])
    expect(score.measures[2]?.labels).toEqual([
      { staff: 'staff0', tick: expect.any(Number), text: 'Piccolo', kind: 'instrument' },
    ])
    const mei = scoreToMei(score)
    expect(mei).toContain('xml:id="cl-2-instrument-0" staff="1" tstamp="3" place="above"')
    expect(mei).toMatch(
      /<dir xml:id="cl-1-warning-0"[^>]*><rend fontstyle="normal">To Piccolo<\/rend><\/dir>/,
    )
  })

  it('changes the key signature where the player takes an instrument in another key', () => {
    const score = scoreOf(clarinets)
    expect(score.staves).toEqual(['staff0'])
    expect(heads(score, 'staff0', 0)).toEqual([74])
    expect(heads(score, 'staff0', 2)).toEqual([75])
    const mei = scoreToMei(score)
    expect(mei).toMatch(/<staffDef n="1"[^>]*key\.sig="2s"/)
    expect(mei.split('<scoreDef><staffGrp><staffDef n="1" key.sig="3f"/>')).toHaveLength(2)
  })

  it('draws the same transposed staff from what the player plays', () => {
    const piece: Piece = { id: 'clarinets', kind: 'song', title: 'Clarinets', ...clarinets }
    const played = arrangePiece(piece, ownChoice(piece), catalogPatterns)
    const score = notate(played, notationLayoutOf(layoutOf(clarinets), WORDS))
    expect([0, 2].map((bar) => heads(score, 'staff0', bar))).toEqual([[74], [75]])
  })

  it('keeps one key signature at concert pitch', () => {
    const mei = scoreToMei(scoreOf({ ...clarinets, layouts: { score: { pitch: 'concert' } } }))
    expect(mei).not.toContain('key.sig="3f"')
    expect(mei).not.toContain('key.sig="2s"')
  })

  it('keeps a staff per instrument in a layout that asks for it, or when both play in one bar', () => {
    const own = scoreOf({ ...flutes, layouts: { score: { instrumentChanges: 'ownStaff' } } })
    expect(own.staves).toEqual(['staff0', 'staff1'])
    expect(own.measures.some((measure) => measure.labels)).toBe(false)
    const clash = scoreOf({
      ...flutes,
      staves: [
        flutes.staves?.[0] ?? { notes: '' },
        { name: 'Piccolo', notes: 'G5/4 | r/4 | r/4 | r/4 |' },
      ],
    })
    expect(clash.staves).toEqual(['staff0', 'staff1'])
    const unworded = notate(draftMusic(readDraft(flutes)), notationLayoutOf(layoutOf(flutes)))
    expect(unworded.staves).toEqual(['staff0', 'staff1'])
  })
})

describe('a divided section, as Dorico draws it', () => {
  it('draws the division staff only where divided, with div. and unis. on the section’s staff', () => {
    const score = scoreOf(strings)
    expect(score.staves).toEqual(['staff0', 'staff1'])
    expect(score.optimize).toBe(true)
    expect(heads(score, 'staff1', 0)).toEqual([])
    expect(heads(score, 'staff1', 1)).toEqual([72])
    expect(heads(score, 'staff1', 3)).toEqual([])
    expect(score.measures[1]?.labels?.map((label) => label.text)).toEqual(['div.'])
    expect(score.measures[3]?.labels?.map((label) => label.text)).toEqual(['unis.'])
    const mei = scoreToMei(score)
    expect(mei).toContain('<scoreDef optimize="true"')
    expect(mei).toMatch(
      /<dir xml:id="cl-1-divisi-0" staff="1" tstamp="1" place="above"><rend fontstyle="normal">div\.<\/rend><\/dir>/,
    )
    expect(mei).toMatch(
      /<dir xml:id="cl-3-unison-0"[^>]*><rend fontstyle="normal">unis\.<\/rend><\/dir>/,
    )
  })

  it('writes no optimisation for a song without divisi', () => {
    const plain = scoreOf({ ...strings, players: [] })
    expect(plain.optimize).toBeUndefined()
    expect(scoreToMei(plain)).not.toContain('optimize')
  })
})
