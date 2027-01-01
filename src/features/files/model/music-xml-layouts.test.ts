import { describe, expect, it } from 'vitest'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const base = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  leadSheet: true,
} as const

const choir: PieceMusic = {
  ...base,
  staves: [
    { name: 'Soprano', notes: 'E5/1 | F5/1 |' },
    { name: 'Alto', notes: 'C5/1 | C5/1 |' },
    { name: 'Tenor', clef: 'treble-8vb', notes: 'G4/1 | A4/1 |' },
    { name: 'Bass', clef: 'bass', notes: 'C3/1 | F3/1 |' },
  ],
}

const clarinet: PieceMusic = {
  ...base,
  staves: [{ name: 'Clarinet', transposition: 2, notes: 'C5/1 | D5/1 |' }],
}

const names = (staffNames: readonly string[]): SongFileNames => ({
  title: 'Hymn',
  headings: [],
  staffNames,
  piano: 'Piano',
})

const count = (xml: string, element: string) => xml.split(`<${element}`).length - 1

const sounding = (xml: string) =>
  readDraft(readSong(songOfMusicXml(xml, 'again.musicxml')).song.music).staves.map((staff) =>
    staff.notes.map((n) => n.midi),
  )

describe('MusicXML of a layout', () => {
  it('writes a score-part a player and brackets the choir as a part-group', () => {
    const xml = musicXmlOf(choir, names(['Soprano', 'Alto', 'Tenor', 'Bass']))
    expect(count(xml, 'score-part ')).toBe(4)
    expect(xml).toContain('<part-group type="start" number="1">')
    expect(xml).toContain('<group-symbol>bracket</group-symbol>')
    expect(xml.indexOf('<part-group type="stop" number="1"')).toBeGreaterThan(
      xml.indexOf('<score-part id="P4"'),
    )
  })

  it.each([
    ['score', '7'],
    ['part:staff0', '7.4'],
  ] as const)('gives %s the staff size it has on screen', (ref, staff) => {
    expect(musicXmlOf(clarinet, names(['Clarinet']), ref)).toContain(
      `<millimeters>${staff}</millimeters>`,
    )
  })

  it('writes one player alone as its part', () => {
    const xml = musicXmlOf(choir, names(['Soprano', 'Alto', 'Tenor', 'Bass']), 'part:staff1')
    expect(count(xml, 'score-part ')).toBe(1)
    expect(xml).toContain('<part-name>Alto</part-name>')
    expect(sounding(xml)).toEqual([[72, 72]])
  })

  it('writes the score at concert pitch and a part at written pitch, both sounding the same', () => {
    const score = musicXmlOf(clarinet, names(['Clarinet']))
    const part = musicXmlOf(clarinet, names(['Clarinet']), 'part:staff0')
    expect(score).toContain('<concert-score/>')
    expect(score).toContain('<step>C</step>')
    expect(part).not.toContain('<concert-score/>')
    expect(part).toContain('<step>D</step>')
    expect(count(score, 'part-transpose>')).toBe(1)
    expect(count(score, 'transpose>')).toBe(0)
    expect(count(part, 'transpose>')).toBe(1)
    expect(sounding(score)).toEqual([[72, 74]])
    expect(sounding(part)).toEqual([[72, 74]])
  })
})

it('writes a cue in small silent notes under its voice’s name', () => {
  const cued: PieceMusic = {
    ...base,
    staves: [
      { name: 'Soprano', notes: 'E5/4 F5/4' },
      { name: 'Alto', notes: 'C5/4' },
    ],
    layouts: {
      parts: { staff1: { cues: [{ staff: 'staff1', from: 'staff0', first: 1, last: 1 }] } },
    },
  }
  const words = {
    name: (name: unknown) => String(name),
    kind: String,
    to: String,
    divisi: 'div.',
    unison: 'unis.',
  }
  const xml = musicXmlOf(cued, { ...names(['Soprano', 'Alto']), words }, 'part:staff1')
  expect(xml).toContain('<words>Soprano</words>')
  expect(count(xml, 'type size="cue"')).toBe(1)
  expect(count(xml, 'note dynamics="0"')).toBe(1)
})
