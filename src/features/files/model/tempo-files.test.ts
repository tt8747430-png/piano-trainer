import { describe, expect, it } from 'vitest'
import type { PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { TEMPO_LOOKS } from '@piano/music'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const NAMES: SongFileNames = { title: 'Tempi', headings: [], staffNames: [], piano: 'Piano' }

const CHANGES = [
  '{tempo=60 to=66 bracketed}',
  '{tempo=40 unit=1 text=Broad}',
  '{tempo=30 unit=breve approx bracketed}',
  '{tempo=70 word=largo hidden}',
]

const music: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 90,
  tempoTo: 100,
  tempoText: 'Calm',
  pattern: 'r1',
  lines: [`{verse} C ${CHANGES.map((change) => `${change} C`).join(' ')}`],
  leadSheet: true,
  staves: [{ notes: Array.from({ length: 5 }, () => 'C5/4').join(' | ') }],
}

const ways = [
  ['MusicXML', (xml: string) => xml],
  ['MuseScore', (xml: string) => mscxToMusicXml(musicXmlToMscx(xml))],
] as const

describe.each(ways)('tempi in a %s file', (_name, through) => {
  it('keep their range, note value, brackets and hiding', () => {
    const [line = ''] = readSong(
      songOfMusicXml(through(musicXmlOf(music, NAMES)), 'again.musicxml'),
    ).song.music.lines
    expect(line.match(/\{tempo[^}]*\}/g)).toEqual(CHANGES)
  })

  it.each(TEMPO_LOOKS)('keep the opening tempo shown as %s', (tempoLook) => {
    const xml = musicXmlOf({ ...music, layouts: { score: { tempoLook } } }, NAMES)
    const read = readSong(songOfMusicXml(through(xml), 'again.musicxml')).song.music
    expect(read.tempo).toBe(90)
    expect(read.tempoText).toBe('Calm')
    expect(read.layouts?.score?.tempoLook ?? 'mark').toBe(tempoLook)
    if (tempoLook !== 'words') expect(read.tempoTo).toBe(100)
  })
})
