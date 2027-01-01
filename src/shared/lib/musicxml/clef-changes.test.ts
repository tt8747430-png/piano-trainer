import { expect, it } from 'vitest'
import { mscxToMusicXml } from './mscx'
import { readMusicXml } from './read'

const half = (octave: number) =>
  `<note><pitch><step>C</step><octave>${octave}</octave></pitch><duration>2</duration><voice>1</voice><type>half</type></note>`
const rest = '<note><rest/><duration>2</duration><voice>1</voice><type>half</type></note>'
const bass = '<attributes><clef><sign>F</sign><line>4</line></clef></attributes>'
const treble = '<attributes><clef><sign>G</sign><line>2</line></clef></attributes>'

const musicXml = (...bars: string[]) => `<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">
${bars
  .map(
    (bar, index) =>
      `<measure number="${index + 1}">${index === 0 ? '<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>' : ''}${bar}</measure>`,
  )
  .join('')}
</part></score-partwise>`

const chord =
  '<Chord><durationType>half</durationType><Note><pitch>60</pitch><tpc>14</tpc></Note></Chord>'
const clef = '<Clef><concertClefType>F</concertClefType></Clef>'
const mscx = (first: string) =>
  mscxToMusicXml(
    `<museScore version="4.20"><Score><Part><Staff id="1"/></Part><Staff id="1"><Measure><voice>${first}</voice></Measure><Measure><voice>${chord}${chord}</voice></Measure></Staff></Score></museScore>`,
  )

it('opens with the clef that follows a rest', () => {
  const score = readMusicXml(musicXml(rest + bass + half(3)))

  expect([score.staves[0]?.clef, score.leftOut]).toEqual(['bass', {}])
})

it.each([
  [
    'before its first note',
    musicXml(half(5) + half(5), bass + half(3) + half(3)),
    [undefined, 'bass'],
    undefined,
  ],
  [
    'after the last note of the bar before',
    musicXml(half(5) + half(5) + bass, half(3) + half(3)),
    [undefined, 'bass'],
    undefined,
  ],
  [
    'after a rest that opens it',
    musicXml(half(5) + half(5), rest + bass + half(3)),
    [undefined, 'bass'],
    undefined,
  ],
  [
    'from the bar after one it changes inside',
    musicXml(half(5) + bass + half(3), half(3) + half(3)),
    [undefined, 'bass'],
    1,
  ],
  [
    'not at all when the clef comes back',
    musicXml(half(5) + bass + half(3) + treble, half(5) + half(5)),
    [undefined, undefined],
    1,
  ],
  ['after the last note in MuseScore', mscx(chord + chord + clef), [undefined, 'bass'], undefined],
  ['from the next bar in MuseScore', mscx(chord + clef + chord), [undefined, 'bass'], 1],
])('sets a bar’s new clef %s', (_, xml, clefs, left) => {
  const score = readMusicXml(xml)

  expect(score.bars.map((bar) => bar.clefs?.[0])).toEqual(clefs)
  expect(score.leftOut).toEqual(left ? { clefs: left } : {})
})
