import { describe, expect, it } from 'vitest'
import type { PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { readSong } from '../testing/read-song'
import { songOfMusicXml } from './song-of-music-xml'

const FREE: PieceMusic = {
  key: 'C',
  meter: '4/4',
  timeHidden: true,
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G'],
  staves: [{ notes: 'C5/4 | G4/4' }],
}

const names: SongFileNames = { title: 'Prelude', headings: [], staffNames: [], piano: 'Piano' }

describe('senza misura through MusicXML', () => {
  it('writes a song without a drawn time signature as senza-misura and reads it back hidden', () => {
    const xml = musicXmlOf(FREE, names)
    expect(xml).toContain('<senza-misura/>')
    expect(readMusicXml(xml).timeHidden).toBe(true)
    const { song } = readSong(songOfMusicXml(xml, 'prelude.musicxml'))
    expect(song.music).toMatchObject({ timeHidden: true })
  })
})

describe('the opus number through MusicXML', () => {
  it('writes it as the work number and reads it back into the credits', () => {
    const xml = musicXmlOf({ ...FREE, header: { opus: 'BWV 846' } }, { ...names, opus: 'BWV 846' })
    expect(xml).toContain('<work-number>BWV 846</work-number>')
    const { song } = readSong(songOfMusicXml(xml, 'prelude.musicxml'))
    expect(song.music).toMatchObject({ header: { opus: 'BWV 846' } })
  })
})
