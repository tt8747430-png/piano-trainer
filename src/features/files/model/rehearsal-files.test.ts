import { expect, it } from 'vitest'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx, readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const xmlOf = (lines: readonly string[], headings: readonly string[] = []) => {
  const music: PieceMusic = {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: [...lines],
    staves: [{ notes: 'C5/4 D5/4 E5/4 F5/4 G5/4' }],
    leadSheet: true,
  }
  return musicXmlOf(music, { title: 'Marks', headings, staffNames: [], piano: 'Piano' })
}
const linesBack = (xml: string) => writeDraft(draftOfScore(readMusicXml(xml)).draft).lines.join(' ')
const marksIn = (text: string) => text.match(/Reh\S*/g)

it.each([
  ['MusicXML', (xml: string) => xml],
  ['a MuseScore file', (xml: string) => mscxToMusicXml(musicXmlToMscx(xml))],
])('carries rehearsal marks through %s', (_, again) => {
  const lines = '{verse} Reh C Reh:# D Reh:F E Reh:bar F No12 Reh:7 G'
  expect(marksIn(linesBack(again(xmlOf([lines]))))).toEqual(marksIn(lines))
})

it('keeps a section named by a number a section', () => {
  const { bars } = readMusicXml(xmlOf(['{part label=1} C D', '{part label=2} E F G'], ['1', '2']))
  expect(bars.map((bar) => bar.rehearsal)).toEqual(['1', undefined, '2', undefined, undefined])
  expect(bars.some((bar) => bar.rehearsalMark)).toBe(false)
})
