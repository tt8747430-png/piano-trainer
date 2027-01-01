import { expect, it } from 'vitest'
import { sizesInSight, widthScale } from './fit-scale'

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

it.each([
  ['every size when there is room', 100, 200, 100, [70, 100, 150]],
  ['none past the one that fills the height', 70, 90, 70, [70, 100]],
  ['the size it can show of a larger one', 150, 90, 90, [70, 90]],
])('offers a pinch %s', (_, size, most, shown, sizes) => {
  const chosen = { size, sizes: [70, 100, 150], onSize: () => undefined }
  expect(sizesInSight(chosen, most)).toMatchObject({ size: shown, sizes })
})
