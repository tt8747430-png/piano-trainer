import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readMusicXml } from './read'

const scoreOf = (...bars: readonly string[]) =>
  readMusicXml(`<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1">${bars
    .map(
      (bar, i) =>
        `<measure number="${i + 1}">${i === 0 ? '<attributes><divisions>1</divisions></attributes>' : ''}${bar}</measure>`,
    )
    .join('')}</part></score-partwise>`)

const note = (step: string, beats: number, notations = '') =>
  `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>${beats}</duration><voice>1</voice><notations>${notations}</notations></note>`
const grace = (step: string, notations = '') =>
  `<note><grace/><pitch><step>${step}</step><octave>5</octave></pitch><voice>1</voice><type>eighth</type><notations>${notations}</notations></note>`
const tied = (type: string) => `<tied type="${type}"/>`
const slide = (type: string) => `<glissando type="${type}" number="1" line-type="wavy"/>`
const slur = (type: string, number = 1) => `<slur type="${type}" number="${number}"/>`

it('keeps a glissando written on the last of two tied notes', () => {
  const { notes } = scoreOf(
    note('C', 4, tied('start')),
    note('C', 2, tied('stop') + slide('start')) + note('G', 2, slide('stop')),
  )
  expect(notes.map((n) => n.marks?.glissando)).toEqual(['wavy', undefined])
})

it.each([
  [
    'from the note before',
    note('C', 2, slur('start')) + grace('D', slur('stop')) + note('E', 2),
    [[0, 2, undefined]],
  ],
  [
    'where another begins',
    note('C', 2, slur('start')) +
      grace('D', slur('stop') + slur('start')) +
      note('E', 2, slur('stop')),
    [
      [0, 2, undefined],
      [2, 2, 0],
    ],
  ],
  [
    'and runs among the grace notes',
    note('C', 2) + grace('D', slur('start')) + grace('E', slur('stop')) + note('F', 2),
    [[2, 2, 0]],
  ],
])('ends a slur at the grace note’s own note when it stops on one %s', (_, bar, curves) => {
  expect(
    scoreOf(bar).spans.flatMap(({ span }) =>
      span.kind === 'slur'
        ? [[span.from / TICKS_PER_BEAT, span.to / TICKS_PER_BEAT, span.grace]]
        : [],
    ),
  ).toEqual(curves)
})

const placed = (step: string, staff: number, inside = '', beats = 4) =>
  `<note>${inside}<pitch><step>${step}</step><octave>5</octave></pitch><duration>${beats}</duration><voice>1</voice><staff>${staff}</staff></note>`

it('strikes a chord written across two staves together, each note on its own staff', () => {
  const chord = placed('E', 1, '', 2) + placed('C', 2, '<chord/>', 2)
  const { notes } = scoreOf(`<attributes><staves>2</staves></attributes>${chord}${chord}`)
  expect(
    notes.map((n) => [n.staff, n.startTick / TICKS_PER_BEAT, n.durationTicks / TICKS_PER_BEAT]),
  ).toEqual([
    [0, 0, 2],
    [1, 0, 2],
    [0, 2, 2],
    [1, 2, 2],
  ])
})

it('plays the grace notes before a chord across two staves once', () => {
  const { notes } = scoreOf(
    `<attributes><staves>2</staves></attributes>${grace('D')}${placed('E', 1)}${placed('C', 2, '<chord/>')}`,
  )
  expect(notes.map((n) => n.marks?.grace?.length)).toEqual([1, undefined])
})
