import { describe, expect, it } from 'vitest'
import { readMusicXml } from './read'

const NAMES: Readonly<Record<number, string>> = {
  1: 'eighth',
  2: 'quarter',
  3: 'quarter',
  4: 'half',
}

type Lengths = readonly (number | readonly [number, 'start' | 'stop'])[]

const barIn = (beats: string, unit: number, ...lengths: Lengths) =>
  readMusicXml(`<?xml version="1.0"?><score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1"><attributes><divisions>2</divisions><time><beats>${beats}</beats><beat-type>${unit}</beat-type></time></attributes>
  ${lengths
    .map((each) => {
      const [length, tie] = typeof each === 'number' ? [each, undefined] : each
      return `<note><pitch><step>C</step><octave>5</octave></pitch><duration>${length}</duration>${tie ? `<tie type="${tie}"/>` : ''}<type>${NAMES[length] ?? ''}</type>${length === 3 ? '<dot/>' : ''}</note>`
    })
    .join('')}</measure></part>
</score-partwise>`).notes.map((note) => note.marks?.forced ?? false)

const bar = (...lengths: Lengths) => barIn('4', 4, ...lengths)

describe('a note written as one value in the file', () => {
  it('stays one note where the beats would split it', () => {
    expect(bar(2, 4, 1, 1)).toEqual([false, true, false, false])
    expect(bar(1, 2, 2, 2, 1)).toEqual([false, false, true, false, false])
  })

  it('is left to the usual rules where they write it as one note too', () => {
    expect(bar(4, 4)).toEqual([false, false])
    expect(bar(2, 4, 2)).toEqual([false, false, false])
  })

  it('is judged by the groups of an irregular bar', () => {
    expect(barIn('3+2+2', 8, 3, 4)).toEqual([false, false])
    expect(barIn('3+2+2', 8, 3, 2, 2)).toEqual([false, false, false])
    expect(barIn('5', 8, 3, 2)).toEqual([false, false])
    expect(barIn('5', 8, 4, 1)).toEqual([true, false])
  })

  it('is left to the usual rules where the file ties it', () => {
    expect(bar(2, [2, 'start'], [2, 'stop'], 2)).toEqual([false, false, false])
  })
})

const QUARTER = 10_080
const triplet =
  '<note><pitch><step>C</step><octave>5</octave></pitch><duration>3</duration><type>eighth</type><time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification></note>'

it.each([
  [
    'a bar’s rest in 3/4',
    1,
    '<note><rest measure="yes"/><duration>3</duration><type>whole</type></note>',
    3 * QUARTER,
  ],
  [
    'a whole rest in 3/4',
    1,
    '<note><rest/><duration>3</duration><type>whole</type></note>',
    3 * QUARTER,
  ],
  ['a triplet whose notes the file rounds', 8, triplet.repeat(3), QUARTER],
])('makes a bar as long as %s', (_, divisions, music, ticks) => {
  const { bars } = readMusicXml(`<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>${divisions}</divisions><time><beats>3</beats><beat-type>4</beat-type></time></attributes>${music}</measure></part></score-partwise>`)

  expect(bars[0]?.ticks).toBe(ticks)
})
