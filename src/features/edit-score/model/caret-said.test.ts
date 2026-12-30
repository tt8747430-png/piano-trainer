import { expect, it } from 'vitest'
import type { Draft } from '@/entities/piece'
import { barTicks, C_MAJOR, midi, note, noteSpeller, pitchNamer } from '@piano/music'
import { barNumber } from './bar-marks'
import { barBeatOf, caretSaid, chosenRange, printedBarStart } from './caret-said'
import { initialEditor } from './state'

const BAR = barTicks('3/4')
const QUARTER = BAR / 3
const PICKUP: Draft = {
  notation: {},
  layouts: {},
  key: C_MAJOR,
  meter: '3/4',
  tempo: 90,
  pattern: 'r1',
  sections: [
    {
      mark: { kind: 'verse' },
      systems: [[QUARTER, BAR, BAR].map((ticks) => ({ ticks, chords: [] }))],
    },
  ],
  staves: [],
  leadSheet: false,
  lyricsOn: 'rh',
  hands: { rh: [], lh: [] },
  pedal: [],
  spans: [],
  rests: [],
}

it('counts a pickup as bar 0, so bar 1 is the first full bar', () => {
  expect(barBeatOf(PICKUP, 0)).toEqual({ bar: 0, beat: '3' })
  expect(barBeatOf(PICKUP, QUARTER)).toEqual({ bar: 1, beat: '1' })
  expect(printedBarStart(PICKUP, 0)).toBe(0)
  expect(printedBarStart(PICKUP, 1)).toBe(QUARTER)
  expect([0, 1, 2].map((index) => barNumber(PICKUP, index))).toEqual([0, 1, 2])
})

it('names the note at the caret as the learner chose to name notes', () => {
  const syllables = { C: 'До', D: 'Ре', E: 'Ми', F: 'Фа', G: 'Соль', A: 'Ля', B: 'Си' }
  const draft: Draft = {
    ...PICKUP,
    hands: {
      rh: [{ midi: midi(66), spelled: note('F', 1), startTick: 0, durationTicks: QUARTER }],
      lh: [],
    },
  }
  const said = (name: ReturnType<typeof pitchNamer>) =>
    caretSaid({ draft, caret: 0, layer: 'rh', nameOf: name })
  expect(said(pitchNamer(0, noteSpeller('syllables', syllables)))).toMatchObject({ what: 'Фа♯4' })
  expect(said(pitchNamer(-1, noteSpeller('letters', syllables)))).toMatchObject({ what: 'F♯3' })
})

it.each([
  [
    'several beats of one bar',
    1,
    2,
    { from: { bar: 1, beat: '1' }, to: { bar: 1, beat: '2' }, count: 2 },
  ],
  ['several bars', 1, 4, { from: { bar: 1, beat: '1' }, to: { bar: 2, beat: '1' }, count: 4 }],
  ['one note', 1, 1, null],
])('says from where to where %s are selected', (_, first, last, range) => {
  const rh = [0, 1, 2, 3, 4].map((n) => ({
    midi: midi(60 + n),
    spelled: note('C', 0),
    startTick: n * QUARTER,
    durationTicks: QUARTER,
  }))
  const at = (n: number) => ({ from: n * QUARTER, to: (n + 1) * QUARTER })
  const state = initialEditor({ ...PICKUP, hands: { rh, lh: [] } })
  const selection = { anchor: at(first), head: at(last) }
  expect(chosenRange({ ...state, layer: 'rh', caret: last * QUARTER, selection })).toEqual(range)
})
