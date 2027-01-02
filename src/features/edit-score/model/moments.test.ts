import { describe, expect, it } from 'vitest'
import {
  createHistoryStore,
  readDraft,
  selectMoments,
  writeDraft,
  type Draft,
  type PieceMusic,
} from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'
import { TICKS_PER_BEAT } from '@piano/music'
import { recordMoment } from './moments'

const BEAT = TICKS_PER_BEAT
const BAR = 4 * BEAT

const OPENED: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1 | G5/2 A5/2' }],
}

function momentsAfter(edit: (draft: Draft) => Draft) {
  const history = createHistoryStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  recordMoment(history, 'waltz', OPENED, writeDraft(edit(readDraft(OPENED))), 1000)
  return selectMoments('waltz')(history.getState())
}

describe('a saved version', () => {
  it.each<[string, (draft: Draft) => Draft, readonly number[]]>([
    [
      'a finger number',
      (draft) => ({
        ...draft,
        staves: draft.staves.map((staff) => ({
          ...staff,
          notes: staff.notes.map((note, at) => (at === 4 ? { ...note, finger: 3 } : note)),
        })),
      }),
      [1],
    ],
    [
      'a slur',
      (draft) => ({
        ...draft,
        spans: [{ kind: 'slur', from: BAR, to: BAR + 2 * BEAT, layer: 'staff0' }],
      }),
      [1],
    ],
    [
      'the pedal',
      (draft) => ({
        ...draft,
        pedal: [
          { tick: 0, kind: 'down' },
          { tick: 2 * BEAT, kind: 'up' },
        ],
      }),
      [0],
    ],
    ['the tempo words', (draft) => ({ ...draft, tempoText: 'Andante' }), []],
  ])('is made for %s, with its bars', (_, edit, bars) => {
    expect(momentsAfter(edit)).toMatchObject([{ added: 0, removed: 0, bars }, { created: true }])
  })

  it('is not made when nothing changed', () => {
    expect(momentsAfter((draft) => draft)).toMatchObject([{ created: true }])
  })
})

it('spans ten minutes from its first edit, however steady the editing', () => {
  const history = createHistoryStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const MINUTE = 60_000
  for (const [minute, tempo] of [
    [0, 81],
    [6, 82],
    [12, 83],
    [18, 84],
    [24, 85],
  ] as const)
    recordMoment(history, 'waltz', OPENED, { ...OPENED, tempo }, minute * MINUTE)
  const moments = selectMoments('waltz')(history.getState())
  expect(moments.map(({ at, music }) => [at / MINUTE, music.tempo])).toEqual([
    [24, 85],
    [12, 84],
    [0, 82],
    [0, 80],
  ])
})
