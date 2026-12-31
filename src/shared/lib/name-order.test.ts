import { expect, it } from 'vitest'
import { nameOrder } from './name-order'

it.each([
  ['numbers by their size', 'en', ['Étude No. 2', 'Étude No. 10', 'Étude No. 100']],
  ['an accent beside its letter', 'en', ['Etude', 'Étude', 'Fugue']],
  ['Russian by its own alphabet', 'ru', ['Ёлка', 'Жаворонок', 'Этюд № 9', 'Этюд № 12']],
])('sorts %s', (_, locale, names) => {
  expect(names.toReversed().toSorted(nameOrder(locale))).toEqual(names)
})
