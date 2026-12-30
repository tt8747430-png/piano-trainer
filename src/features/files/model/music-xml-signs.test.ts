import { expect, it } from 'vitest'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const music = (notes: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes }],
  leadSheet: true,
})
const xmlOf = (notes: string) =>
  musicXmlOf(music(notes), { title: 'Signs', headings: [], staffNames: [], piano: 'Piano' })
const readBack = (xml: string) =>
  writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes

it.each([
  ['a trill line', 'C5/1[tr~] D5/1[tr~] E5/2'],
  ['a trill line on one note', 'C5/1[tr~] D5/1 E5/2'],
  ['a feathered beam', 'C5/.5[facc] D5/.5 E5/1 F5/2'],
  ['a text for the whole system', 'C5/2[txt:abc,systext] D5/2'],
  ['an editorial dynamic', 'C5/2[dyned,p] D5/2'],
  ['a tremolo of five strokes between two notes', 'C5/2[ftrem5] D5/2'],
  ['a slash on the beat', 'C5/1[slash] D5/1 E5/2'],
])('carries %s through MusicXML', (_, notes) => {
  expect(readBack(xmlOf(notes))).toBe(notes)
})

it('writes a trill line as a trill and its wavy line', () => {
  const xml = xmlOf('C5/1[tr~] D5/1[tr~] E5/2')
  expect(
    xml
      .match(/<trill-mark|<wavy-line[^>]*type="\w+"/g)
      ?.map((each) => each.replace(/ .*type/, ' type')),
  ).toEqual(['<trill-mark', '<wavy-line type="start"', '<wavy-line type="stop"'])
})
