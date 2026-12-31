import { expect, it } from 'vitest'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const figured = (notes: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes }],
  leadSheet: true,
})

const LINE = 'C5/2[fb:%236%204] D5/2[fb:(7)]'

it('writes figured bass to MusicXML and reads it back', () => {
  const xml = musicXmlOf(figured(LINE), {
    title: 'Bass',
    headings: [],
    staffNames: [],
    piano: 'Piano',
  })
  expect(xml.replace(/\s*\n\s*/g, '')).toContain(
    '<figure><prefix>sharp</prefix><figure-number>6</figure-number></figure><figure><figure-number>4</figure-number></figure>',
  )
  expect(writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes).toBe(LINE)
})

it.each(['C5/4[fb:4] r/2@3[fb:3]', 'C5/4 r/2@3[fb:3]', 'C5/4[fb:5] r/3@2[fb:6] r/1@4[fb:7]'])(
  'keeps the figures that change under a held note: %s',
  (notes) => {
    const names = { title: 'Bass', headings: [], staffNames: [], piano: 'Piano' }
    const xml = musicXmlOf(figured(notes), names)
    expect(writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes).toBe(notes)
  },
)
