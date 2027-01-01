import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { catalogPatterns } from '@/entities/pattern/@x/piece'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { arrangePiece, ownChoice, writtenPartOf } from './arrange-piece'
import type { ChartPiece, Piece } from './types'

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

describe('what of a song is written out', () => {
  const tune = [{ name: 'Voice', notes: 'C4/1 | F4/1 | G4/1 | C4/1' }]
  const bars = 'C4/1 | F4/1 | G4/1 | C4/1'
  it.each([
    { is: 'both hands', piece: { ...song('r1'), hands: { rh: bars, lh: bars } }, part: 'all' },
    {
      is: 'a choir',
      piece: { ...song('r1'), leadSheet: true, staves: [...tune, ...tune] },
      part: 'all',
    },
    { is: 'a lead sheet', piece: { ...song('r1'), leadSheet: true, staves: tune }, part: 'lead' },
    { is: 'a tune the app accompanies', piece: { ...song('r1'), staves: tune }, part: 'melody' },
    { is: 'chords alone', piece: song('r1'), part: 'chords' },
  ])('says $part for $is', ({ piece, part }) => {
    expect(writtenPartOf(piece)).toBe(part)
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

const instrumentsOf = (piece: Piece) =>
  schedule(arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns), {
    tempo: 80,
    hands: audibleHands('both'),
  }).sounds.flatMap((sound) =>
    sound.kind === 'note' ? [[sound.part, sound.instrument ?? 'piano']] : [],
  )

describe('a score with a piano and an organ', () => {
  const piece: Piece = {
    ...song('r1'),
    lines: ['{verse} C F'],
    staves: [{ name: { en: 'Organ', ru: 'Орган' }, notes: 'C5/1 | F5/1 |' }],
  }

  it('sounds the organ’s staff as a church organ and the piano’s as a piano', () => {
    const heard = instrumentsOf(piece)
    expect(heard.filter(([part]) => part === 'staff')).toEqual([
      ['staff', 'churchOrgan'],
      ['staff', 'churchOrgan'],
    ])
    const piano = heard.filter(([part]) => part !== 'staff')
    expect(piano.length).toBeGreaterThan(0)
    expect(piano.every(([, instrument]) => instrument === 'piano')).toBe(true)
  })

  it('lets the organ strike a key the piano holds without cutting the piano short', () => {
    const struck = {
      ...piece,
      lines: ['{verse} C C'],
      staves: [{ name: 'Organ', notes: 'C4/1 | E4/1 |' }],
    }
    const { sounds } = schedule(
      arrangePiece(struck, { ...ownChoice(struck), tune: true }, catalogPatterns),
      { tempo: 80, hands: audibleHands('both') },
    )
    const organ = sounds.find(
      (sound) => sound.kind === 'note' && sound.part === 'staff' && sound.midi === 64,
    )
    const piano = sounds.find(
      (sound) => sound.kind === 'note' && sound.part === 'rh' && sound.midi === 64,
    )
    expect(organ?.kind === 'note' && organ.instrument).toBe('churchOrgan')
    expect(piano && organ && piano.at < organ.at).toBe(true)
    expect(piano?.kind === 'note' && organ && piano.at + piano.duration).toBeGreaterThan(
      organ?.at ?? 0,
    )
  })
})

describe('a player who changes from piano to organ', () => {
  const piece: Piece = {
    ...song('r1'),
    lines: ['{verse} C C C C'],
    leadSheet: true,
    staves: [
      { name: 'Piano', notes: 'C5/4 | D5/4 | r/4 | r/4 |' },
      { name: 'Organ', notes: 'r/4 | r/4 | G5/4 | A5/4 |' },
    ],
    players: [
      {
        id: 'keys',
        kind: 'solo',
        instruments: [
          { instrument: 'piano', staves: ['staff0'] },
          { instrument: 'organ', name: 'Organ', staves: ['staff1'] },
        ],
      },
    ],
  }

  it('plays the piano until the change and the organ from it', () => {
    const sounds = schedule(
      arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns),
      { tempo: 80, hands: audibleHands('both') },
    ).sounds.flatMap((sound) =>
      sound.kind === 'note' && sound.part === 'staff'
        ? [[sound.midi, sound.instrument ?? 'piano']]
        : [],
    )
    expect(sounds).toEqual([
      [72, 'piano'],
      [74, 'piano'],
      [79, 'churchOrgan'],
      [81, 'churchOrgan'],
    ])
  })
})

describe('Easy, of a tune the app accompanies', () => {
  const tune: Piece = {
    ...song('block'),
    lines: ['{verse} C G'],
    staves: [{ notes: 'E4/2 D4/2 | D4/4' }],
    lyrics: ['one two three'],
  }
  const easy = arrangePiece(tune, { ...ownChoice(tune), version: 'easy' }, catalogPatterns)

  it('gives the right hand the melody with its words, and the left single bass notes', () => {
    const played = (hand: 'rh' | 'lh') =>
      easy.notes.filter((note) => note.hand === hand && !note.silent).map((note) => note.midi)
    expect(played('rh')).toEqual([64, 62, 62])
    expect(played('lh')).toEqual([48, 55])
    expect(easy.notes.filter((note) => note.lyrics).map((note) => note.hand)).toEqual([
      'rh',
      'rh',
      'rh',
    ])
  })

  it('has no melody staff of its own above the piano', () => {
    expect(easy.staves ?? []).toEqual([])
  })

  it.each([
    ['over one barline', 'C4/1 | E4/3 G4/1 | C4/4', [60, 64, 67, 60], [1, 3, 1, 4]],
    ['over two', 'C4/1 | E4/6 | G4/3', [60, 64, 67], [1, 6, 3]],
    ['to the end of the last bar, past it', 'C4/1 | E4/3 | G4/9', [60, 64, 67], [1, 3, 6]],
    ['after a rest over the barline', 'r/4 C4/2 | D4/4', [60, 62], [2, 4]],
  ])('plays a tune note held %s', (_, notes, keys, beats) => {
    const held: Piece = {
      ...song('block'),
      meter: '3/4',
      lines: ['{verse} C@1 C G C'],
      staves: [{ notes }],
    }
    const right = arrangePiece(
      held,
      { ...ownChoice(held), version: 'easy' },
      catalogPatterns,
    ).notes.filter((note) => note.hand === 'rh')
    expect(right.map((note) => note.midi)).toEqual(keys)
    expect(right.map((note) => note.durationTicks / TICKS_PER_BEAT)).toEqual(beats)
  })
})

describe('a tie to another hand, or from a grace note, as it is played', () => {
  const sounded = (hands: { rh: string; lh: string }, handSpans: ChartPiece['handSpans']) => {
    const piece: ChartPiece = {
      id: 'tied',
      kind: 'song',
      title: '',
      key: 'C',
      meter: '4/4',
      pattern: 'r1',
      lines: ['{verse} C'],
      tempo: 60,
      hands,
      handSpans,
    }
    return schedule(arrangePiece(piece, ownChoice(piece), catalogPatterns, { unfold: true }), {
      tempo: 60,
      hands: audibleHands('both'),
    }).sounds.flatMap((sound) => (sound.kind === 'note' ? [sound] : []))
  }
  const from = { bar: 1, beat: '0' }

  it('strikes the key once and holds it to the end of the last note', () => {
    const [note, ...others] = sounded(
      { rh: 'r/2 C4/2', lh: 'C4/2 r/2' },
      {
        lh: [{ kind: 'tie', from, to: { bar: 1, beat: '2' }, endsOn: 'above' }],
      },
    )
    expect(others).toEqual([])
    expect(note?.at).toBe(0)
    expect(note?.duration).toBeGreaterThan(3)
  })

  it('holds the grace note into its note', () => {
    const notes = sounded(
      { rh: 'r/2 C5/2[gr:C5]', lh: 'r/4' },
      {
        rh: [{ kind: 'tie', from: { bar: 1, beat: '2' }, to: { bar: 1, beat: '2' }, grace: 0 }],
      },
    )
    expect(notes).toHaveLength(1)
    expect(notes[0]?.at).toBeLessThan(2)
  })
})
