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

describe('senza misura from the middle of a song', () => {
  it('writes senza-misura where the time is hidden and reads it back as a hidden change', () => {
    const music: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C {meter=4/4 hidden} G'],
      staves: [{ notes: 'C5/4 | G4/4 |' }],
    }
    const xml = musicXmlOf(music, names)
    const parts = xml.match(/<part id=/g)?.length ?? 0
    expect(xml.match(/<senza-misura\/>/g)).toHaveLength(parts)
    const { song } = readSong(songOfMusicXml(xml, 'free.musicxml'))
    expect(JSON.stringify(song.music)).toContain('{meter=4/4 hidden}')
  })
})

describe('Dorico’s other barlines', () => {
  it('keeps thick double, tick, short and invisible barlines through the song text and MusicXML', () => {
    const music: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C HeavyDouble G Tick F Short C Invisible G'],
      staves: [{ notes: 'C5/4 | G4/4 | F4/4 | C5/4 | G4/4 |' }],
    }
    const xml = musicXmlOf(music, names)
    for (const style of ['heavy-heavy', 'tick', 'short', 'none'])
      expect(xml).toContain(`<bar-style>${style}</bar-style>`)
    const { song } = readSong(songOfMusicXml(xml, 'bars.musicxml'))
    const text = JSON.stringify(song.music)
    for (const token of ['HeavyDouble', 'Tick', 'Short', 'Invisible']) expect(text).toContain(token)
  })
})
