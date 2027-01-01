import { expect, it } from 'vitest'
import { partitionPoint } from './partition-point'

it.each([
  [[], 3, 0],
  [[1, 2, 4], 0, 0],
  [[1, 2, 2, 4], 2, 1],
  [[1, 2, 4], 3, 2],
  [[1, 2, 4], 9, 3],
])('in %j, %i comes after %i of the numbers', (sorted, limit, count) => {
  expect(partitionPoint(sorted, (each) => each < limit)).toBe(count)
})
