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

it.each([
  [note('C'), 'maj7', ['C', 'G', 'Am', 'Em']],
  [note('G'), 'd7', ['C', 'Cm', 'Am', 'Dm']],
] as const)(
  'finds a chord in a minor key only where one form of its scale holds it: %o %s',
  (root, quality, held) => {
    const keys = keysHolding(root, quality).map(({ key }) => keySymbol(key))
    expect(keys).toHaveLength(held.length)
    expect(keys).toEqual(expect.arrayContaining([...held]))
  },
)
