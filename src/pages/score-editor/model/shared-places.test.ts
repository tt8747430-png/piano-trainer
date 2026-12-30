import { expect, it } from 'vitest'
import { takenByProperties } from './shared-places'

it.each([
  ['closed', { open: false, place: 'bottom', playsByKeys: false }, null],
  [
    'at the bottom, the piano makes room',
    { open: true, place: 'bottom', playsByKeys: false },
    'keys',
  ],
  [
    'at the bottom while the computer keys play the piano, it stays',
    { open: true, place: 'bottom', playsByKeys: true },
    null,
  ],
  [
    'at the right, the signs make room',
    { open: true, place: 'right', playsByKeys: false },
    'notations',
  ],
  ['at the left, nothing does', { open: true, place: 'left', playsByKeys: false }, null],
] as const)('Properties %s', (_, properties, taken) => {
  expect(takenByProperties(properties)).toBe(taken)
})
