import { expect, it } from 'vitest'
import { notate } from '@piano/music/notation'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import {
  mscxToMusicXml,
  musicXmlToMscx,
  readMusicXml,
  scoreToMusicXml,
} from '@/shared/lib/musicxml'
import { draftMusic } from './draft-music'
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

it('writes a rehearsal mark of any characters and reads it back unchanged', () => {
  const song: PieceMusic = {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
  }
  const score = notate(draftMusic(readDraft(song)), {})
  const marked = score.measures.map((measure) => ({ ...measure, rehearsal: 'A & B <C>' }))
  const { bars } = readMusicXml(scoreToMusicXml({ ...score, measures: marked }))
  expect(bars.map((bar) => bar.rehearsal)).toEqual(['A & B <C>'])
})

it('keeps a section named by a number a section', () => {
  const { bars } = readMusicXml(xmlOf(['{part label=1} C D', '{part label=2} E F G'], ['1', '2']))
  expect(bars.map((bar) => bar.rehearsal)).toEqual(['1', undefined, '2', undefined, undefined])
  expect(bars.some((bar) => bar.rehearsalMark)).toBe(false)
})

const barUnder = (mark: string | undefined) =>
  `<measure>${mark === undefined ? '' : `<direction><direction-type><rehearsal>${mark}</rehearsal></direction-type></direction>`}<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><type>whole</type></note></measure>`

it.each([
  [
    'words longer than a letter',
    ['Andante cantabile', 'Più mosso'],
    ['Andante cantabile', 'Più mosso'],
  ],
  ['words over the only section', ['Andante cantabile'], ['Andante cantabile']],
  ['a verse where nothing is written', [undefined], ['verse']],
])('keeps %s of another app’s score', (_, marks, sections) => {
  const score = readMusicXml(
    `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${marks.map(barUnder).join('')}</part></score-partwise>`,
  )
  expect(draftOfScore(score).draft.sections.map(({ mark }) => mark.label ?? mark.kind)).toEqual(
    sections,
  )
})
