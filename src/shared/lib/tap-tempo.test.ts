import { describe, expect, it } from 'vitest'
import { tapTempo } from './tap-tempo'

function tapped(times: readonly number[]) {
  let taps: readonly number[] = []
  return times.map((time) => {
    const read = tapTempo(taps, time)
    taps = read.taps
    return read.bpm
  })
}

describe('tapTempo', () => {
  it('reads no tempo from one tap', () => {
    expect(tapped([0])).toEqual([null])
  })

  it('reads the tempo from the average of the gaps between the taps', () => {
    expect(tapped([0, 500, 1000, 1700])).toEqual([null, 120, 120, 106])
  })

  it('averages the last few taps alone', () => {
    expect(tapped([0, 1000, 2000, 3000, 4000, 4500, 5000, 5500, 6000]).at(-1)).toBe(120)
  })

  it('starts again after a pause', () => {
    expect(tapped([0, 500, 5000, 5250])).toEqual([null, 120, null, 240])
  })
})

describe('a stray tap (Chordio)', () => {
  it('starts again from a gap half again off the average', () => {
    let taps: readonly number[] = []
    for (const time of [0, 500, 1000, 1500]) taps = tapTempo(taps, time).taps
    const doubled = tapTempo(taps, 1600)
    expect(doubled.taps).toEqual([1500, 1600])
    expect(doubled.bpm).toBe(600)
    expect(tapTempo(taps, 2000).bpm).toBe(120)
  })
})
