import { describe, expect, it } from 'vitest'
import { playersOf, readDraft, type LayoutWords, type PieceMusic } from '@/entities/piece'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml/mscx'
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

  it('keeps one staff where the music moves between two instruments of the same name', () => {
    const xml = musicXmlOf(flutes, names).replaceAll('Piccolo', 'Flute')
    const { staves } = readSong(songOfMusicXml(xml, 'again.musicxml')).song.music
    expect(staves).toHaveLength(1)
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

  it('writes and reads back instruments in different keys on one part', () => {
    const clarinets: PieceMusic = {
      ...flutes,
      layouts: { score: { pitch: 'written' } },
      staves: [
        { name: 'Clarinet in B♭', transposition: 2, notes: 'C5/4 | D5/4 | r/4 | r/4 |' },
        { name: 'Clarinet in A', transposition: 3, notes: 'r/4 | r/4 | C5/4 | A4/4 |' },
      ],
    }
    const xml = musicXmlOf(clarinets, names)
    expect(count(xml, 'score-part ')).toBe(1)
    expect([...xml.matchAll(/<chromatic>(-?\d+)</g)].map(([, by]) => by)).toEqual(['-2', '-3'])
    expect([...xml.matchAll(/<fifths>(-?\d+)</g)].map(([, fifths]) => fifths)).toEqual(['2', '-3'])
    const draft = readBack(xml)
    expect(
      draft.staves.map((staff) => [staff.transposition, staff.notes.map((n) => n.midi)]),
    ).toEqual([
      [2, [72, 74]],
      [3, [72, 69]],
    ])
    expect(draft.sections).toHaveLength(1)
  })

  const twoInOneBar = (second: string) =>
    '<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Flute</part-name><score-instrument id="P1-I1"><instrument-name>Flute</instrument-name></score-instrument><score-instrument id="P1-I2"><instrument-name>Piccolo</instrument-name></score-instrument></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>' +
    '<note><pitch><step>C</step><octave>5</octave></pitch><duration>2</duration><instrument id="P1-I1"/><voice>1</voice><type>half</type></note>' +
    second +
    '<note><pitch><step>G</step><octave>5</octave></pitch><duration>2</duration><instrument id="P1-I2"/><voice>1</voice><type>half</type></note></measure>' +
    '<measure number="2"><note><pitch><step>A</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note></measure></part></score-partwise>'

  it('reads a change in the middle of a bar at the note it falls on', () => {
    const draft = readBack(twoInOneBar(''))
    expect(draft.staves.map((staff) => staff.name)).toEqual(['Flute', 'Piccolo'])
    expect(draft.staves.map((staff) => staff.notes.map((n) => n.midi))).toEqual([[72], [79, 81]])
  })

  it('keeps instruments that sound at once on the part’s one staff', () => {
    const draft = readBack(twoInOneBar('<backup><duration>2</duration></backup>'))
    expect(draft.staves).toHaveLength(1)
  })
})

it('keeps a change of instrument and its transposition in a MuseScore file', () => {
  const clarinets: PieceMusic = {
    ...flutes,
    staves: [
      { name: 'Clarinet in B♭', transposition: 2, notes: 'C5/4 | D5/4 | r/4 | r/4 |' },
      { name: 'Clarinet in A', transposition: 3, notes: 'r/4 | r/4 | G5/4 | A5/4 |' },
    ],
  }
  const mscx = musicXmlToMscx(
    musicXmlOf(clarinets, { ...names, staffNames: ['Clarinet in B♭', 'Clarinet in A'] }),
  )
  expect(mscx).toMatch(
    /<InstrumentChange><Instrument id="piano"><longName>Clarinet in A<\/longName>.*?<transposeDiatonic>-2<\/transposeDiatonic><transposeChromatic>-3<\/transposeChromatic>/,
  )
  const back = readBack(mscxToMusicXml(mscx))
  expect(
    back.staves.map(({ name, transposition, notes }) => [
      name,
      transposition,
      notes.map(({ midi }) => midi),
    ]),
  ).toEqual([
    ['Clarinet in B♭', 2, [72, 74]],
    ['Clarinet in A', 3, [79, 81]],
  ])
})
