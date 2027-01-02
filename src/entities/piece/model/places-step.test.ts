import { expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createHistoryStore, HISTORY_STORAGE_KEY } from './history'
import { historyPlacesPerMovement, placesPerMovement } from './places-step'
import { HISTORY_STEPS, PIECES_STEPS } from './steps'
import { focusFlow } from './flows'
import { readSharedSong } from './store'

const NUDGED = { label: { x: 1, y: 1 } }
const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [{ notes: 'C5/4 | D5/4' }, { notes: 'C5/4 | D5/4' }, { notes: 'C3/4 | D3/4' }],
}
const cues = [{ staff: 'staff0', from: 'staff2', first: 0, last: 1 }]
const changes = [{ bar: 2, parts: 2 }]
const flows = ['f1', 'f2'].map((id) => ({ id, music: MUSIC }))

const placed = (movements?: 'each') => ({
  layouts: {
    score: {
      capo: 2,
      moves: { title: NUDGED, 'bar@1': NUDGED, 'verse@1': NUDGED },
      ...(movements ? { movements: { f2: { moves: { 'bar@1': NUDGED } } } } : {}),
    },
    parts: { vn: { cues, ...(movements ? { movements: { f2: { cues } } } : {}) } },
    custom: [{ id: 'c1', name: 'Duet', players: ['vn'], format: { capo: 3 } }],
  },
  players: [
    {
      id: 'vn',
      kind: 'section',
      instruments: [
        {
          instrument: 'violin',
          staves: ['staff0'],
          divisi: {
            staves: ['staff1'],
            changes,
            ...(movements ? { movements: { f2: changes } } : {}),
          },
        },
      ],
    },
  ],
})

it('gives every movement of a song the places that were drawn in all of them', () => {
  const songs = (movements?: 'each') => ({
    songs: [
      { id: 'song-1', ...placed(movements), flows },
      { id: 'song-2', ...placed(), flows: flows.slice(0, 1) },
    ],
  })
  expect(placesPerMovement(songs())).toEqual(songs('each'))
  expect(PIECES_STEPS[55]).toBe(placesPerMovement)
  expect(placesPerMovement('broken')).toBe('broken')
})

it('gives them to the movements of a version: its own, its song’s, or those its prints name', () => {
  const versions = (movements?: 'each') => ({
    songs: [{ id: 'song-1', flows }],
    versions: { suite: { set: placed(movements) }, plain: { set: placed() } },
    versionBasePrints: { suite: { f1: {}, f2: {} }, plain: { f1: {} } },
    songVersions: {
      'song-1': { list: [{ id: 'v1', changes: { set: placed(movements) } }] },
      other: {
        list: [
          {
            id: 'v1',
            changes: { set: placed(movements), movements: [{ id: 'f1' }, { id: 'f2' }] },
          },
        ],
      },
    },
  })
  expect(placesPerMovement(versions())).toEqual(versions('each'))
})

it('gives them to every movement of the change history', () => {
  const moments = (movements?: 'each') => ({
    moments: { suite: [{ at: 1, music: { ...placed(movements), flows } }] },
  })
  expect(historyPlacesPerMovement(moments())).toEqual(moments('each'))
  expect(HISTORY_STEPS[16]).toBe(historyPlacesPerMovement)
  const storage = createMemoryStorage()
  storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify({ state: moments(), version: 16 }))
  const state = createHistoryStore({ storage, otherTabs: new EventTarget() }).getState()
  const music = state.moments.suite?.[0]?.music
  expect(music && focusFlow(music, 'f2').layouts?.score?.moves).toHaveProperty(['bar@1'])
})

it('gives them to every movement of a song shared before', () => {
  const shared = { title: 'Suite', ...placed(), flows }
  const movesIn = (song: ReturnType<typeof readSharedSong>) =>
    Object.keys((song && focusFlow(song.music, 'f2').layouts?.score?.moves) ?? {})
  expect(movesIn(readSharedSong(shared, { placesShared: true }))).toContain('bar@1')
  expect(movesIn(readSharedSong(shared))).not.toContain('bar@1')
})
