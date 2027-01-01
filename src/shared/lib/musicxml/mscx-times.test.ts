import { expect, it } from 'vitest'
import { mscxToMusicXml, musicXmlToMscx } from './mscx'
import { readMusicXml } from './read'

const musicXml = (time: string, eighths: number) => `<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>2</divisions><time>${time}</time></attributes>
${'<note><pitch><step>C</step><octave>5</octave></pitch><duration>1</duration><voice>1</voice><type>eighth</type></note>'.repeat(eighths)}
</measure></part></score-partwise>`

const pairs = (...beats: number[]) =>
  beats.map((count) => `<beats>${count}</beats><beat-type>8</beat-type>`).join('')

it.each([
  ['5/8 in groups of 3 and 2', pairs(3, 2), 5, { meter: '5/8', grouping: [3, 2] }, [12]],
  [
    '7/8 in groups of 2, 2 and 3',
    pairs(2, 2, 3),
    7,
    { meter: '7/8', grouping: [2, 2, 3] },
    [8, 16],
  ],
  ['3+2/8', '<beats>3+2</beats><beat-type>8</beat-type>', 5, { meter: '3+2/8' }, [12]],
  ['6/8', pairs(6), 6, { meter: '6/8' }, []],
])('carries %s through a MuseScore file', (_, time, eighths, expected, breaks) => {
  const mscx = musicXmlToMscx(musicXml(time, eighths))
  const again = readMusicXml(mscxToMusicXml(mscx))

  expect(again).toMatchObject(expected)
  expect(again.grouping).toEqual('grouping' in expected ? expected.grouping : undefined)
  expect(mscx).toContain(`<sigN>${eighths}</sigN><sigD>8</sigD>`)
  expect(
    [...mscx.matchAll(/<Node pos="(\d+)" action="273"\/>/g)].map(([, pos]) => Number(pos)),
  ).toEqual(breaks)
})

it.each([
  ['shorter than its time', 3, 'len="3/8"'],
  ['as long as its time', 6, '<Measure><'],
  ['longer than its time', 7, 'len="7/8"'],
])('tells MuseScore the length of a bar %s', (_, eighths, expected) => {
  const mscx = musicXmlToMscx(musicXml(pairs(6), eighths))

  expect(mscx).toContain(expected)
  expect(readMusicXml(mscxToMusicXml(mscx)).bars[0]?.ticks).toBe(eighths * 3360)
})
