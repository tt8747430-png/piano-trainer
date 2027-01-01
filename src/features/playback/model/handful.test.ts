import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { isHandful } from './handful'

it.each([
  ['four keys side by side', [60, 61, 62, 63], true],
  ['a palm with a gap in it', [55, 60, 61, 62, 63, 66], true],
  ['a minor 9th with its tight notes', [60, 62, 63, 67, 70], false],
  ['three keys side by side', [60, 61, 62], false],
  ['five white keys side by side', [60, 62, 64, 65, 67], true],
  ['a major 9th upside down', [59, 60, 62, 64], false],
  ['a major 7th upside down', [59, 60, 64, 67], false],
])('%s', (_, keys, handful) => {
  expect(isHandful(keys.map((key) => midi(key)))).toBe(handful)
})
