import { expect, it } from 'vitest'
import { keyNamed } from '@piano/music/testing'
import { keyWalk } from './key-walk'

const WALKS = [
  ['C', 'C Dm Em F G Am B°', [48, 50, 52, 53, 55, 57, 59]],
  ['G', 'G Am Bm C D Em F#°', [55, 57, 59, 60, 62, 64, 66]],
  ['Am', 'Am B° C Dm Em F G', [57, 59, 60, 62, 64, 65, 67]],
] as const

it.each(WALKS)('walks the chords of %s up the scale', (key, symbols, roots) => {
  const walk = keyWalk(keyNamed(key))
  expect(walk.map(({ symbol }) => symbol).join(' ')).toBe(symbols)
  expect(walk.map(({ keys }) => keys[0])).toEqual(roots)
})
