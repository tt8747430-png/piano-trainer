import { describe, expect, it } from 'vitest'
import { ticksOf, tupletOf } from '@/shared/lib/notation'
import { valueOf } from './values'

describe('a length named as a note value', () => {
  it('names a dotted half in 12/8 as a dotted half, never a whole quadruplet', () => {
    expect(valueOf(ticksOf({ value: 2, dots: 1 }, '12/8'), '12/8')).toEqual({ value: 2, dots: 1 })
  })

  it('names a triplet eighth as a triplet', () => {
    const tuplet = tupletOf(3, '4/4')
    if (!tuplet) throw new Error('no triplet in 4/4')
    const ticks = ticksOf({ value: 8, dots: 0, tuplet }, '4/4')
    expect(valueOf(ticks, '4/4')).toEqual({ value: 8, dots: 0, tuplet })
  })

  it('names five eighths in the time of three by the ratio they stand in, and none outside one', () => {
    expect(valueOf((3 * 5040) / 10, '4/4')).toBeNull()
    expect(valueOf((3 * 5040) / 10, '4/4', { num: 5, numbase: 3 })).toEqual({
      value: 8,
      dots: 0,
      tuplet: { num: 5, numbase: 3 },
    })
    const dottedSixteenth = ticksOf({ value: 16, dots: 1 }, '4/4')
    expect(valueOf(dottedSixteenth, '4/4')).toEqual({ value: 16, dots: 1 })
    expect(valueOf(dottedSixteenth, '4/4', { num: 4, numbase: 3 })).toEqual({
      value: 8,
      dots: 0,
      tuplet: { num: 4, numbase: 3 },
    })
  })
})
