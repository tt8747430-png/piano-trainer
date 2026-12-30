import { expect, it } from 'vitest'
import { allLocalesReady, i18n } from './index'

await allLocalesReady()

it.each([
  ['en', '2.5', 'Bar 1, beat 2.5'],
  ['ru', '2.5', 'Такт 1, доля 2,5'],
  ['ru', '3', 'Такт 1, доля 3'],
  ['ru', '7:3', 'Такт 1, доля 7:3'],
])('writes a place between beats as %s does: %s', (locale, beat, said) => {
  expect(i18n.getFixedT(locale, 'editor')('printed.placeAt', { bar: 1, beat })).toBe(said)
})
