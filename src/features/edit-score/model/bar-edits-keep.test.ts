import { describe, expect, it } from 'vitest'
import { clefsInForce, TICKS_PER_BEAT } from '@piano/music'
import type { PlacedNote } from '@piano/music/arrangement'
import { barsOf, forcesOf, readDraft, type Draft, type PieceMusic } from '@/entities/piece'
import { copyBars, deleteBars, insertBar, insertBarBefore, joinBars, pasteBars } from './bars'
import { setClefIn } from './clefs'

const BAR = 4 * TICKS_PER_BEAT
const TUNE: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
  staves: [{ notes: 'C5/4 | D5/2 E5/2 | F5/4 | G5/4' }],
}
const tune = (lines = TUNE.lines) => readDraft({ ...TUNE, lines })
const clefs = (draft: Draft) =>
  clefsInForce(barsOf(draft).map(({ bar }) => bar)).map((each) => each.rh)
const forces = (draft: Draft) => forcesOf(draft).map((force) => force.meter)
const keys = (draft: Draft) => barsOf(draft).map(({ bar }) => bar.keyChange?.tonic)

describe('the bars after an edit keep their clef, key and time', () => {
  const alto = setClefIn(tune(), 1, 'rh', 'alto')
  it.each([
    [
      'deleting the bar the clef starts at',
      deleteBars(alto, { from: 1, to: 1 }),
      'treble alto alto',
    ],
    ['joining it to the bar before', joinBars(alto, { from: 0, to: 1 }), 'treble alto alto'],
    ['adding a bar before it', insertBarBefore(alto, 1), 'treble alto alto alto alto'],
  ])('%s', (_what, next, expected) => {
    expect(clefs(alto)).toEqual(['treble', 'alto', 'alto', 'alto'])
    expect(clefs(next).join(' ')).toBe(expected)
  })

  it('joins bars across a new time and key', () => {
    const changed = tune(['{verse} C {meter=3/4} {key=D} F G C'])
    const joined = joinBars(changed, { from: 0, to: 1 })
    expect(forces(joined)).toEqual(['4/4', '3/4', '3/4'])
    expect(keys(joined)).toEqual([undefined, keys(changed)[1], undefined])
  })
})

describe('a note held past a deleted bar', () => {
  const beats = (notes: readonly PlacedNote[] = []) =>
    notes.map((n) => [n.startTick / TICKS_PER_BEAT, n.durationTicks / TICKS_PER_BEAT])
  const held = (from: number, length: number): Draft => {
    const draft = tune()
    return {
      ...draft,
      staves: draft.staves.map((staff) => ({
        ...staff,
        notes: staff.notes.slice(0, 1).map((n) => ({
          ...n,
          startTick: from * TICKS_PER_BEAT,
          durationTicks: length * TICKS_PER_BEAT,
          finger: 2,
          lyrics: [{ text: 'la', hyphen: false, held: 0 }],
        })),
      })),
    }
  }

  it.each([
    ['begun in it, is left from the next bar on', held(7, 3), [[4, 2]]],
    ['begun before it, loses only that bar', held(2, 8), [[2, 4]]],
    ['ending in it, ends at its barline', held(2, 4), [[2, 2]]],
    ['wholly inside it, goes', held(5, 3), []],
  ])('%s', (_what, draft, expected) => {
    expect(beats(deleteBars(draft, { from: 1, to: 1 }).staves[0]?.notes)).toEqual(expected)
  })

  it('keeps its finger and words with its beginning', () => {
    const [left] = deleteBars(held(7, 3), { from: 1, to: 1 }).staves[0]?.notes ?? []
    expect(left).toMatchObject({ midi: 72 })
    expect(left).not.toHaveProperty('finger')
    expect(left).not.toHaveProperty('lyrics')
  })
})

describe('pasted bars bring everything written in them', () => {
  const written: Draft = {
    ...tune(),
    spans: [
      { kind: 'slur', layer: 'staff0', from: BAR, to: BAR + 2 * TICKS_PER_BEAT },
      { kind: 'slur', layer: 'staff0', from: 2 * BAR, to: 3 * BAR },
    ],
    pedal: [
      { tick: BAR, kind: 'down' },
      { tick: 2 * BAR, kind: 'up' },
    ],
    ossia: { rh: tune().staves[0]?.notes.slice(1, 2) ?? [] },
  }
  const pasted = pasteBars(written, 3, copyBars(written, { from: 1, to: 1 }))

  it('slurs and lines', () => {
    expect(pasted.spans.map(({ from, to }) => [from / BAR, to / BAR])).toEqual([
      [1, 1.5],
      [2, 3],
      [4, 4.5],
    ])
  })

  it('the pedal, lifted at its end', () => {
    expect(pasted.pedal.map(({ tick, kind }) => [tick / BAR, kind])).toEqual([
      [1, 'down'],
      [2, 'up'],
      [4, 'down'],
      [5, 'up'],
    ])
    const held = { ...written, pedal: [{ tick: BAR, kind: 'down' as const }] }
    expect(
      pasteBars(held, 0, copyBars(held, { from: 1, to: 1 })).pedal.map(({ tick, kind }) => [
        tick / BAR,
        kind,
      ]),
    ).toEqual([
      [1, 'down'],
      [2, 'change'],
    ])
  })

  it('the ossia', () => {
    expect(pasted.ossia?.rh?.map((n) => n.startTick / BAR)).toEqual([1, 4])
  })
})

it.each([
  [{ from: 3, to: 3 }, []],
  [{ from: 1, to: 1 }, [0, 8]],
  [{ from: 0, to: 0 }, [0, 8]],
])('bars %o deleted take the signs on their own rests and no others', (bars, left) => {
  const draft = readDraft({
    ...TUNE,
    staves: [{ notes: 'r/4[p] | r/4[f] | C5/4 | r/2[mf] G5/2' }],
  })
  const rests = bars.from === 3 ? { ...draft, rests: draft.rests.slice(2) } : draft
  expect(deleteBars(rests, bars).rests.map((rest) => rest.startTick / TICKS_PER_BEAT)).toEqual(left)
})

it('keeps notes in the order they sound when a bar is put inside a held one', () => {
  const draft = readDraft({
    ...TUNE,
    staves: [{ notes: 'C4/1 D5/1 E5/1 F5/1 | G5/4 | A5/4 | B5/4' }],
  })
  const held = {
    ...draft,
    staves: draft.staves.map((staff) => ({
      ...staff,
      notes: staff.notes.map((n) => (n.startTick === 0 ? { ...n, durationTicks: 2 * BAR } : n)),
    })),
  }
  const starts = insertBarBefore(held, 1).staves[0]?.notes.map((n) => n.startTick) ?? []
  expect(starts).toEqual(starts.toSorted((a, b) => a - b))
  expect(starts).toHaveLength(8)
})

it('a pedal let go at the last barline stays there when a bar is added after it', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5/4', lh: 'C3/4' },
  })
  const held: Draft = {
    ...draft,
    pedal: [
      { tick: 0, kind: 'down' },
      { tick: BAR, kind: 'up' },
    ],
  }
  expect(insertBar(held, 0).pedal).toEqual(held.pedal)
})
