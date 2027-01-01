import { expect, it } from 'vitest'
import { readMusicXml } from './read'

const grace = (step: string, inside = '', chord = '') =>
  `<note><grace/>${chord}<pitch><step>${step}</step><octave>5</octave></pitch><voice>1</voice><type>eighth</type>${inside}</note>`
const whole =
  '<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note>'
const fingered = '<notations><technical><fingering>2</fingering></technical></notations>'

it.each([
  ['none of a plain grace note', grace('D') + whole, {}, [74]],
  [
    'a grace chord, whose notes follow each other',
    grace('D') + grace('F', '', '<chord/>') + whole,
    { marks: 1 },
    [74, 77],
  ],
  ['a grace note’s fingering', grace('D', fingered) + whole, { marks: 1 }, [74]],
  ['grace notes with no note after them', whole + grace('D') + grace('E'), { marks: 2 }, undefined],
])('counts what it leaves out: %s', (_, music, leftOut, graces) => {
  const score = readMusicXml(`<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes>${music}</measure></part></score-partwise>`)

  expect(score.leftOut).toEqual(leftOut)
  expect(score.notes[0]?.marks?.grace?.map(({ midi }) => midi)).toEqual(graces)
})
