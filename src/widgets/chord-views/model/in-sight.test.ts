import { describe, expect, it } from 'vitest'
import { lineScroll } from './in-sight'

const UPRIGHT = { held: 72, room: 466 }
const ON_ITS_SIDE = { held: 50, room: 62 }

describe('lineScroll', () => {
  it('leaves a line in the top third of the room under the strip where it is', () => {
    expect(lineScroll({ ...UPRIGHT, top: 72, height: 55 })).toBeNull()
    expect(lineScroll({ ...UPRIGHT, top: 72 + 150, height: 55 })).toBeNull()
  })

  it('brings a line further down, or under the strip, a quarter of the way down the room', () => {
    expect(lineScroll({ ...UPRIGHT, top: 400, height: 55 })).toBe(400 - 188.5)
    expect(lineScroll({ ...UPRIGHT, top: 10, height: 55 })).toBe(10 - 188.5)
  })

  it('keeps a line clear of the transport where the room is short: higher, else under the strip', () => {
    expect(lineScroll({ ...ON_ITS_SIDE, top: 120, height: 55 })).toBe(120 - (50 + 7))
    expect(lineScroll({ ...ON_ITS_SIDE, top: 60, height: 55 })).toBe(60 - (50 + 7))
    expect(lineScroll({ ...ON_ITS_SIDE, top: 120, height: 90 })).toBe(120 - 50)
  })
})
