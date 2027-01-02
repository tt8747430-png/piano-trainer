import * as v from 'valibot'
import { expect, it } from 'vitest'
import { readDraft, writeDraft } from './draft'
import { splitFlow } from './flow-edits'
import {
  addFlow,
  deleteFlow,
  flowCasts,
  flowOf,
  focusFlow,
  savedMusic,
  savedPiece,
  setFlowPlayers,
} from './flows'
import { joinMovements } from './join-movements'
import type { PieceMusic } from './music'
import { layoutFormatSchema } from './piece-layout'
import { restaffed } from './restaff'
import { musicOfSaved } from './saved-music'
import { houseStyleOf } from './song-layouts'
import type { LayoutFormat } from './piece-layout'
import type { DivisiChange } from './types'

const NUDGED = { label: { x: 1, y: 1 } }
const LATER = { label: { x: 9, y: 0 } }
const CUE = { staff: 'staff0', from: 'staff2' } as const
const WHOLE: readonly DivisiChange[] = [{ bar: 1, parts: 1 }]

const SONG: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  staves: [
    { name: 'Violins', notes: 'C5/4 | D5/4 | E5/4 | F5/4' },
    { name: '2.', notes: 'C5/4 | D5/4 | E5/4 | F5/4' },
    { name: 'Cello', notes: 'C3/4 | D3/4 | E3/4 | F3/4' },
  ],
  leadSheet: true,
  players: [
    {
      id: 'vn',
      kind: 'section',
      instruments: [
        {
          instrument: 'other',
          staves: ['staff0'],
          divisi: {
            staves: ['staff1'],
            changes: [
              { bar: 2, parts: 2 },
              { bar: 4, parts: 1 },
            ],
          },
        },
      ],
    },
    { id: 'vc', kind: 'solo', instruments: [{ instrument: 'other', staves: ['staff2'] }] },
  ],
  layouts: {
    score: { capo: 2, moves: { title: NUDGED, 'bar@1': NUDGED, 'bar@2': LATER } },
    parts: { vn: { cues: [{ ...CUE, first: 1, last: 2 }] } },
  },
}

const placesOf = (music: PieceMusic) => ({
  moves: music.layouts?.score?.moves,
  cues: music.layouts?.parts?.vn?.cues,
  divisi: music.players?.[0]?.instruments[0]?.divisi?.changes,
})

const reloaded = (music: PieceMusic): PieceMusic => {
  const read = musicOfSaved(JSON.parse(JSON.stringify(savedMusic(music))))
  if (!read) throw new Error('Unreadable')
  return read
}

const NO_PLACES = { moves: { title: NUDGED }, cues: undefined, divisi: WHOLE }
const PLACES = placesOf(SONG)

it('shows the places of the movement in view alone, and the song’s title places in each', () => {
  const two = addFlow(SONG)
  const second = flowOf(two).id
  expect(placesOf(two)).toEqual(NO_PLACES)
  const nudged: PieceMusic = {
    ...two,
    layouts: {
      ...two.layouts,
      score: { ...two.layouts?.score, moves: { title: LATER, 'bar@1': LATER } },
    },
  }
  for (const music of [nudged, reloaded(nudged)]) {
    expect(placesOf(focusFlow(music, second)).moves).toEqual({ title: LATER, 'bar@1': LATER })
    expect(placesOf(focusFlow(music, 'f1'))).toEqual({
      ...PLACES,
      moves: { ...PLACES.moves, title: LATER },
    })
  }
})

it('is saved the same whichever movement is in view', () => {
  const two = addFlow(SONG)
  const first = focusFlow(two, 'f1')
  expect(savedMusic(two)).toEqual(savedMusic(first))
  expect(savedMusic(first).layouts).toEqual(SONG.layouts)
  expect(savedPiece({ id: 'suite', kind: 'song', ...two, title: 'Suite' })).toMatchObject({
    layouts: SONG.layouts,
    players: SONG.players,
  })
})

