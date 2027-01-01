import { expect, it } from 'vitest'
import { printedChord } from '@piano/music'
import { mscxToMusicXml } from './mscx'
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
