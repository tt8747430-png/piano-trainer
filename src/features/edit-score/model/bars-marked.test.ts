import { describe, expect, it } from 'vitest'
import { readDraft, type Draft, type DivisiChange } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { singleStaff } from '@piano/music/notation'
import {
  deleteBars,
  insertBar,
  insertBarBefore,
  joinBars,
  removeTime,
  splitBar,
  unrollRepeats,
} from './bars'
import { restsInSomeBar } from './form-edits'
import { divide } from './instruments'

const song = (...lines: string[]): Draft => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines,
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

describe('marks moved by hand in one layout', () => {
  const BAR = 4 * TICKS_PER_BEAT
  const by = { x: 1, y: 2 }
  const moved = (refs: readonly string[], ...lines: string[]): Draft => ({
    ...song(...(lines.length > 0 ? lines : [LINE])),
    layouts: {
      parts: { tenor: { moves: Object.fromEntries(refs.map((ref) => [ref, { symbol: by }])) } },
    },
  })
  const places = (draft: Draft) => Object.keys(draft.layouts.parts?.tenor?.moves ?? {}).sort()
  const all = [`chord@${2 * BAR}`, `staff0@${2 * BAR}`, `pedal@${2 * BAR}`, 'bar@2', 'verse@1']
  const at = (bar: number) =>
    [
      `chord@${bar * BAR}`,
      `staff0@${bar * BAR}`,
      `pedal@${bar * BAR}`,
      `bar@${bar}`,
      'verse@1',
    ].sort()

  it('keep to their music when bars come in or go before them', () => {
    expect(places(insertBar(moved(all), 0))).toEqual(at(3))
    expect(places(insertBarBefore(moved(all), 0))).toEqual(at(3))
    expect(places(deleteBars(moved(all), { from: 0, to: 0 }))).toEqual(at(1))
  })

  it('stay when bars come in or go after them, and go with their own bar', () => {
    expect(places(insertBar(moved(all), 2))).toEqual(at(2))
    expect(places(deleteBars(moved(all), { from: 2, to: 2 }))).toEqual(['verse@1'])
  })

  it('follow time taken out, bars joined and bars split', () => {
    const chord = [`chord@${2 * BAR}`]
    expect(places(removeTime(moved(chord), { from: 0, to: TICKS_PER_BEAT }))).toEqual([
      `chord@${2 * BAR - TICKS_PER_BEAT}`,
    ])
    expect(places(joinBars(moved(all), { from: 0, to: 1 }))).toContain('bar@1')
    expect(places(splitBar(moved(['bar@2']), TICKS_PER_BEAT))).toEqual(['bar@3'])
  })

  it('stand at each playing when the repeats are written out', () => {
    expect(
      places(unrollRepeats(moved([`chord@${BAR}`, 'bar@1'], '{verse} |: C F :| G C'))),
    ).toEqual(['bar@1', 'bar@3', `chord@${3 * BAR}`, `chord@${BAR}`])
  })

  it('a section’s name follows its section', () => {
    const draft = moved(['section@1'], '{verse} C F', '{chorus} G C')
    expect(places(deleteBars(draft, { from: 0, to: 1 }))).toEqual(['section@0'])
  })
})

describe('the bars a cue can stand in', () => {
  const sung = (notes: string): Draft =>
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: [LINE],
      staves: [{ name: 'Alto', clef: 'treble', notes }],
      leadSheet: true,
    })

  it.each([
    [{ from: 0, to: 0 }, false],
    [{ from: 1, to: 1 }, false],
    [{ from: 2, to: 2 }, true],
    [{ from: 0, to: 2 }, true],
  ])('%j has a bar the part rests in: %s', (bars, rests) => {
    expect(restsInSomeBar(sung('C5/4 | r/2 D5/2 | r/4 | r/4'), singleStaff(0), bars)).toBe(rests)
  })
})
