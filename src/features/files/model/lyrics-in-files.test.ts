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

it('writes above the staff only the lyrics of the voice that stands there', () => {
  const xml = musicXmlOf(
    {
      ...HYMN,
      staves: [{ notes: 'C5/4 v2:E4/4@1 | C5/4 v2:E4/4@5' }],
      lyrics: ['high'],
      words: [{ on: 0, voice: 2, verses: ['low'] }],
      layouts: { score: { lyricsPlaces: { staff0: { 1: 'above' } } } },
    },
    { title: 'Hymn', headings: [], staffNames: [], piano: 'Piano' },
  )
  const placed = [...xml.matchAll(/<lyric ([^>]*)>.*?<text[^>]*>(.*?)<\/text>/gs)].map(
    ([, attrs = '', text]) => [text, attrs.includes('placement="above"')],
  )
  expect(placed).toEqual([
    ['high', true],
    ['low', false],
  ])
})
