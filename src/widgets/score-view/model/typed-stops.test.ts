import { expect, it } from 'vitest'
import { typedStops } from './typed-stops'

const STOPS = ' -_'

it('finds no stop in a word being typed or taken back', () => {
  expect(typedStops('la', 'lam', STOPS)).toBeNull()
  expect(typedStops('la-', 'la', STOPS)).toBeNull()
  expect(typedStops('la-', 'lad-', STOPS)).toBeNull()
})

it('ends the whole word at a stop, wherever in it the stop is typed', () => {
  expect(typedStops('la', 'la ', STOPS)).toEqual({ entries: [{ text: 'la', stop: ' ' }], rest: '' })
  expect(typedStops('la', 'l a', STOPS)).toEqual({ entries: [{ text: 'la', stop: ' ' }], rest: '' })
})

it('keeps a chosen word that a stop is typed over', () => {
  expect(typedStops('la', '-', STOPS)).toEqual({ entries: [{ text: 'la', stop: '-' }], rest: '' })
})

it('ends each of several words, and leaves the last one open', () => {
  expect(typedStops('', 'Twin-kle star', STOPS)).toEqual({
    entries: [
      { text: 'Twin', stop: '-' },
      { text: 'kle', stop: ' ' },
    ],
    rest: 'star',
  })
})
