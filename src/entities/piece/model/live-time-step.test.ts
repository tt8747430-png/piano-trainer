import { expect, it } from 'vitest'
import { liveTempoOf } from './live-tempo'
import { PIECES_STEPS } from './steps'

it('keeps a live tempo saved before its beats named their time through', () => {
  const beat = { tick: 0, until: 10080, factor: 1.2 }
  const saved = { songs: [], liveTempo: { song: { on: true, beats: [beat] } } }
  const carried = PIECES_STEPS[52](saved)
  expect(carried).toEqual({
    songs: [],
    liveTempo: { song: { on: true, beats: [{ ...beat, time: 0 }] } },
  })
  expect(liveTempoOf({ on: true, beats: [{ ...beat, time: 0 }] })?.beats).toHaveLength(1)
})
