import { expect, it } from 'vitest'
import { C_MAJOR, numeralChord, parseNumerals } from '@piano/music'
import { addSection, emptySheet } from '.'

it('goes on from a verse with a chorus, and from a chorus with a verse', () => {
  const sheet = addSection(addSection(emptySheet()))
  expect(sheet.sections.map((section) => section.kind)).toEqual(['verse', 'chorus', 'verse'])
})

it('writes chords as a new section, or into the last one while it is empty', () => {
  const chords = (parseNumerals('I-V') ?? []).map((numeral) =>
    numeralChord(numeral, C_MAJOR, 'triads'),
  )
  const filled = addSection(emptySheet(), chords)
  expect(filled.sections.map(({ kind, bars }) => [kind, bars.length])).toEqual([['verse', 2]])
  expect(addSection(filled, chords).sections.map(({ kind, bars }) => [kind, bars.length])).toEqual([
    ['verse', 2],
    ['chorus', 2],
  ])
})
