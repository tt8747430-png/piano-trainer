import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { initialPractice, practiceReducer } from './practice-machine'
import { writtenPlace } from './written-place'

const BAR = 4 * TICKS_PER_BEAT
const withBars = (performance: Performance, written: readonly number[]): Performance => ({
  ...performance,
  bars: performance.bars.map((bar, index) => ({ ...bar, written: written[index] ?? index })),
})
const PRINTED = withBars(tappedLine('C4@0 D4@2 E4@4 F4@8'), [0, 1, 2])
const REPEATED = withBars(tappedLine('C4@0 D4@2 E4@4 C4@8 D4@10 E4@12 F4@16'), [0, 1, 0, 1, 2])

describe('music with its repeats played', () => {
  const place = writtenPlace(PRINTED, REPEATED)

  it.each([
    [0, 0],
    [2, 2],
    [3, 0],
    [5, 2],
    [6, 3],
  ])('shows the beat played as number %i at the printed beat %i', (played, printed) => {
    expect(place.beatGroup(played)).toBe(printed)
  })

  it.each([
    [0.5 * BAR, 0.5 * BAR],
    [2.5 * BAR, 0.5 * BAR],
    [4.25 * BAR, 2.25 * BAR],
  ])('moves the cursor from tick %i back to the printed tick %i', (played, printed) => {
    expect(place.tick(played)).toBe(printed)
  })

  it('begins from the first time a printed beat is played', () => {
    expect([0, 2, 3].map(place.played)).toEqual([0, 2, 6])
  })

  it('counts a bar played twice by its worse time', () => {
    expect(place.byBar({ 0: 1, 2: 3, 4: 2 })).toEqual({ 0: 3, 2: 2 })
  })
})

it('keeps its place in the bar when a loop takes the repeats away', () => {
  const second = practiceReducer(initialPractice(REPEATED, 'listen', 'both'), {
    type: 'jumpToBeatGroup',
    beatGroup: 5,
  })
  const looped = practiceReducer(second, {
    type: 'configure',
    performance: PRINTED,
    mode: 'listen',
    hands: 'both',
    loop: null,
  })
  expect(looped.beatGroup).toBe(2)
})

it.each([
  ['before its start from the new start', { first: 0, last: 2 }, 2, 0],
  ['after its end from the same start', { first: 2, last: 3 }, 2, 2],
  ['under the hands from the note reached', { first: 0, last: 2 }, 1, 1],
])('plays a loop grown %s', (_, loop, at, from) => {
  const looped = initialPractice(PRINTED, 'wait', 'both', { first: at === 1 ? 0 : 2, last: 2 })
  const reached = practiceReducer(looped, { type: 'jumpToBeatGroup', beatGroup: at })
  const grown = practiceReducer(reached, {
    type: 'configure',
    performance: PRINTED,
    mode: 'wait',
    hands: 'both',
    loop,
  })
  expect(grown.beatGroup).toBe(from)
})
