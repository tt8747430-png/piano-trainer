import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { liveGraphOf } from './live-graph'

it('numbers the bars as they are printed, a repeat with the numbers it had', () => {
  const song = tappedLine('C5@0 D5@4 C5@8 D5@12')
  const bars = song.bars.map((bar, index) => ({ ...bar, written: index % 2 }))
  const beats = [0, 15].map((beat) => ({
    tick: beat * TICKS_PER_BEAT,
    until: (beat + 1) * TICKS_PER_BEAT,
    factor: 1,
  }))
  expect(liveGraphOf(beats, 60, { ...song, bars })?.bars.map(({ bar }) => bar)).toEqual([
    1, 2, 1, 2,
  ])
})
