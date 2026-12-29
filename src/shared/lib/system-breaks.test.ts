import { expect, it } from 'vitest'
import { breakSystems } from './system-breaks'

const bars = (count: number, width = 1) => Array.from({ length: count }, () => width)

it.each([
  ['a leftover bar is shared out', bars(9), 4, undefined, [3, 3, 3]],
  [
    'one crowded line does not leave the last one short',
    [...bars(4, 2), ...bars(9)],
    8,
    undefined,
    [3, 5, 5],
  ],
  ['no bar stands alone when two are about as even', [292, 123, 165, 123], 477, undefined, [2, 2]],
  ['a wide bar stands alone when two are far less even', [400, 60, 60, 60], 477, undefined, [1, 3]],
  ['a bar wider than the line stands alone', [1, 9, 1], 4, undefined, [1, 1, 1]],
  ['no line holds more bars than it may', bars(6), 100, 4, [3, 3]],
  ['everything fits one line', bars(3), 4, undefined, [3]],
  ['no bars, no lines', [], 4, undefined, []],
])('%s', (_, widths, room, most, lines) => {
  const sizes = breakSystems(widths, room, most)
  expect(sizes).toEqual(lines)
  expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(widths.length)
})
