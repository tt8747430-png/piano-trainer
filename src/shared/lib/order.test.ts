import { describe, expect, it } from 'vitest'
import { inListedOrder } from './order'

const items = (...ids: string[]) => ids.map((id) => ({ id }))

describe('inListedOrder', () => {
  it('puts the listed items in the list’s order, then the rest as they came', () => {
    expect(inListedOrder(items('c', 'x', 'a', 'b', 'w'), ['a', 'b', 'c'])).toStrictEqual(
      items('a', 'b', 'c', 'x', 'w'),
    )
  })

  it('skips a listed id no item has', () => {
    expect(inListedOrder(items('b', 'a'), ['gone', 'a', 'b'])).toStrictEqual(items('a', 'b'))
  })
})
