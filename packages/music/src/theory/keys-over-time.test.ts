import { describe, expect, it } from 'vitest'
import { keySymbol } from './key'
import { keysOverTime } from './key-of-notes'

const BAR = 4
const starts = (bars: number) => Array.from({ length: bars }, (_, bar) => bar * BAR)
const cadence = (keys: readonly number[][], from: number) =>
  keys.flatMap((chord, at) => chord.map((key) => ({ key, start: from + at * BAR, length: BAR })))
const IN_C = [
  [48, 64, 67, 72],
  [53, 65, 69, 72],
  [55, 62, 67, 71],
  [48, 64, 67, 72],
]
const IN_A_FLAT = [
  [44, 63, 68, 72],
  [49, 65, 68, 73],
  [51, 63, 67, 70],
  [44, 63, 68, 72],
]

describe('the key over time', () => {
  it('finds the bar where the music moves from C major to A♭ major', () => {
    const notes = [
      ...cadence([...IN_C, ...IN_C], 0),
      ...cadence([...IN_A_FLAT, ...IN_A_FLAT], 8 * BAR),
    ]
    const keys = keysOverTime(notes, starts(16), 16 * BAR)
    expect(keys.map(keySymbol)).toEqual([...Array(8).fill('C'), ...Array(8).fill('A♭')])
  })

  it('stays in one key through a passing chromatic chord', () => {
    const notes = cadence([...IN_C, [50, 66, 69, 72], ...IN_C, ...IN_C], 0)
    expect(new Set(keysOverTime(notes, starts(13), 13 * BAR).map(keySymbol))).toEqual(
      new Set(['C']),
    )
  })
})