it('gives each part of a split its own places, and a deleted movement takes its own away', () => {
  const split = splitFlow(SONG, 2)
  const second = flowOf(split).id
  expect(placesOf(split)).toEqual({
    moves: { title: NUDGED, 'bar@0': LATER },
    cues: [{ ...CUE, first: 0, last: 0 }],
    divisi: [
      { bar: 1, parts: 2 },
      { bar: 2, parts: 1 },
    ],
  })
  expect(placesOf(focusFlow(split, 'f1'))).toEqual({
    moves: { title: NUDGED, 'bar@1': NUDGED },
    cues: [{ ...CUE, first: 1, last: 1 }],
    divisi: [{ bar: 2, parts: 2 }],
  })
  const saved = JSON.stringify(savedMusic(deleteFlow(split, second)))
  expect(saved).not.toContain(second)
  expect(saved).not.toContain('"bar@0"')
  expect(placesOf(reloaded(deleteFlow(split, 'f1')))).toEqual(placesOf(split))
})

it('keeps the places of every movement on their staves when a staff moves', () => {
  const two = focusFlow(addFlow(SONG), 'f1')
  const other = flowCasts(two)[1]?.id ?? ''
  const first: LayoutFormat = { moves: { 'staff2@0': NUDGED } }
  const placed = focusFlow(
    {
      ...focusFlow(two, other),
      layouts: { score: first, parts: { vn: { cues: [{ ...CUE, first: 0, last: 0 }] } } },
    },
    'f1',
  )
  const moved = focusFlow(writeDraft(restaffed(readDraft(placed), (place) => place + 1)), other)
  expect(moved.layouts).toEqual({
    score: { moves: { 'staff3@0': NUDGED } },
    parts: { vn: { cues: [{ staff: 'staff1', from: 'staff3', first: 0, last: 0 }] } },
  })
})

it('keeps the places of each movement that is joined, on its own staves and players', () => {
  const { players: _players, ...bare } = SONG
  const cello: PieceMusic = {
    ...bare,
    staves: [{ name: 'Cello', notes: 'C3/4 | D3/4 | E3/4 | F3/4' }],
    players: [
      { id: 'solo', kind: 'solo', instruments: [{ instrument: 'other', staves: ['staff0'] }] },
    ],
    layouts: {
      score: { moves: { 'bar@3': LATER, 'staff0@0': NUDGED } },
      parts: { solo: { moves: { 'bar@0': LATER } } },
    },
  }
  const named: PieceMusic = {
    ...SONG,
    players: SONG.players?.map((player) =>
      player.id === 'vc' ? { ...player, name: 'Cello' } : player,
    ),
  }
  const soloist: PieceMusic = {
    ...cello,
    players: cello.players?.map((player) => ({ ...player, name: 'Cello' })),
  }
  const joined = joinMovements([{ music: soloist }, { music: named }])
  if (!joined) throw new Error('Not joined')
  expect(placesOf(focusFlow(joined, 'f2'))).toEqual(PLACES)
  const first = focusFlow(joined, 'f1')
  expect(placesOf(first)).toEqual({
    moves: { title: NUDGED, 'bar@3': LATER, 'staff2@0': NUDGED },
    cues: undefined,
    divisi: WHOLE,
  })
  expect(first.layouts?.parts?.vc?.moves).toEqual({ 'bar@0': LATER })
  expect(readDraft(focusFlow(joined, 'f2')).staves[1]?.notes).toHaveLength(4)
})

it('leaves no places in a house style, and is taken by the content schema', () => {
  const movements = { f2: { moves: { 'bar@1': NUDGED }, cues: [{ ...CUE, first: 0, last: 1 }] } }
  expect(houseStyleOf({ layouts: { score: { capo: 2, movements } } }).format).toEqual({ capo: 2 })
  expect(v.safeParse(layoutFormatSchema, { movements }).success).toBe(true)
  expect(v.safeParse(layoutFormatSchema, { movements: { 'F 2': {} } }).success).toBe(false)
})

it('keeps who plays apart from the places', () => {
  const two = addFlow(SONG)
  expect(placesOf(focusFlow(setFlowPlayers(two, flowOf(two).id, ['vc']), 'f1'))).toEqual(PLACES)
})
