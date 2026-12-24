import { describe, expect, it } from 'vitest'
import { inferMinor } from './infer-mode'

const notes = (...midis: readonly number[]) => midis.map((midi, i) => ({ midi, startTick: i }))

describe('major or minor, from a signature that does not say', () => {
  it('hears D flat major in Clair de lune, which opens on F and ends on D flat', () => {
    const music = notes(65, 69, 58, 37)
    expect(inferMinor(-5, music, { firstBarEnd: 1, lastBarStart: 3 })).toBe(false)
  })

  it('hears A minor from its bass and its raised seventh', () => {
    const music = notes(45, 56, 52, 45)
    expect(inferMinor(0, music, { firstBarEnd: 1, lastBarStart: 3 })).toBe(true)
  })
})
