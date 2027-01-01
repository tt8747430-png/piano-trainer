import { expect, it } from 'vitest'
import { noteEvents } from './standard-midi-file'

it('holds a key as long as the longest voice on it, when another strikes it again', () => {
  const events = noteEvents(
    [
      { key: 72, on: 0, off: 1920, velocity: 80 },
      { key: 72, on: 480, off: 960, velocity: 80 },
    ],
    0,
  )
  expect(events.map(({ tick, kind }) => [tick, kind])).toEqual([
    [0, 'on'],
    [480, 'off'],
    [480, 'on'],
    [1920, 'off'],
  ])
})
