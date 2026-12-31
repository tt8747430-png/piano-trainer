import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  ownChoice,
  readDraft,
  type DraftBar,
  type Piece,
  type PieceMusic,
} from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { secondsAt } from '@/shared/lib/schedule'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const NAMES: SongFileNames = { title: 'Changes', headings: [], staffNames: [], piano: 'Piano' }

const SEVEN = 'C4/.5 D4/.5 E4/.5 F4/.5 G4/.5 A4/.5 B4/.5'

const inSeven = (grouping: readonly number[]): PieceMusic => ({
  key: 'C',
  meter: '7/8',
  grouping,
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  leadSheet: true,
  staves: [{ notes: `${SEVEN} | ${SEVEN}` }],
})

const beamRuns = (xml: string): number[] => {
  const measure = xml.split('<measure ')[1] ?? ''
  const runs: number[] = []
  for (const note of measure.split('<note').slice(1)) {
    const beam = /<beam number="1">(\w+)<\/beam>/.exec(note)?.[1]
    if (beam === 'begin') runs.push(1)
    else if (beam === 'continue' || beam === 'end') runs[runs.length - 1] = (runs.at(-1) ?? 0) + 1
  }
  return runs
}

const againBars = (xml: string): DraftBar[] =>
  readDraft(readSong(songOfMusicXml(xml, 'again.musicxml')).song.music).sections.flatMap(
    (section) => section.systems.flat(),
  )

const song = (music: PieceMusic): Piece => ({
  id: 'changes',
  kind: 'song',
  title: 'Changes',
  ...music,
})

describe('a meter grouped in beats', () => {
  it('beams a 7/8 grouped 2+2+3 as grouped, and 3+2+2 its own way', () => {
    expect(beamRuns(musicXmlOf(inSeven([2, 2, 3]), NAMES))).toEqual([2, 2, 3])
    expect(beamRuns(musicXmlOf(inSeven([3, 2, 2]), NAMES))).toEqual([3, 2, 2])
  })

  it('writes the grouping as one beats and beat-type a group, and reads it back', () => {
    const xml = musicXmlOf(inSeven([3, 2, 2]), NAMES)
    expect(xml).toContain(
      '<time><beats>3</beats><beat-type>8</beat-type><beats>2</beats><beat-type>8</beat-type><beats>2</beats><beat-type>8</beat-type></time>',
    )
    const again = readSong(songOfMusicXml(xml, 'again.musicxml')).song.music
    expect(again.meter).toBe('7/8')
    expect(again.grouping).toEqual([3, 2, 2])
  })
})

const CHANGING: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 60,
  pattern: 'r1',
  lines: [
    '{verse} C G {key=D} D A',
    '{meter=3/4 group=1+2} D {tempo=120 text="Twice as fast"} D {meter=4/4} {key=C} C',
  ],
  leadSheet: true,
  staves: [{ notes: 'C5/4 | B4/4 | D5/4 | C#5/4 | D5/3 | D5/3 | C5/4' }],
}

describe('a key, meter and tempo changed at a bar', () => {
  it('engraves the key change mid-line, the meter and the tempo where they change', () => {
    const xml = musicXmlOf(CHANGING, NAMES)
    const measures = xml.split('<measure ').slice(1)
    expect(measures[2]).toContain('<key><fifths>2</fifths>')
    expect(measures[4]).toContain('<beats>1</beats><beat-type>4</beat-type><beats>2</beats>')
    expect(measures[5]).toContain('<per-minute>120</per-minute>')
    expect(measures[5]).toContain('Twice as fast')
    expect(measures[6]).toContain('<key><fifths>0</fifths>')
    expect(measures[6]).toContain('<beats>4</beats><beat-type>4</beat-type>')
  })

  it('transposes the key change with the song', () => {
    const piece = song(CHANGING)
    const played = arrangePiece(
      piece,
      { ...ownChoice(piece), tonic: { letter: 'D', accidental: 0 } },
      catalogPatterns,
    )
    expect(played.bars.map((bar) => bar.key?.tonic.letter)).toEqual([
      undefined,
      undefined,
      'E',
      'E',
      'E',
      'E',
      undefined,
    ])
    expect(played.chords[2]?.symbol).toBe('E')
  })

  it('plays at the new tempo from the bar it changes', () => {
    const piece = song(CHANGING)
    const played = arrangePiece(piece, ownChoice(piece), catalogPatterns)
    const start = (bar: number) => played.bars[bar]?.startTick ?? 0
    const length = (bar: number) =>
      secondsAt(played, start(bar + 1), { tempo: 60 }) -
      secondsAt(played, start(bar), { tempo: 60 })
    expect(length(4)).toBeCloseTo(3)
    expect(length(5)).toBeCloseTo(1.5)
  })

  it('starts a section only where the file names one, not at a new key or meter', () => {
    const again = readSong(songOfMusicXml(musicXmlOf(CHANGING, NAMES), 'again.musicxml')).song.music
    expect(readDraft(again).sections.map(({ mark }) => mark)).toEqual([{ kind: 'verse' }])
  })

  it('reads the changes back from its MusicXML at their bars', () => {
    const bars = againBars(musicXmlOf(CHANGING, NAMES))
    expect(bars[2]?.keyChange).toMatchObject({ tonic: { letter: 'D' }, minor: false })
    expect(bars[4]?.meterChange).toEqual({ meter: '3/4', grouping: [1, 2] })
    expect(bars[5]?.tempoChanges).toEqual([{ tempo: 120, text: 'Twice as fast' }])
    expect(bars[6]?.meterChange).toEqual({ meter: '4/4' })
    expect(bars[6]?.keyChange).toMatchObject({ tonic: { letter: 'C' } })
    expect(bars.filter((bar) => bar.keyChange || bar.meterChange || bar.tempoChanges)).toHaveLength(
      4,
    )
  })

  it('writes and reads tempo changes inside a bar at their beats, with word and flags', () => {
    const music: PieceMusic = {
      ...CHANGING,
      lines: ['{verse} C {tempo=90 at=1 word=adagio approx} {tempo=60 at=3} G'],
      staves: [{ notes: 'C5/4 | B4/4' }],
    }
    const xml = musicXmlOf(music, NAMES)
    expect(xml).toContain('<offset>10080</offset>')
    expect(againBars(xml)[1]?.tempoChanges).toEqual([
      { tempo: 90, at: TICKS_PER_BEAT, word: 'adagio', approx: true },
      { tempo: 60, at: 3 * TICKS_PER_BEAT },
    ])
  })
})

describe('a barline inside a bar', () => {
  const lined: PieceMusic = {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} {barline=double at=2} {barline=dashed at=3} C F'],
    leadSheet: true,
    staves: [{ notes: 'C5/2 D5/1 E5/1 | F5/4' }],
  }

  it('goes out to MusicXML and comes back at its beat', () => {
    expect(againBars(musicXmlOf(lined, NAMES)).map((bar) => bar.midBarlines)).toEqual([
      [
        { at: 2 * TICKS_PER_BEAT, barline: 'double' },
        { at: 3 * TICKS_PER_BEAT, barline: 'dashed' },
      ],
      undefined,
    ])
  })
})
