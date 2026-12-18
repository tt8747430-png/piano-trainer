import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { barClicks } from './grid'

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
