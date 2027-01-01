import { expect, it } from 'vitest'
import { closedScore, openedScore } from './choir-staves'
import { readDraft, type Draft } from './draft'
import { layoutOf } from './song-layouts'
import type { LayoutFormat } from './piece-layout'
import type { PieceStaff, PlayerId } from './types'

const OPEN: readonly PieceStaff[] = [
  { name: 'Soprano', notes: 'C5/4' },
  { name: 'Alto', notes: 'E4/4' },
  { name: 'Tenor', clef: 'bass', notes: 'C4/4' },
  { name: 'Bass', clef: 'bass', notes: 'E3/4' },
]
const CLOSED: readonly PieceStaff[] = [
  { name: 'Soprano, Alto', notes: 'C5/4 v2:E4/4@1' },
  { name: 'Tenor, Bass', clef: 'bass', notes: 'C4/4 v2:E3/4@1' },
]
const withLayout = (
  staves: readonly PieceStaff[],
  players: readonly PlayerId[],
  format?: LayoutFormat,
): Draft => ({
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves,
    leadSheet: true,
  }),
  layouts: { custom: [{ id: 'c1', name: 'Practice', players, ...(format ? { format } : {}) }] },
})
const shown = (draft: Draft) => {
  const { staves, voices } = layoutOf(draft, 'custom:c1')
  return staves.map((staff) => [staff, voices?.[staff] ?? 'all'])
}

it.each<[string, Draft, (draft: Draft) => Draft, unknown]>([
  [
    'one voice, split',
    withLayout(CLOSED, ['staff0'], { voices: { staff0: [2] } }),
    openedScore,
    [['staff1', [1]]],
  ],
  [
    'a whole closed staff, split',
    withLayout(CLOSED, ['staff1']),
    openedScore,
    [
      ['staff2', 'all'],
      ['staff3', 'all'],
    ],
  ],
  ['one voice, merged', withLayout(OPEN, ['staff1']), closedScore, [['staff0', [2]]]],
  [
    'both voices of a staff, merged',
    withLayout(OPEN, ['staff2', 'staff3']),
    closedScore,
    [['staff1', 'all']],
  ],
])('a custom layout keeps showing %s', (_what, draft, edit, after) => {
  expect(shown(edit(draft))).toEqual(after)
})
