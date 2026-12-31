import { expect, test } from 'vitest'
import { pedalHeld, pedalSpans, softPedal } from './pedal-marks'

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

test('the sostenuto pedal holds only the notes that are down when it is pressed', () => {
  const rings = pedalHeld(
    [
      { tick: 100, pedal: 'sostenuto', kind: 'down' },
      { tick: 1000, pedal: 'sostenuto', kind: 'up' },
    ],
    2000,
  )
  expect([rings(0, 200), rings(0, 50), rings(150, 300)]).toEqual([1000, null, null])
})

test('una corda softens the notes from its press to tre corde', () => {
  const soft = softPedal([
    { tick: 100, pedal: 'una-corda', kind: 'down' },
    { tick: 200, pedal: 'una-corda', kind: 'up' },
    { tick: 300, kind: 'down' },
  ])
  expect([soft(99), soft(100), soft(199), soft(200), soft(300)]).toEqual([1, 0.8, 0.8, 1, 1])
})
