import { expect, it } from 'vitest'
import { lassoBox } from './lasso-box'

const at = (x: number, y: number) => ({ x, y })

it('spans from the press to the release of a drag', () => {
  expect(lassoBox([at(10, 20), at(80, 60), at(60, 50)])).toEqual({
    left: 10,
    top: 20,
    right: 60,
    bottom: 50,
  })
})

it('holds everything a closed loop goes around', () => {
  expect(lassoBox([at(10, 50), at(60, 20), at(110, 50), at(60, 80), at(14, 54)])).toEqual({
    left: 10,
    top: 20,
    right: 110,
    bottom: 80,
  })
})

it('is a point before the pointer moves', () => {
  expect(lassoBox([at(10, 20)])).toEqual({ left: 10, top: 20, right: 10, bottom: 20 })
})
