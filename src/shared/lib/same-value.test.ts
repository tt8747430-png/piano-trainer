import { describe, expect, it } from 'vitest'
import { sameValue } from './same-value'

describe('comparing two values', () => {
  it('takes fields in any order, and a field left undefined as not there', () => {
    expect(
      sameValue({ from: 1, to: { bar: 2, beat: 3 } }, { to: { beat: 3, bar: 2 }, from: 1 }),
    ).toBe(true)
    expect(sameValue({ from: 1, to: undefined }, { from: 1 })).toBe(true)
  })

  it('tells apart another value, a missing field and another order in a list', () => {
    expect(sameValue({ from: 1 }, { from: 2 })).toBe(false)
    expect(sameValue({ from: 1, to: 2 }, { from: 1, at: 2 })).toBe(false)
    expect(sameValue([1, 2], [2, 1])).toBe(false)
    expect(sameValue([], {})).toBe(false)
  })
})
