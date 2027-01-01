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
