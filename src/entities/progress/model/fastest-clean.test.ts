import { expect, it } from 'vitest'
import { withPlayedRun } from './changes'
import { readProgress } from './store'
import { EMPTY_PROGRESS, type PlayedResult } from './types'

const KEY = 'play:saints:1'
const clean: PlayedResult = {
  title: 'Saints',
  href: '/play/saints',
  tempo: 80,
  steps: ['clean', 'clean'],
  chords: [],
  accuracy: 100,
}
const before = withPlayedRun(EMPTY_PROGRESS, KEY, clean, new Date('2026-12-01T10:00:00Z'))

it.each<[string, Partial<PlayedResult>, number]>([
  ['a faster clean run', { tempo: 92 }, 92],
  ['a slower clean run', { tempo: 60 }, 80],
  ['a faster run with a wrong note', { tempo: 92, steps: ['clean', 'slip'], accuracy: 90 }, 80],
  ['a faster run with a stop', { tempo: 92, steps: ['clean', 'pause'] }, 80],
  ['a faster run of some of the bars', { tempo: 92, unplayed: [3] }, 80],
])('keeps the fastest clean tempo after %s', (_, change, fastest) => {
  const after = withPlayedRun(
    before,
    KEY,
    { ...clean, ...change },
    new Date('2026-12-02T10:00:00Z'),
  )
  expect(after.trainers[KEY]?.fastestClean).toBe(fastest)
})

it.each([82.5, 8, 640])('reads back a run played at %s quarters a minute', (tempo) => {
  const at = new Date('2026-12-01T10:00:00Z')
  const saved = readProgress(withPlayedRun(EMPTY_PROGRESS, KEY, { ...clean, tempo }, at))
  expect(saved.history).toHaveLength(1)
  expect(saved.trainers[KEY]?.fastestClean).toBe(tempo)
})
