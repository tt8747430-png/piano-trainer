import { expect, it } from 'vitest'
import { keySignature } from '@piano/music'
import { readMusicXml } from './read'

const WHOLE = 40_320

const whole = (octave: number) =>
  `<note><pitch><step>C</step><octave>${octave}</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note>`
const attributes = (inside: string) => `<attributes>${inside}</attributes>`
const opening = attributes(
  '<divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time>',
)
const key = (fifths: number) => attributes(`<key><fifths>${fifths}</fifths></key>`)

const score = (...parts: readonly (readonly string[])[]) =>
  readMusicXml(
    `<score-partwise version="4.0"><part-list>${parts
      .map((_, p) => `<score-part id="P${p}"><part-name>Part ${p}</part-name></score-part>`)
      .join('')}</part-list>${parts
      .map(
        (bars, p) =>
          `<part id="P${p}">${bars.map((bar, index) => `<measure number="${index + 1}">${bar}</measure>`).join('')}</part>`,
      )
      .join('')}</score-partwise>`,
  )

it('keeps the bars, the times and the keys of a part longer than the first', () => {
  const half = attributes('<time><beats>2</beats><beat-type>4</beat-type></time>')
  const read = score(
    [opening + whole(5)],
    [
      opening + whole(3),
      whole(3),
      half + key(1) + whole(3).replace('>4<', '>2<').replace('whole', 'half'),
    ],
  )

  expect(read.notes.filter(({ staff }) => staff === 1).map(({ startTick }) => startTick)).toEqual([
    0,
    WHOLE,
    2 * WHOLE,
  ])
  expect(read.bars.map(({ ticks, meter }) => [ticks, meter])).toEqual([
    [WHOLE, undefined],
    [WHOLE, undefined],
    [WHOLE / 2, '2/4'],
  ])
  expect(read.bars.map((bar) => bar.key && keySignature(bar.key))).toEqual([
    undefined,
    undefined,
    1,
  ])
})

it.each([
  ['in the first bar', [opening + key(2) + whole(5), whole(5)], 2, [undefined, undefined]],
  ['in a later bar', [opening + whole(5), key(2) + whole(5)], 0, [undefined, 2]],
])('reads a first key signature %s where it stands', (_, bars, first, changes) => {
  const read = score(bars)

  expect(keySignature(read.key)).toBe(first)
  expect(read.bars.map((bar) => bar.key && keySignature(bar.key))).toEqual(changes)
})

const turned = (fifths: number, chromatic: number) =>
  attributes(
    `<key><fifths>${fifths}</fifths></key><transpose><chromatic>${chromatic}</chromatic></transpose>`,
  )
const two = (first: string, second: string) => [opening + first + whole(5), second + whole(5)]

it.each([
  ['the first part states none', [two('', ''), two(key(2), key(3)), two(key(2), key(3))], 2, 3],
  ['one part keeps its own', [two(key(0), ''), two(key(2), key(3)), two(key(2), key(3))], 2, 3],
  [
    'a part apart restates its own',
    [two(key(0), key(0)), two(key(2), ''), two(key(2), '')],
    2,
    undefined,
  ],
  ['the parts transpose', [two(turned(4, -2), turned(5, -2)), two(key(2), key(3))], 2, 3],
  ['two parts disagree', [two(key(1), key(2)), two(key(0), key(0))], 1, 2],
])('takes the key most parts agree on at sounding pitch when %s', (_, parts, first, later) => {
  const read = score(...parts)
  expect(keySignature(read.key)).toBe(first)
  expect(read.bars.map((bar) => bar.key && keySignature(bar.key))).toEqual([undefined, later])
})

const voiced = (voice: string, staff: number, step: string) =>
  `<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>4</duration><voice>${voice}</voice><type>whole</type><staff>${staff}</staff></note>`
const back = '<backup><duration>4</duration></backup>'

it.each([
  [
    ['RH', 'alto', 'LH'],
    ['0:1', '0:2', '1:5'],
  ],
  [
    ['1', 'alto', '5'],
    ['0:1', '0:2', '1:5'],
  ],
  [
    ['2', 'RH', 'LH'],
    ['0:2', '0:1', '1:5'],
  ],
])('numbers the voices named %j', (names, voices) => {
  const [first = '', second = '', third = ''] = names
  const read = score([
    opening +
      attributes('<staves>2</staves>') +
      [voiced(first, 1, 'E'), voiced(second, 1, 'C'), voiced(third, 2, 'G')].join(back),
  ])
  expect(read.notes.map(({ voice }) => voice).toSorted()).toEqual([...voices].toSorted())
})

const styled = (style: string, number?: number) =>
  attributes(`<measure-style${number ? ` number="${number}"` : ''}>${style}</measure-style>`)
const RESTS = '<multiple-rest>2</multiple-rest>'
const REPEAT = '<measure-repeat type="start">1</measure-repeat>'
const twoStaves = attributes('<staves>2</staves>')

it.each([
  ['in every part', [styled(RESTS), styled(REPEAT)], [styled(RESTS), styled(REPEAT)], [2, 1]],
  ['in one part only', [styled(RESTS), styled(REPEAT)], ['', ''], [undefined, undefined]],
  [
    'on both staves of a part',
    [styled(RESTS), styled(REPEAT)],
    [twoStaves + styled(RESTS, 1) + styled(RESTS, 2), styled(REPEAT)],
    [2, 1],
  ],
  [
    'on one staff of a part',
    [styled(RESTS), styled(REPEAT)],
    [twoStaves + styled(RESTS, 1), styled(REPEAT, 2)],
    [undefined, undefined],
  ],
])(
  'takes a multi-bar rest and a bar repeat for the score when stated %s',
  (_, upper, lower, kept) => {
    const read = score(
      ...[upper, lower].map(([first = '', second = '']) => [
        opening + first + whole(5),
        second + whole(5),
      ]),
    )
    expect([read.bars[0]?.multiRest, read.bars[1]?.barRepeat]).toEqual(kept)
  },
)

const rehearsed = (text: string) =>
  `<direction><direction-type><rehearsal>${text}</rehearsal></direction-type></direction>`

it('takes the rehearsal marks written only in a later part, and each of them once', () => {
  const upper = [opening + rehearsed('A') + whole(5), whole(5)]
  const lower = [opening + rehearsed('A') + whole(3), rehearsed('B') + whole(3)]
  const read = score(upper, lower)

  expect(read.bars.map((bar) => bar.rehearsalMark)).toEqual([
    { count: 'letters' },
    { count: 'letters' },
  ])
  expect(read.leftOut).toEqual({})
})

it('closes the bar before with the double bar line written at the left of the next', () => {
  const left = '<barline location="left"><bar-style>light-light</bar-style></barline>'
  const read = score([opening + whole(5), left + whole(5)])

  expect(read.bars.map((bar) => bar.barline)).toEqual(['double', undefined])
})
