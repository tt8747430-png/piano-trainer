import { expect, it } from 'vitest'
import { unreadInProgression } from '.'

it.each([
  ['I xyz V', 'xyz'],
  ['C Am7 Hello G7', 'Hello'],
  ['I – V – vi – IV', undefined],
  ['I-V-vi-IV', undefined],
  ['c am7 | dm7 g7', undefined],
  ['I V C G', undefined],
  ['', undefined],
])('names what can’t be read in “%s”', (text, word) => {
  expect(unreadInProgression(text)).toBe(word)
})
