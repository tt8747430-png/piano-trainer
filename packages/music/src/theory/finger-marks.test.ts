import { describe, expect, it } from 'vitest'
import { fingeringText, readFingerings } from './finger-marks'

const said = (text: string, notes: number) =>
  readFingerings(text, notes)?.map(({ finger, marks }) => fingeringText(finger, marks)) ?? null

describe('fingering as it is typed', () => {
  it.each([
    ['3', 1, ['3']],
    ['3-2', 1, ['3-2']],
    ['2(3)', 1, ['2(3)']],
    ['2(3', 1, ['2(3)']],
    ['[4]', 1, ['[4]']],
    ['(4)', 1, ['(4)']],
    ['[2(3)]', 1, ['[2(3)]']],
    ['2343', 1, ['2343']],
    ['2-', 1, ['2']],
    ['', 1, []],
    ['135', 3, ['1', '3', '5']],
    ['1,3,5', 3, ['1', '3', '5']],
    ['13-25', 3, ['1', '3-2', '5']],
    ['1 3(4)[5]', 3, ['1', '3(4)', '[5]']],
    ['(1)(3)(5)', 3, ['(1)', '(3)', '(5)']],
    ['[1](3)', 2, ['[1]', '(3)']],
    ['2(3)(4)', 2, ['2(3)', '(4)']],
    ['23 4', 2, ['23', '4']],
    ['1 2', 1, null],
    ['1235', 3, null],
    ['4]', 1, null],
  ])('reads %j on %i notes', (text, notes, expected) => {
    expect(said(text, notes)).toEqual(expected)
  })
})
