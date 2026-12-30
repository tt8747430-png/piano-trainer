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
