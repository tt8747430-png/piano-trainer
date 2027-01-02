import { expect, it } from 'vitest'
import { removeChord, sheetToText, textToSheet, withSection } from '@piano/music/arrangement'
import { TRANSPOSITION_RANGE } from '@piano/music'
import { editTransposed } from './edit-transposed'

const KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

it.each(KEYS)('a chord taken from a transposed sheet in %s leaves the others as written', (key) => {
  const chords = 'C | Db | D# | Eb | F# | Gb | G# | Ab | A# | Bb | B'
  const own = textToSheet(`${key} 4/4; verse: ${chords} | F`)
  const left = textToSheet(`${key} 4/4; verse: ${chords}`)
  if (!own || !left) throw new Error('not a chord sheet')
  for (let by = TRANSPOSITION_RANGE.min; by <= TRANSPOSITION_RANGE.max; by += 1) {
    const edited = editTransposed(own, by, (sheet) =>
      withSection(sheet, 0, (section) => removeChord(section, 11)),
    )
    expect(sheetToText(edited)).toBe(sheetToText(left))
  }
})
