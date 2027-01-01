import { expect, it } from 'vitest'
import { readMusicXml } from './read'

const whole =
  '<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note>'
const read = (direction: string) =>
  readMusicXml(`<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes>${direction}${whole}</measure></part></score-partwise>`)
const said = (words: string, sound = '') =>
  `<direction><direction-type><words>${words}</words></direction-type>${sound}</direction>`

it.each([
  ['Da Capo', '', { jump: 'dc' }],
  ['Da Capo al Fine', '', { jump: 'dc-fine' }],
  ['DC al Coda', '', { jump: 'dc-coda' }],
  ['Dal Segno', '', { jump: 'ds' }],
  ['dal segno al fine', '', { jump: 'ds-fine' }],
  ['Dal Segno al Coda', '', { jump: 'ds-coda' }],
  ['D.C. al Fine senza rep.', '<sound dacapo="yes"/>', { jump: 'dc-fine' }],
  ['С начала', '<sound dacapo="yes"/>', { jump: 'dc' }],
  ['Sign', '<sound dalsegno="segno"/>', { jump: 'ds' }],
  ['Fin', '<sound fine="yes"/>', { fine: true }],
  ['al Coda', '<sound tocoda="coda"/>', { toCoda: true }],
])('reads “%s” as a jump', (words, sound, expected) => {
  const score = read(said(words, sound))

  expect(score.bars[0]).toMatchObject(expected)
  expect(score.notes[0]?.marks?.text).toBeUndefined()
})

it('reads a coda sign that sends the player away as To Coda', () => {
  const sign =
    '<direction><direction-type><coda/></direction-type><sound tocoda="coda"/></direction>'

  expect(read(sign).bars[0]).toMatchObject({ toCoda: true })
  expect(read(sign).bars[0]?.coda).toBeUndefined()
})

it.each([
  ['80', undefined],
  ['c. 80', 'approx'],
  ['ca. 80', 'approx'],
  ['circa 80-88', 'approx'],
])('reads a metronome mark of %s', (perMinute, look) => {
  const score = read(
    `<direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${perMinute}</per-minute></metronome></direction-type></direction>`,
  )

  expect([score.tempo, score.tempoLook]).toEqual([80, look])
})
