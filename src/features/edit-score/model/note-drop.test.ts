import { describe, expect, it } from 'vitest'
import type { ScoreLayout } from '@piano/ui/score'
import { nearestInBar } from './note-drop'

const BAR = { startTick: 0, ticks: 3, x: 100, width: 100, notes: 2 }
const box = (left: number, top: number) => ({ left, right: left + 10, top, bottom: top + 10 })
const LAYOUT: ScoreLayout = {
  width: 300,
  height: 300,
  staffTop: 0,
  staffBottom: 140,
  measures: [BAR, { ...BAR, startTick: 3, x: 200, notes: 0 }],
  staves: { treble: { top: 0, bottom: 40 }, bass: { top: 100, bottom: 140 } },
  onsets: [],
  heads: [
    { id: 'a', staff: 'treble', tick: 0, index: 0, voice: 1, ...box(110, 10) },
    { id: 'b', staff: 'treble', tick: 1, index: 1, voice: 1, ...box(150, 55) },
    { id: 'c', staff: 'bass', tick: 0, index: 2, voice: 1, ...box(110, 190) },
  ],
  rests: [
    { staff: 'bass', tick: 2, voice: 1, ...box(180, 115) },
    { staff: 'treble', tick: 3, voice: 1, ...box(245, 15) },
  ],
}

describe('a sign dropped in a bar goes to the nearest note', () => {
  it.each([
    ['on the staff', 118, 30, { staff: 'treble', tick: 0 }],
    ['beside a note on ledger lines far under the staff', 135, 200, { staff: 'bass', tick: 0 }],
    ['between the staves, by the higher staff’s low note', 160, 72, { staff: 'treble', tick: 1 }],
    ['by a rest', 182, 130, { staff: 'bass', tick: 2 }],
  ])('%s', (_where, x, y, found) => {
    expect(nearestInBar(LAYOUT, BAR, x, y)).toEqual(found)
  })

  it('finds the rest of an empty bar, and nothing where a staff has neither', () => {
    const empty = { x: 200, width: 100 }
    expect(nearestInBar(LAYOUT, empty, 210, 30)).toEqual({ staff: 'treble', tick: 3 })
    expect(nearestInBar({ ...LAYOUT, rests: [] }, empty, 210, 30)).toBeNull()
  })
})
