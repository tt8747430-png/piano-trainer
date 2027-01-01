import { expect, it } from 'vitest'
import { barsOf, readDraft, type PieceMusic } from '@/entities/piece'
import { chordSymbol, TICKS_PER_BEAT } from '@piano/music'
import { readSong } from '../testing/read-song'
import { musicXmlOf } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const LATE: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} _@2-G7@2 _@1-F@1-C@2 _ _@3-G@1 C'],
  hands: { rh: 'C5/4 | D5/4 | E5/4 | F5/4 | C5/4' },
}

const chordsOf = (music: PieceMusic) =>
  barsOf(readDraft(music)).map(({ bar }) =>
    bar.chords.map(({ at, chord }) => `${chordSymbol(chord)} on ${at / TICKS_PER_BEAT + 1}`),
  )

it('writes a bar whose first chord comes later to MusicXML and reads it back as it was', () => {
  const xml = musicXmlOf(LATE, { title: 'Late', headings: [], staffNames: [], piano: 'Piano' })
  const again = readSong(songOfMusicXml(xml, 'late.musicxml')).song.music
  expect(chordsOf(again)).toEqual([['G7 on 3'], ['F on 2', 'C on 3'], [], ['G on 4'], ['C on 1']])
})

const C_CHORD = '<harmony><root><root-step>C</root-step></root><kind>major</kind></harmony>'
const SILENT = '<harmony><kind text="N.C.">none</kind></harmony>'
const quarter =
  '<note><pitch><step>C</step><octave>5</octave></pitch><duration>1</duration><type>quarter</type></note>'
const measure = (...before: readonly string[]) =>
  Array.from({ length: 4 }, (_, beat) => `${before[beat] ?? ''}${quarter}`).join('')

it.each([
  ['after a chord in its bar', [[C_CHORD, '', SILENT], [], []], [['C on 1'], [], []]],
  ['under a held chord', [[C_CHORD], ['', '', SILENT], []], [['C on 1'], ['C on 1'], []]],
  [
    'before a chord in its bar',
    [[C_CHORD], [SILENT, '', C_CHORD], []],
    [['C on 1'], ['C on 3'], ['C on 1']],
  ],
])('ends the chord where N.C. stands: %s', (_, bars, chords) => {
  const measures = bars.map((bar, i) => `<measure number="${i + 1}">${measure(...bar)}</measure>`)
  const xml = `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${measures.join('').replace('<measure number="1">', '<measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>')}</part></score-partwise>`
  expect(chordsOf(readSong(songOfMusicXml(xml, 'silent.musicxml')).song.music)).toEqual(chords)
})
