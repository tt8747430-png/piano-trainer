import { describe, expect, it } from 'vitest'
import { defaultPattern, firstPattern, patternEntries } from './groups'

describe('pattern rows in their order', () => {
  it('lists the patterns by their order', () => {
    expect(patternEntries().map(({ id }) => id)).toStrictEqual(['M1', 'r1', 'r2', 'block'])
  })

  it('takes the first pattern by order', () => {
    expect(firstPattern()).toBe('M1')
  })

  it('takes the pattern a row names as the default for a song and for chords', () => {
    expect(defaultPattern('song')).toBe('r1')
    expect(defaultPattern('chords')).toBe('block')
  })
})
