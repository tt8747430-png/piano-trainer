import { describe, expect, it } from 'vitest'
import { readDraft, type Draft, type DivisiChange } from '@/entities/piece'
import { singleStaff } from '@/shared/lib/notation'
import { deleteBars, insertBar, insertBarBefore, joinBars, splitBar, unrollRepeats } from './bars'
import { divide } from './instruments'

const song = (line: string): Draft => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: [line],
    staves: [
      { name: 'Alto', clef: 'treble', notes: '' },
      { name: 'Tenor', clef: 'treble', notes: '' },
    ],
    leadSheet: true,
  })
  const cue = { staff: singleStaff(1), from: singleStaff(0), first: 1, last: 2 }
  return { ...draft, layouts: { parts: { tenor: { cues: [cue] } } } }
}

const LINE = '{verse} C F G C'
const cued = (draft: Draft) =>
  draft.layouts.parts?.tenor?.cues?.map(({ first, last }) => [first, last]) ?? []
const divided = (draft: Draft): readonly DivisiChange[] =>
  draft.players?.flatMap(({ instruments }) =>
    instruments.flatMap(({ divisi }) => divisi?.changes ?? []),
  ) ?? []

describe('a cue', () => {
  it('moves on when bars come in before it', () => {
    expect(cued(insertBar(song(LINE), 0))).toEqual([[2, 3]])
    expect(cued(insertBarBefore(song(LINE), 0))).toEqual([[2, 3]])
  })

  it('stays where it is when bars come in after it', () => {
    expect(cued(insertBar(song(LINE), 2))).toEqual([[1, 2]])
  })

  it('grows round a bar put inside it', () => {
    expect(cued(insertBar(song(LINE), 1))).toEqual([[1, 3]])
  })

  it('moves back, shrinks or goes with the deleted bars', () => {
    expect(cued(deleteBars(song(LINE), { from: 0, to: 0 }))).toEqual([[0, 1]])
    expect(cued(deleteBars(song(LINE), { from: 2, to: 3 }))).toEqual([[1, 1]])
    expect(cued(deleteBars(song(LINE), { from: 1, to: 2 }))).toEqual([])
  })

  it('follows bars joined and split', () => {
    expect(cued(joinBars(song(LINE), { from: 0, to: 1 }))).toEqual([[0, 1]])
    expect(cued(splitBar(song(LINE), 10080 * 2))).toEqual([[2, 3]])
  })

  it('sounds again when the repeats are written out', () => {
    expect(cued(unrollRepeats(song('{verse} |: C F :| G C')))).toEqual([
      [1, 1],
      [3, 4],
    ])
  })
})

describe('a divided staff', () => {
  const split = divide(song(LINE), singleStaff(0), { from: 1, to: 2 }, 2)

  it('divides and joins at the same music after bars come in or go', () => {
    expect(divided(split)).toEqual([
      { bar: 2, parts: 2 },
      { bar: 4, parts: 1 },
    ])
    expect(divided(insertBar(split, 0))).toEqual([
      { bar: 3, parts: 2 },
      { bar: 5, parts: 1 },
    ])
    expect(divided(deleteBars(split, { from: 0, to: 1 }))).toEqual([
      { bar: 1, parts: 2 },
      { bar: 2, parts: 1 },
    ])
  })

  it('keeps its other staff when the divided bars go', () => {
    expect(divided(deleteBars(split, { from: 1, to: 2 }))).toEqual([{ bar: 1, parts: 1 }])
  })
})
