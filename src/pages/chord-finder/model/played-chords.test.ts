import { expect, it } from 'vitest'
import { C_MAJOR, midi, parseNumerals, numeralChord, printedChord } from '@piano/music'
import { chordSheetLine, progressionPlayed } from './played-chords'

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

const C = keys(60, 64, 67)
const G = keys(55, 59, 62)
const D = keys(50, 54, 57)
const E_MINOR = keys(52, 55, 59)
const A_MINOR = keys(57, 60, 64)
const F = keys(53, 57, 60)

it.each([
  ['the key of the page', [C, G, A_MINOR, F], { line: 'I-V-vi-IV', key: 'C' }],
  ['the key they are in', [G, D, E_MINOR, C], { line: 'I-V-vi-IV', key: 'G' }],
  ['their key, without single notes', [C, keys(60), A_MINOR], { line: 'I-vi', key: 'C' }],
  ['no key when there is only one', [C], undefined],
])('chords played are saved as a progression in %s', (_, played, progression) => {
  expect(progressionPlayed(played, C_MAJOR)).toEqual(progression)
})
