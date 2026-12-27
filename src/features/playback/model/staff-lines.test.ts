import { describe, expect, it } from 'vitest'
import { voicingsMusic } from '@/shared/lib/schedule'
import { staffLines } from './staff-lines'

const stavesOf = (...hands: string[]) =>
  staffLines(
    hands.map((each) => ({ symbol: 'C', hands: each })),
    (shown) => voicingsMusic(shown),
  ).map(({ staff }) => staff)

describe('the staves of an example', () => {
  it('is one staff when one hand plays throughout', () => {
    expect(stavesOf('| C4 E4 G4', '| E4 G4 C5')).toEqual(['treble'])
    expect(stavesOf('C3 G3 |')).toEqual(['bass'])
  })

  it('is a grand staff on every line once both hands play', () => {
    const right = '| C4 E4 G4'
    expect(stavesOf(right, right, right, right, 'C3 | E4 G4')).toEqual([undefined, undefined])
  })
})

describe('the lines of an example', () => {
  const barsOf = (count: number) =>
    staffLines(
      Array.from({ length: count }, () => ({ symbol: 'C', hands: '| C4 E4 G4' })),
      (shown) => voicingsMusic(shown),
    ).map(({ from, count: bars }) => [from, bars])

  it('holds four bars, and the rest go on the last one', () => {
    expect(barsOf(8)).toEqual([
      [0, 4],
      [4, 4],
    ])
    expect(barsOf(6)).toEqual([
      [0, 4],
      [4, 2],
    ])
  })

  it('never leaves one bar alone on the last line', () => {
    expect(barsOf(5)).toEqual([
      [0, 3],
      [3, 2],
    ])
    expect(barsOf(9)).toEqual([
      [0, 3],
      [3, 3],
      [6, 3],
    ])
  })
})
