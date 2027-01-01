import { expect, it } from 'vitest'
import { commonDivisor } from './common-divisor'

it.each([
  [12, 18, 6],
  [18, 12, 6],
  [7, 5, 1],
  [5, 0, 5],
  [0, 5, 5],
  [-12, 18, 6],
  [12, -18, 6],
  [0, 0, 0],
])('%i and %i are both divided by %i', (a, b, divisor) => {
  expect(commonDivisor(a, b)).toBe(divisor)
})
