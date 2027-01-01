import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { mscxToMusicXml } from './mscx'
import { readMusicXml } from './read'

const clef = (number: number, sign: string, line: number) =>
  `<clef number="${number}"><sign>${sign}</sign><line>${line}</line></clef>`
const half = (step: string, staff: number) =>
  `<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>2</duration><voice>${staff}</voice><type>half</type><staff>${staff}</staff></note>`
const BACK = '<backup><duration>4</duration></backup>'

const guitar = (clefs: string, staves: number, music: string) =>
  readMusicXml(`<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Guitar</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions><staves>${staves}</staves>${clefs}</attributes>${music}</measure></part></score-partwise>`)

const notation = half('E', 1) + half('G', 1)
const tab = (number: number) => half('E', number) + half('G', number)

it.each([
  [
    'below its notation',
    guitar(clef(1, 'G', 2) + clef(2, 'TAB', 5), 2, notation + BACK + tab(2)),
    ['treble'],
    { tablature: 1 },
    2,
  ],
  [
    'above its notation',
    guitar(clef(1, 'TAB', 5) + clef(2, 'F', 4), 2, tab(1) + BACK + half('E', 2) + half('G', 2)),
    ['bass'],
    { tablature: 1 },
    2,
  ],
  ['on its own', guitar(clef(1, 'TAB', 5), 1, notation), ['treble-8vb'], {}, 2],
  ['on its own for a bass guitar', guitar(clef(1, 'TAB', 4), 1, notation), ['bass-8vb'], {}, 2],
  [
    'with notes of its own',
    guitar(clef(1, 'G', 2) + clef(2, 'TAB', 5), 2, notation + BACK + half('C', 2) + half('D', 2)),
    ['treble', 'treble-8vb'],
    {},
    4,
  ],
])('reads tablature %s', (_, score, clefs, leftOut, notes) => {
  expect(score.staves.map((staff) => staff.clef)).toEqual(clefs)
  expect(score.parts.map((part) => part.staves.length)).toEqual([clefs.length])
  expect(score.leftOut).toEqual(leftOut)
  expect(score.notes).toHaveLength(notes)
  expect(score.bars.map((bar) => bar.ticks)).toEqual([4 * TICKS_PER_BEAT])
})

it.each([
  ['its clef', '<clef staff="2">TAB</clef>', '<Staff id="2"/>'],
  ['its kind', '', '<Staff id="2"><StaffType group="tablature"/></Staff>'],
])('knows a MuseScore tablature staff by %s', (_, instrument, second) => {
  const staff = (id: number) =>
    `<Staff id="${id}"><Measure><voice><Chord><durationType>whole</durationType><Note><pitch>64</pitch><tpc>18</tpc></Note></Chord></voice></Measure></Staff>`
  const score = readMusicXml(
    mscxToMusicXml(
      `<museScore version="4.20"><Score><Part><Staff id="1"/>${second}<Instrument>${instrument}</Instrument></Part>${staff(1)}${staff(2)}</Score></museScore>`,
    ),
  )
  expect(score.staves).toHaveLength(1)
  expect(score.leftOut).toEqual({ tablature: 1 })
})
