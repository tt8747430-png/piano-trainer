import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { EMPTY_HAND, handAfter } from './chord-in-hand'

it.each<[string, readonly number[], readonly number[]]>([
  ['the keys that are down', [60, 64, 67], [60, 64, 67]],
  ['the whole chord while its fingers lift', [60, 64, 67, -67, -60], [60, 64, 67]],
  ['nothing once every key is up', [60, 64, -64, -60], []],
  ['the new chord over a finger that stayed', [60, 64, 67, -64, -67, 65, 69], [60, 65, 69]],
])('shows %s', (_, moves, shown) => {
  const hand = moves.reduce(
    (now, move) => handAfter(now, { midi: midi(Math.abs(move)), on: move > 0 }),
    EMPTY_HAND,
  )
  expect(hand.shown).toEqual(shown)
})
