import { expect, it } from 'vitest'
import { pageFormat } from './piece-layout'

it('is the size, orientation and margins the layout asks for', () => {
  const { width, height, margins } = pageFormat({
    pageSize: 'a5',
    orientation: 'landscape',
    margins: { top: 1, bottom: 2, left: 2.54, right: 1.5 },
  })
  expect([width, height].map(Math.round)).toEqual([794, 559])
  expect(margins.left).toBeCloseTo(96)
  expect(margins.bottom).toBeCloseTo(2 * margins.top)
})
