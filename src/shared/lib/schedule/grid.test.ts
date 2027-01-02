import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { barClicks, countInBeats } from './grid'

const EIGHTH = TICKS_PER_BEAT / 2

describe('the metronome in a bar', () => {
  it('clicks on each group of a grouped meter, accenting the downbeat', () => {
    const music = {
      meter: '7/8' as const,
      bars: [{ startTick: 0, beats: 3.5, grouping: [3, 2, 2] }],
    }
    expect(barClicks(music, 0)).toEqual([
      { tick: 0, accent: true },
      { tick: 3 * EIGHTH, accent: false },
      { tick: 5 * EIGHTH, accent: false },
    ])
  })

  it('keeps the usual beats where the bar has no grouping', () => {
    const music = { meter: '7/8' as const, bars: [{ startTick: 0, beats: 3.5 }] }
    expect(barClicks(music, 0).map(({ tick }) => tick / EIGHTH)).toEqual([0, 2, 4])
  })

  it('accents each group of a quarter-note meter', () => {
    const music = { meter: '6/4' as const, bars: [{ startTick: 0, beats: 6, grouping: [2, 2, 2] }] }
    expect(barClicks(music, 0).map(({ accent }) => accent)).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
    ])
  })
})

describe('the count-in', () => {
  const music = {
    meter: '4/4' as const,
    bars: [
      { startTick: 0, beats: 1 },
      { startTick: TICKS_PER_BEAT, beats: 4 },
      { startTick: 5 * TICKS_PER_BEAT, beats: 3 },
      { startTick: 8 * TICKS_PER_BEAT, beats: 6 },
    ],
  }

  it.each([
    { name: 'before a pickup', from: 0, beats: [-4, -3, -2, -1] },
    { name: 'before a full bar', from: 1, beats: [-3, -2, -1, 0] },
    { name: 'before a bar cut short', from: 5, beats: [1, 2, 3, 4] },
    { name: 'inside a bar cut short', from: 7, beats: [3, 4, 5, 6] },
    { name: 'inside a bar made longer', from: 10, beats: [6, 7, 8, 9] },
  ])('is a whole bar $name', ({ from, beats }) => {
    expect(
      countInBeats(music, from * TICKS_PER_BEAT).map(({ tick }) => tick / TICKS_PER_BEAT),
    ).toEqual(beats)
  })
})
