import { expect, it } from 'vitest'
import type { Head } from './layout'
import { playheadX } from './playhead-place'

it('looks the notes of a line through once, however often the playhead moves', () => {
  let looks = 0
  const head = (tick: number, left: number): Head => ({
    id: `n-${tick}`,
    staff: 'treble',
    tick,
    index: 0,
    voice: 1,
    left,
    right: left + 10,
    top: 0,
    bottom: 10,
  })
  const heads = [head(0, 20), head(480, 60), head(480, 50)]
  const layout = {
    measures: [{ startTick: 0, ticks: 960, x: 0, width: 100, notes: 20 }],
    onsets: [
      { tick: 0, x: 20 },
      { tick: 480, x: 60 },
    ],
    staves: {},
    get heads() {
      looks += 1
      return heads
    },
  }
  const [start = 0, later = 0] = [0, 480].map((tick) => playheadX(layout, tick))
  expect(later - start).toBe(30)
  expect(looks).toBe(1)
})

it('starts a bar of rests at its beginning, not at the rest in its middle', () => {
  const layout = {
    measures: [
      { startTick: 0, ticks: 960, x: 0, width: 100, notes: 20 },
      { startTick: 960, ticks: 960, x: 100, width: 100, notes: 110 },
    ],
    onsets: [
      { tick: 0, x: 20 },
      { tick: 960, x: 110 },
    ],
    staves: {},
    rests: [
      {
        staff: 'treble',
        tick: 960,
        voice: 1,
        centred: true,
        left: 145,
        right: 155,
        top: 0,
        bottom: 9,
      },
    ],
  } as const
  expect(playheadX(layout, 960)).toBeLessThanOrEqual(110)
})
