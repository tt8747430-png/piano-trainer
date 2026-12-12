import { describe, expect, it } from 'vitest'
import { onThePiano } from './keyboard'

describe('onThePiano', () => {
  it.each([
    [60, 60],
    [21, 21],
    [108, 108],
    [20, 32],
    [0, 24],
    [109, 97],
    [127, 103],
  ])('brings %i to %i', (key, kept) => {
    expect(onThePiano(key)).toBe(kept)
  })
})
