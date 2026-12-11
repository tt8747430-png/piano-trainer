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
})
