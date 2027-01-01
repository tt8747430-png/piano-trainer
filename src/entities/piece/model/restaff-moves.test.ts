import { expect, it } from 'vitest'
import { closedScore, openedScore } from './choir-staves'
import { readDraft, type Draft } from './draft'
import { restaffed } from './restaff'

const up = { dynamic: { x: 0, y: 8 } }
const down = { dynamic: { x: 0, y: -8 } }
const choir: Draft = {
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves: [
      { name: 'Soprano', notes: 'C5/4[f]' },
      { name: 'Alto', notes: 'E4/4' },
      { name: 'Violin', notes: 'C5/4[p]' },
    ],
  }),
  layouts: { score: { moves: { 'staff0@0': up, 'staff2@0': down, 'rh@0': up, 'bar@1': down } } },
}

it.each<[string, (draft: Draft) => Draft, Record<string, unknown>]>([
  [
    'is added above',
    (draft) => restaffed(draft, (place) => place + 1),
    { 'staff1@0': up, 'staff3@0': down },
  ],
  [
    'changes places',
    (draft) => restaffed(draft, (place) => [2, 1, 0][place] ?? null),
    { 'staff2@0': up, 'staff0@0': down },
  ],
  [
    'is removed',
    (draft) => restaffed(draft, (place) => (place === 0 ? null : place - 1)),
    { 'staff1@0': down },
  ],
  ['is merged', closedScore, { 'staff0@0': up, 'staff1@0': down }],
  [
    'is merged and split again',
    (draft) => openedScore(closedScore(draft)),
    { 'staff0@0': up, 'staff1@0': up, 'staff2@0': down },
  ],
])('a place set by hand goes with its staff when one %s', (_when, edit, moves) => {
  expect(edit(choir).layouts.score?.moves).toEqual({ ...moves, 'rh@0': up, 'bar@1': down })
})
