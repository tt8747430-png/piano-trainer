import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx, readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const figured = (notes: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: [
    `{verse} ${notes
      .split('|')
      .map(() => 'C')
      .join(' ')}`,
  ],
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

const FORMATS: readonly [string, (xml: string) => string][] = [
  ['MusicXML', (xml) => xml],
  ['MuseScore', (xml) => mscxToMusicXml(musicXmlToMscx(xml))],
]

it.each(
  FORMATS.flatMap(([format, through]) =>
    [
      LINE,
      'C5/4[fb:4] r/2@3[fb:3]',
      'C5/4 r/2@3[fb:3]',
      'C5/4[fb:5] r/3@2[fb:6] r/1@4[fb:7]',
      'C5/2[fb:4-3] r/2[fb:b6]',
      'C5/2[fb:6%20%234-3] D5/2[fb:5]',
      'C5/3[fb:(9-8)] D5/1',
      'C5/4[fb:9-8%20r%3D6] | D5/4',
      'C5/1[fb:7-6%205%204-%23%20r%3D2] D5/1 E5/2',
      'C5/4 r/2@3[fb:4-3]',
      'C5/2[fb:4-3%20r%3D2] D5/2[fb:6]',
    ].map((notes) => ({ format, notes, through })),
  ),
)('keeps the figures through a $format file: $notes', ({ notes, through }) => {
  const names = { title: 'Bass', headings: [], staffNames: [], piano: 'Piano' }
  const xml = through(musicXmlOf(figured(notes), names))
  expect(writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes).toBe(notes)
})

it('writes a suspension as two figures joined by an extend line', () => {
  const names = { title: 'Bass', headings: [], staffNames: [], piano: 'Piano' }
  const xml = musicXmlOf(figured('C5/4[fb:6%204-3]'), names).replace(/\s*\n\s*/g, '')
  expect([...xml.matchAll(/<figured-bass>.*?<\/figured-bass>/g)].map(([each]) => each)).toEqual([
    `<figured-bass><figure><figure-number>6</figure-number></figure><figure><figure-number>4</figure-number><extend type="start"/></figure><duration>${2 * TICKS_PER_BEAT}</duration></figured-bass>`,
    `<figured-bass><figure/><figure><figure-number>3</figure-number><extend type="stop"/></figure><duration>${2 * TICKS_PER_BEAT}</duration></figured-bass>`,
  ])
  const mscx = musicXmlToMscx(xml).replace(/\s*\n\s*/g, '')
  expect(mscx).toContain('<digit>4</digit><continuationLine>2</continuationLine>')
})

it('keeps the left hand under a figure in an empty bar through a MuseScore file', () => {
  const names = { title: 'Bass', headings: [], staffNames: [], piano: 'Piano' }
  const { staves: _staves, leadSheet: _leadSheet, ...song } = figured('C')
  const piano: PieceMusic = { ...song, hands: { rh: 'r/4@1[fb:6]', lh: 'C3/4' } }
  const again = readMusicXml(mscxToMusicXml(musicXmlToMscx(musicXmlOf(piano, names))))
  expect(again.bars.map((bar) => bar.ticks)).toEqual([4 * TICKS_PER_BEAT])
  expect(again.notes.map((n) => n.startTick)).toEqual([0])
})
