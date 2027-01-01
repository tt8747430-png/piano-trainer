import { expect, it } from 'vitest'
import type { NoteMarks } from '@piano/music'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { musicXmlOf } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const named = (name: string, step: string) => ({
  name,
  music: `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note>`,
})
const scoreOf = (parts: readonly { readonly name: string; readonly music: string }[]) =>
  `<score-partwise version="4.0"><part-list>${parts.map(({ name }, at) => `<score-part id="P${at}"><part-name>${name}</part-name></score-part>`).join('')}</part-list>${parts.map(({ music }, at) => `<part id="P${at}"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${music}</measure></part>`).join('')}</score-partwise>`

const musicIn = (xml: string): PieceMusic => {
  const read = songOfMusicXml(xml, 'Song')
  if (!read.ok) throw new Error(read.problem)
  return read.song.music
}
const exported = (music: PieceMusic, staffNames: readonly string[] = []) =>
  musicXmlOf(music, { title: 'Song', headings: [], staffNames, piano: 'Piano' })
const WAYS = [
  ['MusicXML', (xml: string) => xml],
  ['a MuseScore file', (xml: string) => mscxToMusicXml(musicXmlToMscx(xml))],
] as const

it.each(WAYS)('keeps two voices of one name two voices through %s', (_, again) => {
  const music = musicIn(scoreOf([named('Soprano', 'E'), named('Soprano', 'C')]))
  const back = musicIn(again(exported(music, ['Soprano', 'Soprano'])))

  expect(back.staves).toEqual(music.staves)
  expect(back.leadSheet).toBe(true)
})

const quarters = (marks: NoteMarks): PieceMusic => {
  const draft = readDraft(
    musicIn(
      scoreOf([
        {
          name: 'Flute',
          music: ['C', 'D', 'E', 'F']
            .map(
              (step) =>
                `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>1</duration><voice>1</voice><type>quarter</type></note>`,
            )
            .join(''),
        },
      ]),
    ),
  )
  return writeDraft({
    ...draft,
    staves: draft.staves.map((staff) => ({
      ...staff,
      notes: staff.notes.map((note, at) => (at === 0 ? { ...note, marks } : note)),
    })),
  })
}
const firstMarks = (music: PieceMusic) => readDraft(music).staves[0]?.notes[0]?.marks

it.each(WAYS)('hides words and a dynamic in a way the format allows through %s', (_, again) => {
  const marks: NoteMarks = { text: 'near the bridge', dynamic: 'p', hidden: ['text', 'dynamic'] }
  const xml = exported(quarters(marks))

  expect(xml).not.toMatch(/<(words|dynamics)[^>]*print-object/)
  expect(new Set(firstMarks(musicIn(again(xml)))?.hidden)).toEqual(new Set(marks.hidden))
})

const TEMPO = (unit: string, printed: string, sounds: string) =>
  `<direction><direction-type><metronome><beat-unit>${unit}</beat-unit><per-minute>${printed}</per-minute></metronome></direction-type><sound tempo="${sounds}"/></direction>`

it.each([
  ['the speed it sounds at when the print is that speed rounded', 'half', '47', '93.34', 93.34],
  ['the printed speed when the two disagree', 'quarter', '60', '90', 60],
  ['the speed printed in full', 'quarter', '66.67', '66.67', 66.67],
])('opens at %s', (_, unit, printed, sounds, tempo) => {
  const { name, music } = named('Flute', 'C')
  const read = musicIn(scoreOf([{ name, music: TEMPO(unit, printed, sounds) + music }]))

  expect(read.tempo).toBeCloseTo(tempo, 2)
  expect(musicIn(exported(read)).tempo).toBeCloseTo(tempo, 2)
})

it('keeps the staccato on every note of a chord written as tied pieces', () => {
  const piece = (
    step: string,
    duration: number,
    type: string,
    tie: string,
    more = '',
    chord = '',
  ) =>
    `<note>${chord}<pitch><step>${step}</step><octave>4</octave></pitch><duration>${duration}</duration>${tie && `<tie type="${tie}"/>`}<voice>1</voice><type>${type}</type><notations>${tie && `<tied type="${tie}"/>`}${more}</notations></note>`
  const DOT = '<articulations><staccato/></articulations>'
  const xml = scoreOf([
    {
      name: 'Flute',
      music:
        piece('C', 1, 'quarter', 'start') +
        piece('E', 1, 'quarter', 'start', '', '<chord/>') +
        piece('C', 1, 'quarter', 'stop', DOT) +
        piece('E', 1, 'quarter', 'stop', '', '<chord/>') +
        piece('G', 1, 'quarter', '', '', '<chord/>') +
        piece('A', 2, 'half', ''),
    },
  ]).replace(
    '<part-list>',
    '<identification><encoding><software>Piano Trainer</software></encoding></identification><part-list>',
  )
  const notes = readDraft(musicIn(xml)).staves[0]?.notes ?? []

  expect(notes.map(({ midi, marks }) => [midi, marks?.articulations])).toEqual([
    [60, ['staccato']],
    [64, ['staccato']],
    [67, undefined],
    [69, undefined],
  ])
})

it.each(WAYS)('keeps a syllable sung on the second note of a tie through %s', (_, again) => {
  const sung = (tie: string, verses: readonly string[]) =>
    `<note><pitch><step>C</step><octave>5</octave></pitch><duration>2</duration><tie type="${tie}"/><voice>1</voice><type>half</type><notations><tied type="${tie}"/></notations>${verses.map((text, at) => text && `<lyric number="${at + 1}"><syllabic>single</syllabic><text>${text}</text></lyric>`).join('')}</note>`
  const music = musicIn(
    scoreOf([{ name: 'Soprano', music: sung('start', ['Lord', 'Ti']) + sung('stop', ['', 'ne']) }]),
  )
  const words = (song: PieceMusic) =>
    readDraft(song).staves[0]?.notes.map(({ lyrics }) => lyrics?.map((each) => each?.text))
  const SUNG = [
    ['Lord', 'Ti'],
    [undefined, 'ne'],
  ]

  expect(words(music)).toEqual(SUNG)
  expect(readDraft(music).spans.map(({ kind }) => kind)).toEqual(['tie'])
  expect(words(musicIn(again(exported(music, ['Soprano']))))).toEqual(SUNG)
})
