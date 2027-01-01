import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import type { LiveTempo } from '@/entities/piece'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { withLiveTempo, writtenBeats } from './live-places'

const BAR = 4 * TICKS_PER_BEAT
const STARTS = [0, BAR, 2 * BAR]
const inBars = (performance: Performance, written: readonly number[]): Performance => ({
  ...performance,
  bars: performance.bars.map((bar, index) => ({ ...bar, written: written[index] ?? index })),
})
const PRINTED = inBars(tappedLine('C4@0 D4@4 E4@8'), [0, 1, 2])
const REPEATED = inBars(tappedLine('C4@0 D4@4 C4@8 D4@12 E4@16'), [0, 1, 0, 1, 2])
const perBar = (...factors: number[]) =>
  factors.map((factor, bar) => ({ tick: bar * BAR, until: (bar + 1) * BAR, factor }))
const heard = (live: LiveTempo, performance: Performance) =>
  withLiveTempo(performance, live, STARTS).liveTempo?.map(({ tick, factor }) => [
    tick / BAR,
    factor,
  ])

const RECORDED: LiveTempo = {
  on: true,
  beats: writtenBeats(perBar(1, 1.1, 1.2, 1.3, 1.4), REPEATED, STARTS),
}

it.each([
  [
    'with its repeats, as it was recorded',
    REPEATED,
    [
      [0, 1],
      [1, 1.1],
      [2, 1.2],
      [3, 1.3],
      [4, 1.4],
    ],
  ],
  [
    'without repeats, as its first time through',
    PRINTED,
    [
      [0, 1],
      [1, 1.1],
      [2, 1.4],
    ],
  ],
])('plays a tempo recorded over repeats %s', (_, performance, expected) => {
  expect(heard(RECORDED, performance)).toEqual(expected)
})

it('plays a tempo recorded without repeats the same every time through', () => {
  const live = { on: true, beats: writtenBeats(perBar(1, 1.1, 1.2), PRINTED, STARTS) }
  expect(heard(live, REPEATED)).toEqual([
    [0, 1],
    [1, 1.1],
    [2, 1],
    [3, 1.1],
    [4, 1.2],
  ])
})

it('gives each bar its part of a beat held over the bar line', () => {
  const over = [{ tick: BAR / 2, until: 1.5 * BAR, factor: 2 }]
  expect(
    writtenBeats(over, PRINTED, STARTS).map(({ tick, until }) => [tick / BAR, until / BAR]),
  ).toEqual([
    [0.5, 1],
    [1, 1.5],
  ])
})
