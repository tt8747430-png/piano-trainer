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
  const sizes = breakSystems(widths, { room, most })
  expect(sizes).toEqual(lines)
  expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(widths.length)
})

it.each([
  ['a fixed number of bars, however wide', bars(10, 9), 4, {}, [4, 4, 2]],
  ['a pickup is not one of them', bars(9), 4, { pickup: true }, [5, 4]],
  ['only the set breaks', bars(9, 9), 'breaks', {}, [9]],
  ['after the last set break, what fits', bars(6, 9), 'breaks', { last: true }, [2, 2, 2]],
] as const)('%s', (_, widths, perSystem, run, lines) => {
  expect(breakSystems(widths, { room: 20, perSystem }, run)).toEqual(lines)
})

it('leaves room for the signs that open a line at a bar', () => {
  expect(breakSystems(bars(8), { room: 4 }, { leads: [0, 0, 0, 0, 1, 1, 1, 1] })).toEqual([3, 3, 2])
})
