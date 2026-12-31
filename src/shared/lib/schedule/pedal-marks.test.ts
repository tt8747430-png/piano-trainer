import { expect, test } from 'vitest'
import { pedalHeld, pedalSpans } from './pedal-marks'

test('a new Ped. with no release before it lifts the pedal and presses it again', () => {
  const events = [
    { tick: 0, kind: 'down' },
    { tick: 96, kind: 'down' },
  ] as const
  expect(pedalSpans(events)).toEqual([
    { from: 0, to: 96 },
    { from: 96, to: Infinity },
  ])
})

test('lets a note ring on under a half pedal for only its share of the time to the lift', () => {
  const ringsTo = (level?: 0.25 | 0.5 | 0.75) =>
    pedalHeld(
      [
        { tick: 0, kind: 'down', ...(level === undefined ? {} : { level }) },
        { tick: 1000, kind: 'up' },
      ],
      2000,
    )(0, 200)
  expect([ringsTo(), ringsTo(0.75), ringsTo(0.5), ringsTo(0.25)]).toEqual([1000, 800, 600, 400])
})
