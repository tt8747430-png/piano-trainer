import { expect, it } from 'vitest'
import { parseNumerals } from '@piano/music'
import { heardLine } from './in-songs'

it.each([
  ['i bVII', 3],
  ['i IV v i', 4],
])('hears the modal line %s come home once', (line, chords) => {
  expect(heardLine(parseNumerals(line) ?? [], true)).toHaveLength(chords)
})
