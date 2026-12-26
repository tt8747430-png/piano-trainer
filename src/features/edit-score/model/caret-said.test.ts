import { expect, it } from 'vitest'
import type { Draft } from '@/entities/piece'
import { barTicks, C_MAJOR } from '@/shared/lib/music'
import { barBeatOf, printedBarStart } from './caret-said'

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
})
