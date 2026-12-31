import { describe, expect, it } from 'vitest'
import { layoutOf, notationLayoutOf, readDraft, type PieceMusic } from '@/entities/piece'
import { notate, scoreToMei } from '@piano/music/notation'
import { readSong } from '../testing/read-song'
import { draftMusic } from './draft-music'
import { musicXmlOf } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const meiOf = (music: PieceMusic) =>
  scoreToMei(notate(draftMusic(readDraft(music)), notationLayoutOf(layoutOf(music))))

const shownTimes = (mei: string) =>
  [...mei.matchAll(/<(?:scoreDef|measure)[^>]*meter\.count="(\d+)"[^>]*>/g)]
    .filter(([tag]) => !tag.includes('meter.visible="false"'))
    .map(([, count]) => count)

describe('senza misura in the engraving', () => {
  it('draws no time signature in an unmeasured song, where each bar is as long as its notes', () => {
    const free: PieceMusic = {
      key: 'C',
      meter: '4/4',
      timeHidden: true,
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C G@3 C@5'],
      staves: [{ notes: 'C5/4 | G4/3 | C5/4 C5/1 |' }],
    }
    expect(shownTimes(meiOf(free))).toEqual([])
  })

  it('hides the time from a hidden change and shows it again at the next change', () => {
    const music: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C {meter=3/4 hidden} G {meter=4/4} C'],
      staves: [{ notes: 'C5/4 | G4/3 | C5/4 |' }],
    }
    expect(shownTimes(meiOf(music))).toEqual(['4', '4'])
  })
})

describe('metres that alternate, in the engraving and in MusicXML', () => {
  const music: PieceMusic = {
    key: 'C',
    meter: '3/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} {meter=3/4 with=2/4} C {meter=2/4} G {meter=3/4} C {meter=4/4} G'],
    staves: [{ notes: 'C5/3 | G4/2 | C5/3 | G4/4 |' }],
  }

  it('prints both metres once, and no sign at the bars they announced', () => {
    const mei = meiOf(music)
    expect(mei).toContain(
      '<meterSigGrp func="alternating"><meterSig count="3" unit="4"/><meterSig count="2" unit="4"/></meterSigGrp>',
    )
    expect(shownTimes(mei)).toEqual(['3', '4'])
  })

  it('keeps the pattern through MusicXML', () => {
    const xml = musicXmlOf(music, { title: '', headings: [], staffNames: [], piano: 'Piano' })
    expect(xml).toContain('<interchangeable>')
    const parts = xml.match(/<part id=/g)?.length ?? 0
    expect(xml.match(/<time print-object="no">/g)).toHaveLength(2 * parts)
    const { song } = readSong(songOfMusicXml(xml, 'turns.musicxml'))
    expect(JSON.stringify(song.music)).toContain('{meter=3/4 with=2/4}')
    expect(JSON.stringify(song.music)).toMatch(/\{meter=2\/4\} .*\{meter=3\/4\} .*\{meter=4\/4\}/)
  })
})

describe('an open metre with a printed X', () => {
  const music: PieceMusic = {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C {meter=4/4 hidden=x} G {meter=4/4} C'],
    staves: [{ notes: 'C5/4 | G4/4 | C5/4 |' }],
  }
  const OPEN = 'meter.count="0" meter.unit="4" meter.form="num"'

  it('is engraved once, as the lone nought the page turns into an X', () => {
    expect(meiOf(music).split(OPEN)).toHaveLength(2)
  })

  it('ends where the same metre is written again, and prints it', () => {
    expect(shownTimes(meiOf(music))).toEqual(['4', '0', '4'])
  })

  it('is engraved at the opening too', () => {
    const lines = ['{verse} {meter=4/4 hidden=x} C G C']
    expect(meiOf({ ...music, timeHidden: true, lines }).split(OPEN)).toHaveLength(2)
  })

  it('keeps its X through MusicXML', () => {
    const xml = musicXmlOf(music, { title: '', headings: [], staffNames: [], piano: 'Piano' })
    expect(xml).toContain('<senza-misura>X</senza-misura>')
    const { song } = readSong(songOfMusicXml(xml, 'open.musicxml'))
    expect(JSON.stringify(song.music)).toContain('{meter=4/4 hidden=x}')
  })
})
