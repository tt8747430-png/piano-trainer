import { describe, expect, it } from 'vitest'
import { notate } from '@piano/music/notation'
import { voicingsMusic } from '@/shared/lib/schedule'
import { musicLines, roomAbove, soleStaff, type MusicSize } from './music-lines'

const chords = (count: number, hands = '| C4 E4 G4') =>
  voicingsMusic(Array.from({ length: count }, () => ({ symbol: 'C', hands })))

const laidOut = (bars: number, width: number, size: MusicSize = 'example') =>
  musicLines(notate(chords(bars)), { width, size })

describe('the lines of a written example', () => {
  it.each([
    [4, [4]],
    [5, [3, 2]],
    [8, [4, 4]],
    [9, [3, 3, 3]],
  ])('holds %i bars as %j, at most four and never one alone', (bars, expected) => {
    expect(laidOut(bars, 700).lines.map(({ score }) => score.measures.length)).toEqual(expected)
  })

  it('keeps every bar inside a narrow page by taking more lines, then a smaller staff', () => {
    expect(laidOut(4, 200).lines.length).toBeGreaterThan(1)
    expect(laidOut(1, 100).scale).toBeLessThan(0.7)
  })

  it('waits at the width of its notes on a short last line, and across the page on a full one', () => {
    const [full, last] = laidOut(5, 700).lines
    expect(full?.width).toBe(700)
    expect(last?.width).toBeGreaterThan(200)
    expect(last?.width).toBeLessThan(450)
  })

  it('draws the subject of a page larger than an example in a text', () => {
    expect(laidOut(1, 700, 'subject').scale).toBeGreaterThan(laidOut(1, 700).scale)
  })
})

it.each([
  ['| C4 E4 G4', 'treble'],
  ['C3 G3 |', 'bass'],
  ['C3 | E4 G4', undefined],
])('writes %s on the staves its hands need', (hands, staff) => {
  expect(soleStaff(chords(2, hands))).toBe(staff)
})

it.each([
  ['the names clear the staff itself', '| C4 E4 G4', 'example', 10],
  ['a larger staff leaves more of its own room', '| C4 E4 G4', 'subject', 1],
  ['a chord name clears the highest note', '| C5 G5 C6', 'example', 27],
  ['a chord name clears a sharp, taller than its note', '| G4 F5 A#5', 'example', 26],
] as const)('knows the room over a line before it is drawn: %s', (_, hands, size, room) => {
  const { lines, scale } = musicLines(notate(chords(1, hands)), {
    width: 700,
    size,
    staff: 'treble',
  })
  expect(lines.map((line) => Math.round(roomAbove(line, { scale, band: 24 })))).toEqual([room])
})
