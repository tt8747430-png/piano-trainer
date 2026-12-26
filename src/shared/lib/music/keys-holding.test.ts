import { expect, it } from 'vitest'
import { keySymbol, keysHolding, note } from '.'

it('names the keys a dominant 7th leads to first', () => {
  const keys = keysHolding(note('D'), 'd7').map(({ key }) => keySymbol(key))
  expect(keys.slice(0, 2)).toEqual(['G', 'Gm'])
})

it('keeps the order of the circle for any other chord', () => {
  const keys = keysHolding(note('C'), 'maj').map(({ key }) => keySymbol(key))
  expect(keys.slice(0, 3)).toEqual(['C', 'G', 'F'])
})
