import { describe, expect, it } from 'vitest'
import { layoutOf, notationLayoutOf, readDraft, type PieceMusic } from '@/entities/piece'
import { notate, scoreToMei, type Score } from '@piano/music/notation'
import { draftMusic } from './draft-music'

const choir: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
  leadSheet: true,
  staves: [
    { name: 'Soprano', notes: 'E5/1 | F5/1 | r/1 | E5/1 |' },
    { name: 'Alto', notes: 'C5/1 | C5/1 | r/1 | G4/1 |' },
    { name: 'Tenor', clef: 'treble-8vb', notes: 'G4/1 | A4/1 | r/1 | C5/1 |' },
    { name: 'Bass', clef: 'bass', notes: 'C3/1 | F3/1 | r/1 | C3/1 |' },
  ],
  words: [
    { on: 0, verses: ['Sing the sun'] },
    { on: 1, verses: ['Rise and shine'] },
  ],
  layouts: { score: { condense: true } },
}

const scoreOf = (music: PieceMusic, ref: Parameters<typeof layoutOf>[1] = 'score'): Score =>
  notate(draftMusic(readDraft(music)), notationLayoutOf(layoutOf(music, ref)))

const voicesAt = (score: Score, bar: number, staff: 'staff0' | 'staff2') =>
  score.measures[bar]?.staves[staff] ?? []

const eventsOf = (score: Score) =>
  score.measures.flatMap((measure) =>
    score.staves.flatMap((staff) => (measure.staves[staff] ?? []).flatMap((voice) => voice.events)),
  )

const heads = (score: Score) =>
  eventsOf(score).flatMap((event) => (event.kind === 'notes' ? event.notes : [])).length

const syllables = (score: Score) =>
  eventsOf(score)
    .flatMap((event) =>
      event.kind === 'notes'
        ? (event.lyrics ?? []).flatMap((each) => (each ? [each.text] : []))
        : [],
    )
    .sort()

describe('a layout notated', () => {
  it('condenses a choir into SA and TB on two staves, losing no note or word', () => {
    const full = scoreOf({ ...choir, layouts: {} })
    const condensed = scoreOf(choir)
    expect(full.staves).toEqual(['staff0', 'staff1', 'staff2', 'staff3'])
    expect(condensed.staves).toEqual(['staff0', 'staff2'])
    expect(condensed.condensed).toEqual({ staff0: ['staff1'], staff2: ['staff3'] })
    expect(heads(condensed)).toBe(heads(full))
    expect(syllables(condensed)).toEqual(syllables(full))
  })

  it('writes the upper player stems up with words above, the lower stems down with words below', () => {
    const [upper, lower] = voicesAt(scoreOf(choir), 0, 'staff0')
    expect(upper).toMatchObject({ stem: 'up', lyrics: 'above' })
    expect(lower).toMatchObject({ stem: 'down', lyrics: 'below', voice: 2 })
  })

  it('writes one rest when every condensed player is silent', () => {
    const silent = voicesAt(scoreOf(choir), 2, 'staff0')
    expect(silent).toHaveLength(1)
    expect(silent[0]?.events.every((event) => event.kind === 'rest')).toBe(true)
  })

  it('puts TB on the bass clef', () => {
    const music = draftMusic(readDraft(choir))
    const score = notate(music, notationLayoutOf(layoutOf(choir)))
    expect(score.measures[0]?.clefs?.staff2).toBe('bass')
  })

  it('prints a part with its own player only, never condensed', () => {
    const alto = scoreOf(choir, 'part:staff1')
    expect(alto.staves).toEqual(['staff1'])
    expect(alto.condensed).toBeUndefined()
  })

  it('gathers empty bars into a multi-bar rest in a part', () => {
    const resting: PieceMusic = {
      ...choir,
      lines: ['{verse} _ _ _ _'],
      staves: [
        { name: 'Flute', notes: 'C5/1 | r/1 | r/1 | r/1 |' },
        { name: 'Clarinet', transposition: 2, notes: 'C5/1 | D5/1 | E5/1 | F5/1 |' },
      ],
      words: [],
    }
    const flute = scoreOf(resting, 'part:staff0')
    expect(flute.measures.map((measure) => measure.drawn)).toEqual([
      undefined,
      'rest',
      'restOn',
      'restOn',
    ])
    expect(scoreOf(resting).measures.every((measure) => measure.drawn === undefined)).toBe(true)
  })

  it('prints a part at written pitch and the score at concert pitch', () => {
    const resting: PieceMusic = {
      ...choir,
      staves: [{ name: 'Clarinet', transposition: 2, notes: 'C5/1 | C5/1 | C5/1 | C5/1 |' }],
      words: [],
    }
    const first = (score: Score) => {
      const event = score.measures[0]?.staves.staff0?.[0]?.events[0]
      return event?.kind === 'notes' ? event.notes[0]?.midi : undefined
    }
    expect(first(scoreOf(resting))).toBe(72)
    expect(first(scoreOf(resting, 'part:staff0'))).toBe(74)
    const chordIn = (score: Score) =>
      /<harm [^>]*>(?:<rend[^>]*>)*([^<]+)/.exec(scoreToMei(score, { chordSymbols: true }))?.[1]
    expect(chordIn(scoreOf(resting))).toBe('C')
    expect(chordIn(scoreOf(resting, 'part:staff0'))).toBe('D')
  })
})
