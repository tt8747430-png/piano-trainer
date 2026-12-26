import { describe, expect, it } from 'vitest'
import { runPlace } from './run-music'

describe('the place in a run', () => {
  it('counts chords when every key holds a single chord', () => {
    expect(runPlace(0, 13, 13)).toEqual({ unit: 'chord', at: 1, of: 13 })
  })

  it('counts keys when a key holds several chords', () => {
    expect(runPlace(4, 36, 12)).toEqual({ unit: 'key', at: 2, of: 12 })
  })

  it('counts chords in a run of one key', () => {
    expect(runPlace(2, 3, 1)).toEqual({ unit: 'chord', at: 3, of: 3 })
  })
})
