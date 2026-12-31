import { expect, it } from 'vitest'
import { endingLabel } from '@piano/music'
import { barsOf, readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx, readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const HYMN: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} |: C [1-4 C :| [5"Last <verse>" C'],
  staves: [{ notes: 'C5/1 | D5/1 | E5/1' }],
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
])('keeps endings for several times and their own words in a %s file', (_, xml) => {
  const bars = barsOf(draftOfScore(readMusicXml(xml)).draft).map(({ bar }) => bar)
  expect(bars.map(({ ending }) => ending)).toEqual([undefined, 1, 5])
  expect(bars.slice(1).map(endingLabel)).toEqual(['1.–4.', 'Last <verse>'])
})
