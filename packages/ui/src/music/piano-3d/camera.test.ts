import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { frame, inSight, keysHeight, litPlaces, middleOf, roomAbove } from './camera'
import { KEY, keyX } from './keys'

const FOUR_OCTAVES = { from: midi(36), to: midi(84) }
const ONE_OCTAVE = { from: midi(60), to: midi(72) }

it.each([
  ['four octaves on a laptop', 1030, 286, FOUR_OCTAVES, 0],
  ['four octaves across a wide player', 1188, 400, FOUR_OCTAVES, 0],
  ['two octaves on a phone', 402, 220, { from: midi(60), to: midi(84) }, 0],
  ['two hands far apart on a phone', 402, 220, FOUR_OCTAVES, 0.45],
])('is no taller than its keys and their names need: %s', (_, width, asked, range, apart) => {
  const height = keysHeight({ width, height: asked }, range, apart, 'seat', true)
  expect(height).toBeLessThan(asked)
  expect(roomAbove({ width, height }, range, apart, 'seat')).toBeCloseTo(34, 0)
})

it.each([
  ['a laptop', 1030, 286],
  ['a phone', 402, 220],
])('leaves no band over the keys where no names stand: %s', (_, width, asked) => {
  const height = keysHeight({ width, height: asked }, FOUR_OCTAVES, 0, 'seat', false)
  expect(Math.abs(roomAbove({ width, height }, FOUR_OCTAVES, 0, 'seat'))).toBeLessThan(1)
})

it('keeps the height asked for when the keys fill it', () => {
  expect(keysHeight({ width: 1030, height: 200 }, ONE_OCTAVE, 0, 'seat', true)).toBe(200)
})

it.each([
  ['a chosen key, after its sound has ended', { selected: new Set([midi(71)]) }],
  ['a wrong key', { wrong: new Set([midi(71)]) }],
  ['a chosen key while it sounds', { selected: new Set([midi(71)]), down: new Set([midi(71)]) }],
])('stands over %s', (_, states) => {
  const framing = frame({ width: 402, height: 170 }, FOUR_OCTAVES, 0, 'seat')
  expect(middleOf(litPlaces(states), framing)).toBeCloseTo(keyX(midi(71)))
  expect(middleOf(litPlaces({}), framing)).toBe(framing.x)
})

it('moves just far enough to take in what sounds, and stands over its middle when not all of it fits', () => {
  const framing = frame({ width: 402, height: 170 }, FOUR_OCTAVES, 0, 'seat')
  const x = keyX(midi(48))
  const near = keyX(midi(48)) + framing.across / 2
  const moved = inSight(framing, x, [x, near])
  expect(moved).toBeGreaterThan(x)
  expect(near).toBeLessThan(moved + framing.across / 2 - KEY.width)
  expect(inSight(framing, x, [x, x + KEY.width])).toBe(x)
  expect(inSight(framing, x, [x, x + 2 * framing.across])).toBeCloseTo(x + framing.across)
})
