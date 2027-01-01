import { expect, it } from 'vitest'
import { printedChord, readChordSymbol } from '@piano/music'
import { harmonyXml } from './harmony'
import { mscxToMusicXml, musicXmlToMscx } from './mscx'
import { readMusicXml } from './read'

it.each([
  ['a chord', '<root>14</root><name>m7</name>', ['Cm7'], {}],
  ['N.C.', '<name>N.C.</name>', [null], {}],
  ['NC in the form of version 4.6', '<harmonyInfo><name>NC</name></harmonyInfo>', [null], {}],
  ['a chord the app can’t read', '<root>14</root><name>foo</name>', [], { chords: 1 }],
  ['a symbol without a root', '<harmonyType>1</harmonyType><name>viio</name>', [], { chords: 1 }],
])('reads %s above a MuseScore staff', (_, harmony, chords, leftOut) => {
  const score = readMusicXml(
    mscxToMusicXml(`<museScore version="4.20"><Score><Part><Staff id="1"/></Part><Staff id="1"><Measure><voice>
<Harmony>${harmony}</Harmony><Chord><durationType>whole</durationType><Note><pitch>60</pitch><tpc>14</tpc></Note></Chord>
</voice></Measure></Staff></Score></museScore>`),
  )

  expect(score.chords.map(({ chord }) => chord && printedChord(chord))).toEqual(chords)
  expect(score.leftOut).toEqual(leftOut)
})

const staffUnder = (harmony: string) =>
  `<museScore version="4.20"><Score><Part><Staff id="1"/></Part><Staff id="1"><Measure><voice>
<Harmony>${harmony}</Harmony><Chord><durationType>whole</durationType><Note><pitch>60</pitch><tpc>14</tpc></Note></Chord>
</voice></Measure></Staff></Score></museScore>`

it.each([
  ['hidden', '<visible>0</visible><root>14</root><name>m7</name>', 'hidden'],
  ['in brackets', '<leftParen/><root>14</root><name>m7</name><rightParen/>', 'bracketed'],
  ['plain', '<root>14</root><name>m7</name>', undefined],
])('keeps a chord symbol %s in a MuseScore file', (_, harmony, look) => {
  const [chord] = readMusicXml(mscxToMusicXml(staffUnder(harmony))).chords
  expect(chord?.look).toBe(look)
})

it.each(['hidden', 'bracketed', undefined] as const)(
  'writes a %s chord symbol so that it reads the same',
  (look) => {
    const chord = readChordSymbol('Dm7/A')
    const written = `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes>${chord ? harmonyXml(chord, 0, look) : ''}<note><pitch><step>D</step><octave>4</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note></measure></part></score-partwise>`
    const [again] = readMusicXml(mscxToMusicXml(musicXmlToMscx(written))).chords
    expect(again?.look).toBe(look)
    expect(again?.chord && printedChord(again.chord)).toBe('Dm7/A')
  },
)

it.each([
  ['its instrument', '<Instrument><useDrumset>1</useDrumset></Instrument><Staff id="1"/>'],
  ['its staff', '<Staff id="1"><StaffType group="percussion"/></Staff>'],
])('counts the notes of a drum staff known by %s, and plays none as a piano’s', (_, part) => {
  const chord = (inside: string) =>
    `<Chord>${inside}<durationType>half</durationType><Note><pitch>38</pitch><tpc>16</tpc></Note></Chord>`
  const { notes, leftOut } = readMusicXml(
    mscxToMusicXml(
      `<museScore version="4.20"><Score><Part>${part}</Part><Staff id="1"><Measure><voice>${chord('')}${chord('<acciaccatura/>')}${chord('')}</voice></Measure></Staff></Score></museScore>`,
    ),
  )
  expect(notes).toEqual([])
  expect(leftOut).toEqual({ notes: 3 })
})
