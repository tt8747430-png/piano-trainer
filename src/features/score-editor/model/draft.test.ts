import { describe, expect, it } from 'vitest'
import { BUILT_IN_PATTERNS } from '@/entities/pattern'
import {
  HAND_IDS,
  isDegreePiece,
  musicOf,
  PIECES,
  readMusic,
  type ChartPiece,
  type PieceMusic,
} from '@/entities/piece'
import { arrangePiece, ownChoice } from '@/features/practice'
import { chordSymbol, midi, note, TICKS_PER_BEAT } from '@/shared/lib/music'
import { musicToSave, readDraft, writeDraft, type Draft } from './draft'
import { barAt, barsOf, chordAt, chordsAt, chordWrittenAt, totalTicks } from './timeline'
import { shape, staffNotes } from '../testing/test-draft'

const B = TICKS_PER_BEAT

const CHART_PIECES = PIECES.filter((piece): piece is ChartPiece => !isDegreePiece(piece))

function chartAndStaves(music: PieceMusic) {
  const { chart, staves } = readMusic(music)
  const sections = chart.sections.map((section) => ({
    ...section,
    lines: section.lines.map((line) => line.map(({ hands: _hands, ...bar }) => bar)),
  }))
  return { chart: { ...chart, sections }, staves }
}

const played = (draft: Draft) =>
  HAND_IDS.map((hand) =>
    [...draft.hands[hand]]
      .sort((a, b) => a.startTick - b.startTick || a.midi - b.midi)
      .map((n) => [n.midi, n.startTick, n.durationTicks, n.finger ?? 0]),
  )

const WRITTEN: PieceMusic = {
  key: 'G',
  meter: '4/4',
  tempo: 90,
  pattern: 'r1',
  sections: [
    { kind: 'verse', n: 1, lines: ['G@1', 'C-D G'] },
    { kind: 'chorus', last: true, lines: ['Em@2-Am@1-D7@1:t1'] },
  ],
  staves: [{ notes: 'D4/1 | G4/2 A4/1 B4/1 | C5/4' }],
  hands: { lh: '- | C3/4 E3+G3^2/1@2 | G2/4 | -', rh: '- | - | B3+D4/2 r/2 | -' },
}

