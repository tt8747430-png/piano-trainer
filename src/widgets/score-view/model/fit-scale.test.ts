import { expect, it } from 'vitest'
import { widthScale } from './fit-scale'

it.each([
  [760, 1],
  [1200, 1],
  [608, 0.8],
  [370, 0.62],
  [288, 0.62],
])('draws the notation %i px wide at %f of its size', (width, scale) => {
  expect(widthScale(width)).toBeCloseTo(scale)
})

it('draws it smaller where large text leaves a very narrow screen', () => {
  expect(widthScale(208)).toBeCloseTo(0.52)
  expect(widthScale(169)).toBeCloseTo(0.45)
  expect(widthScale(100)).toBeCloseTo(0.45)
})
