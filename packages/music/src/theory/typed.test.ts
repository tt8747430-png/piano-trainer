import { describe, expect, it } from 'vitest'
import { parseTypedTime } from './typed'

describe('a typed time signature', () => {
  it('reads beats in brackets as the grouping of the meter they add up to', () => {
    expect(parseTypedTime('[2+2+3]/8')).toEqual({
      meter: '7/8',
      grouping: [2, 2, 3],
      symbol: false,
      pickup: 0,
    })
  })

  it('reads beats without brackets as an additive meter', () => {
    expect(parseTypedTime('2+2+3/8')).toEqual({ meter: '2+2+3/8', symbol: false, pickup: 0 })
  })
})
