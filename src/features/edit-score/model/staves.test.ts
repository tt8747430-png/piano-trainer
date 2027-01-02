import { describe, expect, it } from 'vitest'
import { playersOf, playerStaves, readDraft, writeDraft, type Draft } from '@/entities/piece'
import { addExtraStaff } from './extra-staves'
import { addStaff, orderStaves, removeStaff } from './staves'

const draft: Draft = {
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves: [{ notes: 'C5/4' }, { notes: 'E4/2 G4/2' }, { notes: 'C3/4' }],
    leadSheet: true,
    layouts: { score: { staffScales: { staff1: 80 } } },
  }),
  spans: [{ kind: 'slur', layer: 'staff1', from: 0, to: 2 * 10080 }],
}

const slurred = (next: Draft) => next.spans.map((span) => span.layer)
const small = (next: Draft) => Object.keys(next.layouts.score?.staffScales ?? {})

describe('what stands on a staff goes where its staff goes', () => {
  it.each([
    ['a staff removed above', removeStaff(draft, 0), 'staff0'],
    ['a staff removed below', removeStaff(draft, 2), 'staff1'],
    ['a staff added above', addStaff(draft, 0), 'staff2'],
    ['the staves reordered', orderStaves(draft, ['staff2', 'staff1', 'staff0']), 'staff1'],
    ['the staves turned round', orderStaves(draft, ['staff1', 'staff2', 'staff0']), 'staff0'],
  ])('%s', (_what, next, staff) => {
    expect(slurred(next)).toEqual([staff])
    expect(small(next)).toEqual([staff])
  })

  it('goes with its staff when that is removed', () => {
    const next = removeStaff(draft, 1)
    expect(next.spans).toEqual([])
    expect(small(next)).toEqual([])
    expect(writeDraft(next).staves).toHaveLength(2)
  })
})

it('a cue follows both its staves, and goes with either', () => {
  const cued: Draft = {
    ...draft,
    layouts: { parts: { low: { cues: [{ staff: 'staff2', from: 'staff1', first: 0, last: 0 }] } } },
  }
  const cues = (next: Draft) => next.layouts.parts?.low?.cues
  expect(cues(removeStaff(cued, 0))).toEqual([
    { staff: 'staff1', from: 'staff0', first: 0, last: 0 },
  ])
  expect(cues(removeStaff(cued, 1)) ?? []).toEqual([])
})

const shownNames = (next: Draft) => next.staves.map(({ name }) => name)

it('a staff with no name keeps the one it showed when another takes its place', () => {
  const melody = { en: 'Melody', ru: 'Мелодия' }
  const second = { en: 'Staff 2', ru: 'Нотный стан 2' }
  expect(shownNames(orderStaves(draft, ['staff1', 'staff0', 'staff2'])).slice(0, 2)).toEqual([
    second,
    melody,
  ])
  expect(shownNames(addStaff(draft, 0, { name: 'Flute' })).slice(0, 2)).toEqual(['Flute', melody])
  const third = { en: 'Staff 3', ru: 'Нотный стан 3' }
  const fourth = { en: 'Staff 4', ru: 'Нотный стан 4' }
  expect(shownNames(addStaff(draft, 1))).toEqual([undefined, fourth, second, third])
})

describe('the piano among the staves', () => {
  const song: Draft = { ...draft, leadSheet: false }
  const order = (next: Draft) => playersOf(readDraft(writeDraft(next))).flatMap(playerStaves)

  it.each<[string, Draft, readonly string[]]>([
    ['is last in an older song', song, ['staff0', 'staff1', 'staff2', 'treble', 'bass']],
    [
      'moves up',
      orderStaves(song, ['staff0', 'treble', 'bass', 'staff1', 'staff2']),
      ['staff0', 'treble', 'bass', 'staff1', 'staff2'],
    ],
    [
      'stays above a staff added below it',
      addStaff(song, 3, { belowPiano: true }),
      ['staff0', 'staff1', 'staff2', 'treble', 'bass', 'staff3'],
    ],
    [
      'stays below a staff added above it',
      addStaff(song, 3),
      ['staff0', 'staff1', 'staff2', 'staff3', 'treble', 'bass'],
    ],
    [
      'moves up when a staff above it goes',
      removeStaff(orderStaves(song, ['staff0', 'treble', 'bass', 'staff1', 'staff2']), 0),
      ['treble', 'bass', 'staff0', 'staff1'],
    ],
  ])('%s', (_what, next, staves) => {
    expect(order(next)).toEqual(staves)
  })
})

it('a voice added beside an extra piano staff is the one that sings', () => {
  const piano = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5/4', lh: 'C3/4' },
  })
  const widened = addExtraStaff(piano, { from: 0, to: 0 }, 'rh', 'above')
  expect(addStaff(widened, 1).lyricsOn).toBe(1)
})
