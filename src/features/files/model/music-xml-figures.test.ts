import { expect, it } from 'vitest'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const LINE = 'C5/2[fb:%236%204] D5/2[fb:(7)]'
const FIGURED: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: LINE }],
  leadSheet: true,
}

it('writes figured bass to MusicXML and reads it back', () => {
  const xml = musicXmlOf(FIGURED, { title: 'Bass', headings: [], staffNames: [], piano: 'Piano' })
  expect(xml.replace(/\s*\n\s*/g, '')).toContain(
    '<figure><prefix>sharp</prefix><figure-number>6</figure-number></figure><figure><figure-number>4</figure-number></figure>',
  )
  expect(writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes).toBe(LINE)
})
