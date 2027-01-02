import { expect, it } from 'vitest'
import { printedChord } from '../theory'
import { moveChordAcross, sectionChords, sheetToText, textToSheet } from '.'

const sheetNamed = (text: string) => {
  const read = textToSheet(`C 4/4; ${text}`)
  if (!read) throw new Error(`not a chord sheet: ${text}`)
  return read
}

it.each([
  [
    'a whole bar past a shared one',
    'verse: C | F:2 G:2 | Am',
    [0, 0],
    [0, 1],
    'verse: F:2 G:2 | C | Am',
  ],
  [
    'a whole bar back past a shared one',
    'verse: F:2 G:2 | C',
    [0, 2],
    [0, 1],
    'verse: C | F:2 G:2',
  ],
  ['a whole bar past a whole bar', 'verse: C | F | G', [0, 0], [0, 1], 'verse: F | C | G'],
  ['a chord inside its bar', 'verse: C:2 F:2 | G', [0, 0], [0, 1], 'verse: F:2 C:2 | G'],
  [
    'a whole bar to the end of the next section',
    'verse: C | F; chorus: G',
    [0, 0],
    [1, 9],
    'verse: F; chorus: G | C',
  ],
  [
    'a whole bar into a shared bar of another section',
    'verse: C | F; chorus: G:2 Am:2',
    [0, 0],
    [1, 1],
    'verse: F; chorus: C | G:2 Am:2',
  ],
] as const)('moves %s, and says where it landed', (_, before, from, to, after) => {
  const was = sheetNamed(before)
  const place = ([section, index]: readonly [number, number]) => ({ section, index })
  const moved = moveChordAcross(was, place(from), place(to))
  const named = (sheet: typeof was, { section, index }: { section: number; index: number }) => {
    const held = sheet.sections[section]
    const chord = held && sectionChords(held)[index]
    return chord && printedChord(chord.chord)
  }
  expect(named(moved.sheet, moved.place)).toBe(named(was, place(from)))
  expect(sheetToText(moved.sheet)).toBe(sheetToText(sheetNamed(after)))
})
