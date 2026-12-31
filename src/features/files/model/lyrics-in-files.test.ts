import { expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx, readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const HYMN: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1 | G5/1 A5/1 G5/1 F5/1' }],
  lyrics: ['One two *Glo- ri- a* three', 'Glo- ri‿in ~ ~ ex- cel‿e- sis', 'Two more ~ ~ ~ words'],
  lyricsOn: 0,
  leadSheet: true,
}

const written = musicXmlOf(writeDraft(readDraft(HYMN)), {
  title: 'Hymn',
  headings: [],
  staffNames: [],
  piano: 'Piano',
})

it.each([
  ['MusicXML', written],
  ['MuseScore', mscxToMusicXml(musicXmlToMscx(written))],
])('keeps chorus words and two syllables on one note in a %s file', (_, xml) => {
  expect(writeDraft(draftOfScore(readMusicXml(xml)).draft).lyrics).toEqual(HYMN.lyrics)
})
