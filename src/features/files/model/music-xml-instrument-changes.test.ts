import { describe, expect, it } from 'vitest'
import { playersOf, readDraft, type LayoutWords, type PieceMusic } from '@/entities/piece'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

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
        { instrument: 'other', staves: ['staff1'] },
      ],
    },
  ],
}

const names: SongFileNames = {
  title: 'Doubling',
  headings: [],
  staffNames: ['Flute', 'Piccolo'],
  piano: 'Piano',
  words: WORDS,
}

const count = (xml: string, element: string) => xml.split(`<${element}`).length - 1

const readBack = (xml: string) =>
  readDraft(readSong(songOfMusicXml(xml, 'again.musicxml')).song.music)

describe('MusicXML instrument changes', () => {
  it('writes a doubling player as one part that changes instrument where the music moves', () => {
    const xml = musicXmlOf(flutes, names)
    expect(count(xml, 'score-part ')).toBe(1)
    expect(xml).toContain(
      '<score-instrument id="P1-I1"><instrument-name>Flute</instrument-name></score-instrument>',
    )
    expect(xml).toContain(
      '<score-instrument id="P1-I2"><instrument-name>Piccolo</instrument-name></score-instrument>',
    )
    expect(xml).toMatch(
      /<direction placement="above"><direction-type><words>To Piccolo<\/words><\/direction-type><offset>\d+<\/offset><sound><instrument-change id="P1-I2"\/><\/sound><\/direction>/,
    )
    expect(count(xml, 'instrument id="P1-I1"')).toBe(2)
    expect(count(xml, 'instrument id="P1-I2"')).toBe(2)
  })

  it('writes a part per instrument where the layout keeps each on its own staff', () => {
    const xml = musicXmlOf(
      { ...flutes, layouts: { score: { instrumentChanges: 'ownStaff' } } },
      names,
    )
    expect(count(xml, 'score-part ')).toBe(2)
    expect(xml).toContain('<part-name>Flute</part-name>')
    expect(xml).toContain('<part-name>Piccolo</part-name>')
    expect(xml).not.toContain('instrument-change')
  })

  it('reads the written doubling back as the same player, instruments and notes', () => {
    const draft = readBack(musicXmlOf(flutes, names))
    expect(draft.staves.map((staff) => staff.name)).toEqual(['Flute', 'Piccolo'])
    expect(draft.staves.map((staff) => staff.notes.map((n) => [n.startTick, n.midi]))).toEqual(
      readDraft(flutes).staves.map((staff) => staff.notes.map((n) => [n.startTick, n.midi])),
    )
    expect(playersOf(draft).map((player) => player.instruments)).toEqual([
      [
        { instrument: 'other', staves: ['staff0'] },
        { instrument: 'other', staves: ['staff1'] },
      ],
    ])
    expect(JSON.stringify(draft)).not.toContain('To Piccolo')
  })
})
