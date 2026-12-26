import { expect, test } from 'vitest'
import { pedalSpans } from './pedal-marks'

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
