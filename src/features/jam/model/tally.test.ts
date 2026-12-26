import { describe, expect, it } from 'vitest'
import { C_MAJOR } from '@/shared/lib/music'
import type { JamBar, JamMark } from './judge'
import { jamPool, type JamChord } from './pool'
import { jamTally, weakestOf } from './tally'

const POOL = jamPool(C_MAJOR, ['triads', 'sevenths'])
const at = (degree: number, size: 3 | 4): JamChord => {
  const found = POOL.filter((each) => each.degree === degree)[size === 3 ? 0 : 1]
  if (!found) throw new Error(`no chord on ${degree}`)
  return found
}
const asked = (chord: JamChord, mark: JamMark): JamBar => ({ asked: chord, played: null, mark })
const own = (chord: JamChord | null, mark: JamMark): JamBar => ({
  asked: null,
  played: chord,
  mark,
})

const RUN: JamBar[] = [
  asked(at(0, 4), 'onTime'),
  asked(at(5, 4), 'onTime'),
  asked(at(1, 4), 'early'),
  asked(at(4, 4), 'onTime'),
  asked(at(2, 4), 'wrong'),
  asked(at(3, 3), 'onTime'),
  asked(at(1, 3), 'late'),
  asked(at(5, 3), 'missed'),
]

describe('jamTally', () => {
  const tally = jamTally(RUN)

  it('counts the chords right, and of them those on time', () => {
    expect(tally).toMatchObject({ right: 6, onTime: 4, count: 8, accuracy: 75 })
  })

  it('counts each chord type in the table’s order', () => {
    expect(tally.byQuality.map(({ key, right, count }) => [key, right, count])).toEqual([
      ['maj', 1, 1],
      ['min', 1, 2],
      ['maj7', 1, 1],
      ['m7', 2, 3],
      ['d7', 1, 1],
    ])
  })

  it('counts each degree, triads and 7th chords together', () => {
    expect(tally.byDegree.map(({ key, right, count }) => [key, right, count])).toEqual([
      [0, 1, 1],
      [1, 2, 2],
      [2, 0, 1],
      [3, 1, 1],
      [4, 1, 1],
      [5, 1, 2],
    ])
  })

  it('counts your own chords by the chord played, and a wrong one by none', () => {
    const mine = jamTally([own(at(4, 4), 'onTime'), own(at(4, 3), 'again'), own(null, 'wrong')])
    expect(mine.byDegree.map(({ key, right, count }) => [key, right, count])).toEqual([[4, 1, 2]])
    expect(mine).toMatchObject({ right: 1, count: 3, accuracy: 33 })
  })
})

describe('weakestOf', () => {
  it('names the row with the smallest share right', () => {
    expect(weakestOf(jamTally(RUN).byDegree)).toBe(2)
  })

  it('breaks a tie by the most misses', () => {
    const rows = [
      { key: 'a', right: 1, count: 2, chord: at(0, 3) },
      { key: 'b', right: 2, count: 4, chord: at(0, 3) },
    ]
    expect(weakestOf(rows)).toBe('b')
  })

  it('names none when every row is right', () => {
    expect(weakestOf([{ key: 'a', right: 2, count: 2, chord: at(0, 3) }])).toBeNull()
  })

  it('names none when every row went equally badly', () => {
    const rows = [
      { key: 'a', right: 0, count: 2, chord: at(0, 3) },
      { key: 'b', right: 0, count: 1, chord: at(0, 3) },
    ]
    expect(weakestOf(rows)).toBeNull()
  })
})
