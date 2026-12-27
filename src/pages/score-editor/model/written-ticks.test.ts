import { expect, it } from 'vitest'
import { soundingFrom } from './written-ticks'

const notes = [
  { startTick: 0, durationTicks: 480 },
  { startTick: 480, durationTicks: 1440 },
]

it.each([
  ['a bar with music after it', 0, 0],
  ['a bar a note still sounds in', 960, 960],
  ['the empty bars after the last note', 1920, 0],
])('plays from %s', (_, from, start) => {
  expect(soundingFrom(notes, from)).toBe(start)
})
