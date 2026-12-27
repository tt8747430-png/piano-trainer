import { describe, expect, it } from 'vitest'
import { beatsBefore, isSplitBar } from './time'

describe('a bar split at a repeat', () => {
  const bars = [
    { beats: 1, repeatStart: true as const },
    { beats: 4 },
    { beats: 3, barline: 'repeat' as const },
    { beats: 1, repeatStart: true as const },
    { beats: 4 },
    { beats: 3, barline: 'repeat' as const },
  ]
  it('counts the second half from the beat the first half stopped at', () => {
    expect(bars.map((_, at) => beatsBefore(bars, at, '4/4'))).toEqual([3, 0, 0, 3, 0, 0])
  })
  it('keeps the meter in both halves and in the bar that completes the pickup', () => {
    expect(bars.map((_, at) => isSplitBar(bars, at, '4/4'))).toEqual([
      true,
      false,
      true,
      true,
      false,
      true,
    ])
  })
  it('knows the halves of a bar when the repeats are written out', () => {
    const played = [3, 1, 4, 3, 1].map((beats) =>
      beats === 4 ? { beats } : { beats, split: true as const },
    )
    expect(played.map((_, at) => beatsBefore(played, at, '4/4'))).toEqual([1, 3, 0, 0, 3])
    expect(played.map((_, at) => isSplitBar(played, at, '4/4'))).toEqual([
      true,
      true,
      false,
      true,
      true,
    ])
  })
  it('leaves a bar that is truly shorter as a change of meter', () => {
    const short = [{ beats: 4 }, { beats: 2 }, { beats: 4 }, { beats: 2 }, { beats: 2 }]
    expect(short.map((_, at) => beatsBefore(short, at, '4/4'))).toEqual([0, 0, 0, 0, 0])
    expect(short.map((_, at) => isSplitBar(short, at, '4/4')).some(Boolean)).toBe(false)
  })
})
