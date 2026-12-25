import { describe, expect, it } from 'vitest'
import { flowCasts, focusFlow, splitFlow, type PieceMusic } from '@/entities/piece'
import { musicXmlToMscx, mscxToMusicXml, readMusicXml } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { readSong } from '../testing/read-song'
import { songOfMusicXml } from './song-of-music-xml'

const SUITE: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G', '{chorus} {key=G} {meter=3/4} G D'],
  staves: [{ notes: 'C5/4 | G4/4 | B4/3 | A4/3' }],
}

const names: SongFileNames = { title: 'Suite', headings: [], staffNames: [], piano: 'Piano' }

describe('movements in MusicXML', () => {
  it('writes a movement as its own file, its title the movement title, bars numbered afresh', () => {
    const second = focusFlow(splitFlow(SUITE, 2), 'f2')
    const xml = musicXmlOf(second, { ...names, movement: 'Finale' })
    expect(xml).toContain('<work-title>Suite</work-title>')
    expect(xml).toContain('<movement-title>Finale</movement-title>')
    expect(xml).toMatch(/<measure number="1"/)
    expect(readMusicXml(xml)).toMatchObject({ title: 'Suite', movement: 'Finale' })
  })

  it('reads a movement title apart from the work title into the song’s movement', () => {
    const xml = musicXmlOf(SUITE, { ...names, movement: 'Allegro' })
    const { song } = readSong(songOfMusicXml(xml, 'suite.musicxml'))
    expect(song.title).toBe('Suite')
    expect(flowCasts(song.music)).toEqual([{ id: 'f1', title: 'Allegro' }])
  })

  it('keeps the movement’s title through MuseScore', () => {
    const mscx = musicXmlToMscx(musicXmlOf(SUITE, { ...names, movement: 'Allegro' }))
    expect(readMusicXml(mscxToMusicXml(mscx))).toMatchObject({
      title: 'Suite',
      movement: 'Allegro',
    })
  })

  it('keeps the opus number through MuseScore', () => {
    const mscx = musicXmlToMscx(musicXmlOf(SUITE, { ...names, opus: 'Hob. 1' }))
    expect(mscx).toContain('<metaTag name="workNumber">Hob. 1</metaTag>')
    expect(readMusicXml(mscxToMusicXml(mscx))).toMatchObject({ title: 'Suite', opus: 'Hob. 1' })
  })

  it('reads a file whose movement title is its title as a song of one untitled movement', () => {
    const { song } = readSong(songOfMusicXml(musicXmlOf(SUITE, names), 'suite.musicxml'))
    expect(flowCasts(song.music)).toEqual([{ id: 'f1' }])
  })
})
