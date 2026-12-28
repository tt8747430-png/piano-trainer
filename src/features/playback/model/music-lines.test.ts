import { describe, expect, it } from 'vitest'
import { notate } from '@piano/music/notation'
import { voicingsMusic } from '@/shared/lib/schedule'
import { musicLines, soleStaff, type MusicSize } from './music-lines'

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

  it('fills the page unless less than half of it is written on', () => {
    expect(laidOut(4, 700).lines.map(({ fills }) => fills)).toEqual([true])
    expect(laidOut(1, 700).lines.map(({ fills }) => fills)).toEqual([false])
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
