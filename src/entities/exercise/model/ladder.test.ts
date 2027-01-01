import { expect, it } from 'vitest'
import { rungAbove, rungBelow } from './ladder'

it.each([
  [50, 60, 50],
  [60, 72, 60],
  [80, 84, 60],
  [84, 96, 72],
  [132, 132, 120],
  [160, 160, 120],
])('from %i steps up to %i and down to %i', (tempo, above, below) => {
  expect([rungAbove(tempo), rungBelow(tempo)]).toEqual([above, below])
})
