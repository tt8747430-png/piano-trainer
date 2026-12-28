import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { keysHeight, roomAbove } from './camera'

const FOUR_OCTAVES = { from: midi(36), to: midi(84) }
const ONE_OCTAVE = { from: midi(60), to: midi(72) }

it.each([
  ['four octaves on a laptop', 1030, 286, FOUR_OCTAVES, 0],
  ['four octaves across a wide player', 1188, 400, FOUR_OCTAVES, 0],
  ['two octaves on a phone', 402, 220, { from: midi(60), to: midi(84) }, 0],
  ['two hands far apart on a phone', 402, 220, FOUR_OCTAVES, 0.45],
])('is no taller than its keys and their names need: %s', (_, width, asked, range, apart) => {
  const height = keysHeight({ width, height: asked }, range, apart, 'seat')
  expect(height).toBeLessThan(asked)
  expect(roomAbove({ width, height }, range, apart, 'seat')).toBeCloseTo(34, 0)
})

it('keeps the height asked for when the keys fill it', () => {
  expect(keysHeight({ width: 1030, height: 200 }, ONE_OCTAVE, 0, 'seat')).toBe(200)
})
