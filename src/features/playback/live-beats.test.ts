import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { LIVE_TEMPO_OPTIONS } from '@/entities/piece'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { startTapping, tapAt, tapPoints } from './live-beats'

const LINE = tappedLine('C4@0 D4@4 E4@8')
const [first, second, third] = LINE.bars
if (!first || !second || !third) throw new Error('no bars')
const PICKUP = {
  ...LINE,
  totalTicks: 9 * TICKS_PER_BEAT,
  bars: [
    { ...first, beats: 1 },
    { ...second, startTick: TICKS_PER_BEAT },
    { ...third, startTick: 5 * TICKS_PER_BEAT, beats: 4 },
  ],
}
const CHANGED = {
  ...LINE,
  totalTicks: 11 * TICKS_PER_BEAT,
  bars: [
    first,
    { ...second, meter: '3/4' as const, beats: 3 },
    { ...third, startTick: 7 * TICKS_PER_BEAT },
  ],
}

it.each([
  ['bars after a pickup', PICKUP, 'bar', [0, 1, 5]],
  ['half bars after a pickup', PICKUP, 'half', [0, 1, 3, 5, 7]],
  ['bars where the metre changes', CHANGED, 'bar', [0, 4, 7]],
  ['beats where the metre changes', CHANGED, 'beat', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]],
] as const)('is tapped on the %s', (_, music, points, beats) => {
  expect(tapPoints(music, points).map((tick) => tick / TICKS_PER_BEAT)).toEqual(beats)
})

it('hears a steady tempo through a pickup tapped by the bar', () => {
  const options = { ...LIVE_TEMPO_OPTIONS, countIn: false, multiples: true, points: 'bar' as const }
  const grid = {
    points: tapPoints(PICKUP, 'bar'),
    beatTicks: 4 * TICKS_PER_BEAT,
    countBeats: 2,
    subdivision: 2,
    end: PICKUP.totalTicks,
  }
  const taps = [0, 0.5, 2.5].reduce(
    (tapping, at) => tapAt(tapping, at, options, grid).tapping,
    startTapping(2),
  ).taps
  expect(taps.map(({ tick, beat }) => [tick / TICKS_PER_BEAT, beat])).toEqual([
    [0, 2],
    [1, 2],
    [5, 2],
  ])
})