describe('the draft', () => {
  it('writes a section’s bars in its own meter, whole bars without their beats (ADR 0097)', () => {
    const music: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [
        { kind: 'verse', lines: ['C G'] },
        { kind: 'chorus', meter: '3/4', lines: ['F G-C'] },
      ],
    }
    const draft = readDraft(music)
    expect(barsOf(draft).map(({ bar }) => bar.ticks)).toEqual([4 * B, 4 * B, 3 * B, 3 * B])
    expect(writeDraft(draft).sections).toEqual(music.sections)
  })

  it.each(CHART_PIECES.map((piece) => [piece.id, piece] as const))(
    'reads %s, every bar written, and writes it back the same',
    (_id, piece) => {
      const music = musicOf(piece)
      const draft = readDraft(music)
      const written = writeDraft(draft)
      expect(chartAndStaves(written)).toEqual(chartAndStaves(music))
      expect(played(readDraft(written))).toEqual(played(draft))
    },
  )

  it('writes out the bars the pattern played as the Player plays them, each note inside its bar (ADR 0114)', () => {
    const draft = readDraft(WRITTEN)
    const piece: ChartPiece = { id: 'written', kind: 'song', title: '', ...WRITTEN }
    const { notes } = arrangePiece(piece, ownChoice(piece), BUILT_IN_PATTERNS)
    const [from, to] = [9 * B, 13 * B]
    const inLast = (hand: 'rh' | 'lh') =>
      notes
        .filter((n) => n.hand === hand && n.startTick >= from && n.startTick < to)
        .map((n) => [n.midi, n.startTick, Math.min(n.durationTicks, to - n.startTick), n.finger])
    for (const hand of HAND_IDS) {
      expect(inLast(hand).length).toBeGreaterThan(0)
      expect(
        draft.hands[hand]
          .filter((n) => n.startTick >= from)
          .map((n) => [n.midi, n.startTick, n.durationTicks, n.finger]),
      ).toEqual(inLast(hand))
    }
    const written = writeDraft(draft)
    expect(written.hands).toEqual({ rh: expect.any(String), lh: expect.any(String) })
    expect(written.hands?.lh?.split('|')).toHaveLength(4)
    expect(written.hands?.lh).not.toMatch(/(^|\| )- /)
  })

  it('writes back written hands, a pickup, sections’ headings and method codes', () => {
    const written = writeDraft(readDraft(WRITTEN))
    expect(chartAndStaves(written)).toEqual(chartAndStaves(WRITTEN))
    expect(written.hands?.lh).toMatch(/\| C3\/4 E3\+G3\^2\/1@2 \| G2\/4 \|/)
    expect(written.hands?.rh).toMatch(/\| B3\+D4\/2 \|/)
    expect(written.sections.map(({ lines: _lines, ...heading }) => heading)).toEqual([
      { kind: 'verse', n: 1 },
      { kind: 'chorus', last: true },
    ])
  })

  it('reads and writes back 4/4 printed as common time (ADR 0114)', () => {
    const common = readDraft({ ...WRITTEN, timeSymbol: true })
    expect(common.timeSymbol).toBe(true)
    expect(writeDraft(common).timeSymbol).toBe(true)
    expect(writeDraft(readDraft(WRITTEN))).not.toHaveProperty('timeSymbol')
  })

  it.each([
    ['2/2', 'G C', 'D4/2 E4/2 | F#4/4'],
    ['3/2', 'G C', 'D4/2 E4/4 | F#4/6'],
    ['5/4', 'G@3 D G', 'D4/3 | E4/5 | F#4/5'],
    ['6/4', 'G C', 'D4/3 E4/3 | F#4/6'],
    ['7/8', 'G C', 'D4/1 E4/1 F#4/1.5 | G4/3.5'],
    ['9/8', 'G C', 'D4/1 E4/2 | F#4/3'],
    ['3/8', 'G C', 'D4/1:3 E4/2:3 | F#4/1'],
  ] as const)('reads and writes back a song in %s as it was (ADR 0114)', (meter, line, notes) => {
    const music: PieceMusic = {
      key: 'G',
      meter,
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: [line] }],
      staves: [{ notes }],
      hands: { rh: notes.replace(/D4|E4|F#4|G4/g, 'B3'), lh: notes.replace(/D4|E4|F#4|G4/g, 'G2') },
    }
    const draft = readDraft(music)
    const written = writeDraft(draft)
    expect(chartAndStaves(written)).toEqual(chartAndStaves(music))
    expect(readDraft(written)).toEqual(draft)
    expect(musicToSave(draft)).toEqual(written)
  })

  it('reads and writes back 2/2 printed as cut time (ADR 0114)', () => {
    const cut = readDraft({ ...WRITTEN, meter: '2/2', timeSymbol: true })
    expect(cut.timeSymbol).toBe(true)
    expect(writeDraft(cut)).toMatchObject({ meter: '2/2', timeSymbol: true })
  })

  it('reads and saves a chord symbol in brackets and a hidden one as the chart writes them', () => {
    const lines = ['(G)@1', 'C:t1-_D (Em7)-_Am _C']
    const draft = readDraft({ ...WRITTEN, sections: [{ kind: 'verse', n: 1, lines }] })
    const bars = draft.sections[0]?.lines.flat() ?? []
    expect(bars.map((bar) => bar.chords.map((chord) => chord.look))).toEqual([
      ['bracketed'],
      [undefined, 'hidden'],
      ['bracketed', 'hidden'],
      ['hidden'],
    ])
    expect(musicToSave(draft)?.sections[0]?.lines).toEqual(lines)
  })

  it('reads and saves the opening tempo’s range', () => {
    const range = readDraft({ ...WRITTEN, tempoTo: 132 })
    expect(range).toMatchObject({ tempo: 90, tempoTo: 132 })
    expect(musicToSave(range)).toMatchObject({ tempo: 90, tempoTo: 132 })
    expect(musicToSave(readDraft(WRITTEN))).not.toHaveProperty('tempoTo')
  })

  it('carries no section’s own pattern: the song’s form alone (ADR 0114)', () => {
    const { hands: _hands, staves: _staves, ...plain } = WRITTEN
    const patterned: PieceMusic = {
      ...plain,
      sections: [{ kind: 'verse', pattern: 'M3', lines: ['G C'] }],
    }
    const draft = readDraft(patterned)
    expect(draft.sections[0]?.heading).toEqual({ kind: 'verse' })
    expect(writeDraft(draft).sections[0]).not.toHaveProperty('pattern')
  })

  it('reads and writes back the pedal line, on the timeline (ADR 0097)', () => {
    const pedalled = { ...WRITTEN, pedal: 'down@0 change@2 up@3.5' }
    const draft = readDraft(pedalled)
    expect(draft.pedal).toEqual([
      { tick: 0, kind: 'down' },
      { tick: 2 * B, kind: 'change' },
      { tick: 3.5 * B, kind: 'up' },
    ])
    expect(writeDraft(draft).pedal).toBe('down@0 change@2 up@3.5')
    expect(readDraft(WRITTEN).pedal).toEqual([])
    expect(writeDraft(readDraft(WRITTEN))).not.toHaveProperty('pedal')
  })

  it('saves only music that reads back', () => {
    const draft = readDraft(WRITTEN)
    expect(musicToSave(draft)).toEqual(writeDraft(draft))
    const five = readDraft({
      key: 'G',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['G G G G G G G'] }],
      staves: [{ notes: 'D4/4 | D4/4 | D4/4 | D4/4 | D4/4 | D4/4 | D4/4' }],
    })
    const [first] = staffNotes(five)
    if (!first) throw new Error('a note')
    expect(musicToSave(five)).not.toBeNull()
    const long = {
      ...five,
      staves: [{ clef: 'treble' as const, notes: [{ ...first, durationTicks: 25 * B }] }],
    }
    expect(musicToSave(long)).toBeNull()
  })

  it('holds each single staff by its place, its name and clef with its notes (ADR 0097)', () => {
    const music: PieceMusic = {
      ...WRITTEN,
      staves: [
        { name: 'Voice', notes: 'D4/1 | G4/2 A4/1 B4/1 | C5/4' },
        { name: { en: 'Cello', ru: 'Виолончель' }, clef: 'bass', notes: 'r/1 | G2/4 | C3/4' },
        { notes: 'r/1 | r/4 | r/4' },
      ],
      leadSheet: true,
    }
    const draft = readDraft(music)
    expect(draft.staves.map(({ name, clef }) => [name, clef])).toEqual([
      ['Voice', 'treble'],
      [{ en: 'Cello', ru: 'Виолончель' }, 'bass'],
      [undefined, 'treble'],
    ])
    expect(shape(staffNotes(draft, 1))).toEqual(['G2@1/4', 'C3@5/4'])
    expect(staffNotes(draft, 2)).toEqual([])
    expect(draft.leadSheet).toBe(true)
    const [voice, cello] = music.staves ?? []
    expect(writeDraft(draft).staves).toEqual([voice, cello, { notes: 'r/1' }])
  })

  it('holds chords by where they start in their bar, the staves and hands on the timeline', () => {
    const draft = readDraft(WRITTEN)
    expect(draft.key).toEqual({ tonic: note('G'), minor: false })
    const [pickup, second] = barsOf(draft)
    expect(pickup).toMatchObject({ index: 0, section: 0, line: 0, start: 0 })
    expect(pickup?.bar.ticks).toBe(B)
    expect(second?.bar.chords.map((chord) => chord.at)).toEqual([0, 2 * B])
    expect(staffNotes(draft)[1]).toEqual({
      midi: midi(67),
      spelled: note('G'),
      startTick: B,
      durationTicks: 2 * B,
    })
    expect(
      draft.hands.lh
        .filter((n) => n.startTick >= B && n.startTick < 9 * B)
        .map((n) => [n.midi, n.startTick, n.durationTicks, n.finger]),
    ).toEqual([
      [48, B, 4 * B, undefined],
      [52, 2 * B, B, undefined],
      [55, 2 * B, B, 2],
      [43, 5 * B, 4 * B, undefined],
    ])
  })

  it('finds the bar a tick is in, a barline in the later bar, the end in the last', () => {
    const draft = readDraft(WRITTEN)
    expect(totalTicks(draft)).toBe(B + 4 * B + 4 * B + 4 * B)
    expect(barAt(draft, B).index).toBe(1)
    expect(barAt(draft, (23 * B) / 24).index).toBe(0)
    expect(barAt(draft, totalTicks(draft)).index).toBe(3)
  })

  it('finds the chord sounding at a tick in its bar; none in a bar of no chord (ADR 0114)', () => {
    const draft = readDraft({ ...WRITTEN, sections: [{ kind: 'verse', lines: ['G@1 C-D _ Em'] }] })
    const at = (tick: number) => {
      const chord = chordAt(draft, tick)
      return chord && chordSymbol(chord)
    }
    expect([0, B, (71 * B) / 24, 3 * B, 5 * B, 9 * B, 13 * B].map(at)).toEqual([
      'G',
      'C',
      'C',
      'D',
      undefined,
      'Em',
      'Em',
    ])
  })

  it('finds the chord written at a tick where one starts, none on a beat a chord sounds through', () => {
    const draft = readDraft({ ...WRITTEN, sections: [{ kind: 'verse', lines: ['G@1 C-D _ Em'] }] })
    const at = (tick: number) => {
      const chord = chordWrittenAt(draft, tick)
      return chord && chordSymbol(chord)
    }
    expect([0, B, 2 * B, 3 * B, 5 * B, 9 * B, 10 * B].map(at)).toEqual([
      'G',
      'C',
      undefined,
      'D',
      undefined,
      'Em',
      undefined,
    ])
  })

  it('gives each chord of a bar its length', () => {
    const bar = barsOf(readDraft(WRITTEN))[3]?.bar
    if (!bar) throw new Error('a fourth bar')
    expect(chordsAt(bar).map(({ at, ticks, method }) => [at, ticks, method])).toEqual([
      [0, 2 * B, 't1'],
      [2 * B, B, 't1'],
      [3 * B, B, 't1'],
    ])
  })
})
