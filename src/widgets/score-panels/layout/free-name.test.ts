import { expect, it } from 'vitest'
import { freeName } from './free-name'

it.each([
  [[], 'Style 1'],
  [['Style 1', 'Style 2'], 'Style 3'],
  [['Style 2'], 'Style 1'],
  [['Style 1', 'Style 3', 'Mine'], 'Style 2'],
])('after %j the next is %s', (taken, name) => {
  expect(freeName(taken, (n) => `Style ${n}`)).toBe(name)
})
