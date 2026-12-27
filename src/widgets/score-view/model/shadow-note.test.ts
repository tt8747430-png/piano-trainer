import { expect, it } from 'vitest'
import { shadowAt } from './shadow-note'

const LINES = { top: 40, bottom: 72 }
const linesOf = (y: number) => {
  const shadow = shadowAt(LINES, 0, y)
  return shadow?.ledgers.map((at) => shadow.top + at)
}

it('stands on the line or space nearest the pointer', () => {
  expect(shadowAt(LINES, 10, 49)).toEqual({
    left: 10,
    top: 44,
    width: 10.4,
    height: 8,
    ledgers: [],
  })
})

it('has the ledger lines between the staff and the note', () => {
  expect(linesOf(36)).toEqual([])
  expect(linesOf(16)).toEqual([32, 24, 16])
  expect(linesOf(20)).toEqual([32, 24])
  expect(linesOf(88)).toEqual([80, 88])
})

it('shows nothing beyond its reach', () => {
  expect(shadowAt(LINES, 0, 0, 6)).toBeNull()
})
