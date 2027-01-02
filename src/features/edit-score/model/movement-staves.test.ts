import { expect, it } from 'vitest'
import {
  addFlow,
  flowCasts,
  flowOf,
  focusFlow,
  playersOf,
  playerStaves,
  readDraft,
  setFlowPlayers,
  writeDraft,
  type Draft,
  type PieceMusic,
} from '@/entities/piece'
import { singleStaff } from '@piano/music/notation'
import { addExtraStaff, removeExtraStaves } from './extra-staves'
import { placesMoved } from './places-beside'
import { createEditorStore } from './store'
import { addPlayer, changeInstrument } from './instruments'
import { addStaff, orderStaves, removeStaff, renamePlayer, renameStaffOf } from './staves'

const FIRST: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [
    { name: 'Flute', notes: 'C5/4' },
    { name: 'Violin', notes: 'G4/4' },
    { name: 'Cello', clef: 'bass', notes: 'C3/4' },
  ],
}

const SECOND: PieceMusic = {
  ...addFlow(FIRST),
  staves: [
    { name: 'Flute', notes: 'D5/4' },
    { name: 'Violin', notes: 'A4/4' },
    {
      name: 'Cello',
      clef: 'bass',
      notes: 'clef:tenor@1 D3/2 E3/2',
      spans: [{ kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } }],
    },
  ],
  lyrics: ['one'],
  words: [{ on: 2, verses: ['low notes'] }],
}

const SUITE = readDraft(focusFlow(SECOND, 'f1'))

const later = flowOf(SECOND).id
const second = (draft: Draft) => focusFlow(writeDraft(draft), later)
const notes = (music: PieceMusic) => music.staves?.map((staff) => staff.notes)
const sung = (music: PieceMusic) =>
  readDraft(music).staves.map((staff) =>
    staff.notes.flatMap((n) => n.lyrics?.map((each) => each?.text) ?? []),
  )

const FLUTE = 'D5/4'
const VIOLIN = 'A4/4'
const CELLO = 'clef:tenor@1 D3/2 E3/2'

it.each<[string, Draft, readonly string[], readonly (readonly string[])[], number]>([
  ['is removed', removeStaff(SUITE, 0), [VIOLIN, CELLO], [[], ['low', 'notes']], 1],
  [
    'is added',
    addStaff(SUITE, 0, { name: 'Oboe' }),
    ['r/4', FLUTE, VIOLIN, CELLO],
    [[], ['one'], [], ['low', 'notes']],
    3,
  ],
  [
    'changes places',
    orderStaves(SUITE, ['staff2', 'staff0', 'staff1', 'treble', 'bass']),
    [CELLO, FLUTE, VIOLIN],
    [['low', 'notes'], ['one'], []],
    0,
  ],
])('every movement follows when a staff %s', (_what, next, written, words, cello) => {
  const music = second(next)
  expect(notes(music)).toEqual(written)
  expect(sung(music)).toEqual(words)
  expect(music.staves?.[cello]).toMatchObject({ name: 'Cello', clef: 'bass' })
  expect(music.staves?.map((staff) => staff.spans?.length ?? 0)).toEqual(
    written.map((_, place) => (place === cello ? 1 : 0)),
  )
  expect(music.staves?.map((staff) => staff.name)).toEqual(next.staves.map((staff) => staff.name))
})

it('the players chosen for a movement stay the same people when a staff above them goes', () => {
  const chosen = setFlowPlayers(writeDraft(SUITE), later, ['staff2'])
  const next = writeDraft(removeStaff(readDraft(chosen), 0))
  const [, cast] = flowCasts(next)
  const playing = playersOf(next).filter((player) => cast?.players?.includes(player.id))
  expect(playing.map(playerStaves)).toEqual([['staff1']])
})

it('a comment in another movement follows its staff', () => {
  const moved = placesMoved(SUITE, removeStaff(SUITE, 0), false)
  expect(moved?.({ flow: later, at: 0, staff: singleStaff(2) })).toEqual({
    flow: later,
    at: 0,
    staff: singleStaff(1),
    gone: false,
  })
})

const ALL = { from: 0, to: 0 }

it('an extra piano staff stands empty in the other movements, and stays while one plays it', () => {
  const added = addExtraStaff(SUITE, ALL, 'rh', 'above')
  expect(second(added).staves?.[3]).toMatchObject({
    extra: { hand: 'rh', side: 'above', bars: [] },
    notes: 'r/4',
  })
  const played = addExtraStaff(readDraft(second(added)), ALL, 'rh', 'above')
  const first = readDraft(focusFlow(writeDraft(played), 'f1'))
  const without = removeExtraStaves(createEditorStore(first, () => undefined).getState()).draft
  expect(without.staves[3]?.extra?.bars).toEqual([])
  expect(second(without).staves?.[3]?.extra?.bars).toEqual([{ first: 0, last: 0 }])
})

const named = (music: PieceMusic) => music.staves?.map(({ name }) => name)
const CELLIST = playersOf(SUITE).find(({ name }) => name === 'Cello')?.id ?? ''

it.each([
  ['a staff', renameStaffOf(SUITE, 2, 'Bassoon')],
  ['a player', renamePlayer(SUITE, CELLIST, 'Bassoon')],
])('renames %s in every movement', (_, draft) => {
  expect(named(writeDraft(draft))).toEqual(['Flute', 'Violin', 'Bassoon'])
  expect(named(second(draft))).toEqual(['Flute', 'Violin', 'Bassoon'])
  expect(notes(second(draft))?.[2]).toBe(CELLO)
})

it('changes an instrument, its clef and its transposition in every movement', () => {
  const draft = changeInstrument(SUITE, 1, { name: 'Viola', clef: 'alto', transposition: -2 })
  for (const music of [writeDraft(draft), second(draft)])
    expect(music.staves?.[1]).toMatchObject({ name: 'Viola', clef: 'alto', transposition: -2 })
})

it('adds a player to a movement that lists its players', () => {
  const chosen = focusFlow(setFlowPlayers(SECOND, later, [CELLIST]), 'f1')
  const draft = addPlayer(readDraft(chosen), 3, { name: 'Harp' })
  const harp = playersOf(draft).find(({ name }) => name === 'Harp')?.id
  const casts = flowCasts(writeDraft(draft))
  expect(casts.find(({ id }) => id === later)?.players).toEqual([CELLIST, harp])
  expect(casts.find(({ id }) => id === 'f1')?.players).toBeUndefined()
})

it('numbers players of one instrument in every movement', () => {
  const draft = addPlayer(SUITE, 2, { name: 'Violin' })
  const numbered = ['Flute', 'Violin 1', 'Violin 2', 'Cello']
  expect(named(writeDraft(draft))).toEqual(numbered)
  expect(named(second(draft))).toEqual(numbered)
})
