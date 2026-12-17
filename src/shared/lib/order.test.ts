import { describe, expect, it } from 'vitest'
import { inContentOrder, inListedOrder } from './order'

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

describe('inContentOrder', () => {
  it('sorts by order and keeps equal orders as they came', () => {
    const rows = [
      { id: 'c', order: 3 },
      { id: 'a', order: 1 },
      { id: 'x', order: 2 },
      { id: 'y', order: 2 },
    ]
    expect(inContentOrder(rows).map(({ id }) => id)).toStrictEqual(['a', 'x', 'y', 'c'])
  })
})
