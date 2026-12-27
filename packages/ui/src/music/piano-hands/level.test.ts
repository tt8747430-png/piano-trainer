import { describe, expect, it, vi } from 'vitest'

const fresh = async () => {
  vi.resetModules()
  return import('./level')
}

describe('handsLevel', () => {
  it('draws the full hands where the browser says nothing about the device', async () => {
    const { handsLevel } = await fresh()
    expect(handsLevel({})).toBe('full')
  })

  it('draws the full hands on 8 GB and 8 cores', async () => {
    const { handsLevel } = await fresh()
    expect(handsLevel({ deviceMemory: 8, hardwareConcurrency: 8 })).toBe('full')
  })

  it('draws the light hands on 2 GB', async () => {
    const { handsLevel } = await fresh()
    expect(handsLevel({ deviceMemory: 2, hardwareConcurrency: 8 })).toBe('light')
  })

  it('draws the light hands on 2 cores', async () => {
    const { handsLevel } = await fresh()
    expect(handsLevel({ deviceMemory: 8, hardwareConcurrency: 2 })).toBe('light')
  })
})

describe('slowFrames', () => {
  it('stays quiet at 60 frames a second', async () => {
    const { slowFrames } = await fresh()
    const watch = slowFrames()
    expect(Array.from({ length: 120 }, () => watch(16.7)).some(Boolean)).toBe(false)
  })

  it('says once when most frames take longer than a 30th of a second, and the next stage starts light', async () => {
    const { handsLevel, slowFrames } = await fresh()
    const watch = slowFrames()
    const said = Array.from({ length: 120 }, () => watch(45))
    expect(said.filter(Boolean)).toHaveLength(1)
    expect(handsLevel({ deviceMemory: 8, hardwareConcurrency: 8 })).toBe('light')
  })

  it('takes no notice of stalls, such as a busy or throttled window', async () => {
    const { slowFrames } = await fresh()
    const watch = slowFrames()
    expect(Array.from({ length: 120 }, () => watch(300)).some(Boolean)).toBe(false)
  })

  it('lets a few long frames pass', async () => {
    const { slowFrames } = await fresh()
    const watch = slowFrames()
    const said = Array.from({ length: 120 }, (_, i) => watch(i % 10 === 0 ? 120 : 16.7))
    expect(said.some(Boolean)).toBe(false)
  })
})
