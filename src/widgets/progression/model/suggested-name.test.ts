import { expect, it } from 'vitest'
import { suggestedName } from './suggested-name'

it.each([
  ['a line of the library by its name', 'I-V-vi-IV', false, 'Four chords'],
  ['another line by its numerals', 'I-I-bVII', false, 'I – I – ♭VII'],
  ['nothing for an empty line', '', false, ''],
])('names %s', (_, line, minor, name) => {
  expect(suggestedName(line, minor, 'en')).toBe(name)
})
