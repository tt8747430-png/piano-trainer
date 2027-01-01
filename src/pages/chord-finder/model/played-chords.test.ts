import { expect, it } from 'vitest'
import { C_MAJOR, midi, parseNumerals, numeralChord, printedChord } from '@piano/music'
import { chordSheetLine } from './played-chords'

const keys = (...numbers: number[]) => numbers.map((each) => midi(each))
const names = (line: string | undefined) =>
  (line ? (parseNumerals(line) ?? []) : []).map((numeral) =>
    printedChord(numeralChord(numeral, C_MAJOR, 'triads')),
  )

it('the chords played open as a chord sheet, each with its bass', () => {
  const line = chordSheetLine(
    [keys(60, 64, 67), keys(57, 60, 64, 67), keys(53, 57, 60), keys(59, 62, 67), keys(58, 62, 65)],
    C_MAJOR,
  )
  expect(names(line)).toEqual(['C', 'Am7', 'F', 'G/B', 'B♭'])
})

it('notes and intervals are left out, and one chord alone is no sheet', () => {
  expect(
    names(chordSheetLine([keys(60), keys(60, 64, 67), keys(60, 64), keys(62, 65, 69)], C_MAJOR)),
  ).toEqual(['C', 'Dm'])
  expect(chordSheetLine([keys(60, 64, 67), keys(60)], C_MAJOR)).toBeUndefined()
})
