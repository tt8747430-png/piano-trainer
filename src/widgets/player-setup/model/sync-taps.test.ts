import { expect, it } from 'vitest'
import { barToTap, tapped, type SyncTaps } from './sync-taps'

const NOTHING: SyncTaps = { points: [], lastTapped: null }
const tapAll = (from: SyncTaps, times: readonly number[], bars = 99) =>
  times.reduce((taps, at) => tapped(taps, at, bars), from)

it('counts the bars as they are tapped, from the first', () => {
  expect(tapAll(NOTHING, [1.2, 3.1, 5.3]).points).toEqual([
    { bar: 1, at: 1.2 },
    { bar: 2, at: 3.1 },
    { bar: 3, at: 5.3 },
  ])
})

it('goes on from the marker before the place it is played from', () => {
  const kept = { points: tapAll(NOTHING, [1, 3, 5]).points, lastTapped: null }
  expect(barToTap(kept, 7)).toBe(4)
  expect(barToTap(kept, 4)).toBe(3)
})

it('corrects the marker it lands beside, and the ones after it in turn', () => {
  const kept = { points: tapAll(NOTHING, [1, 3, 5, 7]).points, lastTapped: null }
  expect(tapAll(kept, [3.2, 5.2]).points.map(({ at }) => at)).toEqual([1, 3.2, 5.2, 7])
})

it('stops at the last bar of the song', () => {
  expect(tapAll(NOTHING, [1, 2, 3], 2).points).toHaveLength(2)
})
