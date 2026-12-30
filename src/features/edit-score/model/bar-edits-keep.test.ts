import { describe, expect, it } from 'vitest'
import { clefsInForce, TICKS_PER_BEAT } from '@piano/music'
import { barsOf, forcesOf, readDraft, type Draft, type PieceMusic } from '@/entities/piece'
import { copyBars, deleteBars, insertBarBefore, joinBars, pasteBars } from './bars'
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
