import { expect, it } from 'vitest'
import type { PlayedRun } from '@/entities/progress'
import { isEasyLevel } from './easy-level'

const PAGE = '/practice/sight-reading'

const played = (accuracy: number, level: number, piece: number, page = PAGE): PlayedRun => ({
  kind: 'played',
  id: `${page}-${level}-${piece}`,
  key: `play:run:${piece}`,
  title: '',
  href: `${page}?level=${level}&piece=${piece}`,
  tempo: 60,
  steps: [],
  chords: [],
  accuracy,
  at: '2027-01-01T10:00:00.000Z',
})

it.each([
  [
    'three pieces in a row at 90 % or more',
    [
      [90, 2, 3],
      [100, 2, 2],
      [95, 2, 1],
    ],
    true,
  ],
  [
    'two pieces',
    [
      [100, 2, 2],
      [100, 2, 1],
    ],
    false,
  ],
  [
    'one piece played three times',
    [
      [100, 2, 1],
      [95, 2, 1],
      [92, 2, 1],
    ],
    false,
  ],
  [
    'a weaker run among the last three',
    [
      [100, 2, 3],
      [80, 2, 2],
      [100, 2, 1],
    ],
    false,
  ],
  [
    'a run at another level',
    [
      [100, 2, 3],
      [100, 1, 2],
      [100, 2, 1],
    ],
    false,
  ],
] as const)('reads %s', (_, runs, easy) => {
  const history = runs.map(([accuracy, level, piece]) => played(accuracy, level, piece))
  expect(isEasyLevel(history, PAGE, 2)).toBe(easy)
})

it('leaves out the runs of another page', () => {
  const history = [
    played(40, 1, 9, '/practice/melodies-by-ear'),
    played(90, 2, 3),
    played(90, 2, 2),
    played(90, 2, 1),
  ]
  expect(isEasyLevel(history, PAGE, 2)).toBe(true)
})
