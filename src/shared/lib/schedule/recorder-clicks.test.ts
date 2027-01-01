import { expect, it } from 'vitest'
import { TICKS_PER_BEAT, type Meter } from '@piano/music'
import { recorderClicks } from './recorder-clicks'

it.each<[Meter, number, string]>([
  ['3/4', 3, '0! 1 2 3! 4 5'],
  ['5/8', 2.5, '0! 1.5 2.5! 4'],
  ['2/2', 4, '0! 2 4! 6'],
])('goes on clicking in %s past the last bar of a 4/4 song', (meter, beats, clicks) => {
  const { sounds } = recorderClicks({
    bars: [
      { startTick: 0, beats: 4 },
      { startTick: 4 * TICKS_PER_BEAT, beats, meter },
    ],
    meter: '4/4',
    from: 1,
    tempo: 60,
    click: true,
    longest: beats * 2,
    countIn: 0,
  })
  expect(sounds.map(({ at, accent }) => `${at}${accent ? '!' : ''}`).join(' ')).toBe(clicks)
})
