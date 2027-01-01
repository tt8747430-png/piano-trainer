import { expect, it } from 'vitest'
import { C_MAJOR, numeralChord, parseNumerals, printedChord } from '@piano/music'
import { lineSheet, sectionChords, transposeSection } from '.'

const sheet = lineSheet(
  (parseNumerals('I-V-vi-IV') ?? []).map((numeral) => numeralChord(numeral, C_MAJOR, 'triads')),
  C_MAJOR,
  '4/4',
)

it.each([
  ['a semitone up', [1], 'D♭ A♭ B♭m G♭'],
  ['a whole tone up', [2], 'D A Bm G'],
  ['up twice, spelled in the key it has reached', [1, 1], 'D A Bm G'],
  ['a semitone down', [-1], 'B F♯ G♯m E'],
  ['up and down again', [1, -1], 'C G Am F'],
])('moves a section %s', (_, moves, chords) => {
  const moved = sheet.sections.map((section) => moves.reduce(transposeSection, section))
  expect(
    moved
      .flatMap(sectionChords)
      .map(({ chord }) => printedChord(chord))
      .join(' '),
  ).toBe(chords)
})
