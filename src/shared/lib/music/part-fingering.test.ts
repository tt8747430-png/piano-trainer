import { describe, expect, it } from 'vitest'
import { fingerPart, type PartNote } from './part-fingering'
import { midi } from './pitch'

const together = (keys: readonly number[], start = 0): PartNote[] =>
  keys.map((key) => ({ key: midi(key), start, end: start + 480 }))

describe('fingerPart', () => {
  it('gives the left hand its fifth finger on the lower note of a fifth', () => {
    expect(fingerPart(together([48, 55]), 'lh')[0]).toBeGreaterThan(2)
  })

  it('gives the left hand its thumb on the upper note of a fifth', () => {
    expect(fingerPart(together([48, 55]), 'lh')[1]).toBe(1)
  })

  it('numbers every two-note chord toward the thumb in the left hand', () => {
    for (let low = 36; low < 60; low += 1)
      for (let gap = 1; gap <= 12; gap += 1) {
        const [lower = 0, upper = 0] = fingerPart(together([low, low + gap]), 'lh')
        expect(lower, `${low}+${gap}`).toBeGreaterThan(upper)
      }
  })

  it('numbers every two-note chord away from the thumb in the right hand', () => {
    for (let low = 55; low < 80; low += 1)
      for (let gap = 1; gap <= 12; gap += 1) {
        const [lower = 0, upper = 0] = fingerPart(together([low, low + gap]), 'rh')
        expect(lower, `${low}+${gap}`).toBeLessThan(upper)
      }
  })

  it('keeps the order through a run of dyads in either hand', () => {
    const run = [0, 2, 4, 5, 7].flatMap((step, i) => together([48 + step, 52 + step], i * 480))
    const lh = fingerPart(run, 'lh')
    for (let i = 0; i < lh.length; i += 2) expect(lh[i] ?? 0).toBeGreaterThan(lh[i + 1] ?? 0)
    const rh = fingerPart(
      run.map((note) => ({ ...note, key: midi(note.key + 12) })),
      'rh',
    )
    for (let i = 0; i < rh.length; i += 2) expect(rh[i] ?? 0).toBeLessThan(rh[i + 1] ?? 0)
  })
})
