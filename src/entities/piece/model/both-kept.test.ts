import { afterEach, expect, it } from 'vitest'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { isRecord } from '@/shared/lib'
import { bothKept } from './both-kept'
import { isDegreePiece } from './types'
import { readDraft } from './draft'
import { changesApplied, changesOf } from './music-changes'
import {
  catalogChanges,
  pieceById,
  selectVersion,
  selectVersionMusic,
  writtenOriginal,
} from './selectors'

const song = (notes: string, more = {}) => ({
  id: 'song-1',
  title: 'Waltz',
  flows: [{ id: 'f1', music: { staves: [{ notes }] } }],
  ...more,
})
const NAME = 'From another device'
const versionsIn = (data: Readonly<Record<string, unknown>>, id: string) =>
  JSON.parse(JSON.stringify(Object(data.songVersions)[id] ?? { list: [] })).list

it('keeps the music that lost as a version of the song', () => {
  const [base, mine, theirs] = ['C4/4 | D4/4', 'C4/4 | E4/4', 'G4/4 | D4/4'].map((notes) => ({
    songs: [song(notes)],
  }))
  if (!base || !mine || !theirs) throw new Error('no songs')
  const { data, kept } = bothKept({ merged: mine, mine, theirs, base }, NAME)
  expect(kept).toBe(1)
  expect(data.songs).toEqual(mine.songs)
  const [version] = versionsIn(data, 'song-1')
  expect(version).toMatchObject({ id: 'v1', name: NAME })
  const changes = changesOf(version.changes)
  if (!changes) throw new Error('unreadable changes')
  expect(changesApplied(mine.songs[0], changes)).toMatchObject({ flows: theirs.songs[0]?.flows })
})

it('moves a version made on one device with the bars another device put in front', () => {
  const written = (notes: string) => ({
    ...song(notes),
    flows: [{ id: 'f1', music: { lines: [], staves: [{ notes }] } }],
  })
  const before = written('C4/4 | D4/4 | E4/4')
  const after = written('A3/4 | B3/4 | C4/4 | D4/4 | E4/4')
  const changes = { flows: { f1: { staves: { at: { 0: { notes: { at: { 2: 'G5/4' } } } } } } } }
  const versions = { list: [{ id: 'v1', name: 'High', params: {}, changes }], next: 2 }
  const mine = { songs: [after] }
  const theirs = { songs: [before], songVersions: { 'song-1': versions } }
  const merged = { ...mine, songVersions: theirs.songVersions }
  const { data, kept } = bothKept({ merged, mine, theirs, base: { songs: [before] } }, NAME)
  const moved = changesOf(versionsIn(data, 'song-1')[0]?.changes)
  if (!moved) throw new Error('unreadable changes')
  expect(kept).toBe(0)
  expect(changesApplied(after, moved)).toMatchObject({
    flows: [{ music: { staves: [{ notes: 'A3/4 | B3/4 | C4/4 | D4/4 | G5/4' }] } }],
  })
})

it('adds nothing when only one side changed the music, or only a title differs', () => {
  const base = { songs: [song('C4/4')] }
  const mine = { songs: [song('D4/4')] }
  const renamed = { songs: [song('C4/4', { title: 'Slow waltz' })] }
  expect(bothKept({ merged: mine, mine, theirs: base, base }, NAME).data).toBe(mine)
  expect(bothKept({ merged: mine, mine, theirs: renamed, base }, NAME).kept).toBe(0)
})

it('keeps both edits of a song that comes with the app', () => {
  const edit = (tempo: number) => ({ versions: { minuet: { set: { leadSheet: tempo > 90 } } } })
  const [mine, theirs] = [edit(80), edit(100)]
  const { data } = bothKept({ merged: mine, mine, theirs, base: {} }, NAME)
  expect(versionsIn(data, 'minuet')).toEqual([
    { id: 'v1', name: NAME, params: {}, changes: theirs.versions.minuet },
  ])
})

it('keeps the versions both devices made, each with a number of its own', () => {
  const made = (name: string) => ({
    songVersions: {
      minuet: { list: [{ id: 'v1', name, params: {} }], opens: 'v1', next: 2, names: {} },
    },
  })
  const [mine, theirs] = [made('Slow'), made('Loud')]
  const { data } = bothKept({ merged: mine, mine, theirs, base: {} }, NAME)
  expect(versionsIn(data, 'minuet')).toEqual([
    { id: 'v1', name: 'Slow', params: {} },
    { id: 'v2', name: 'Loud', params: {} },
  ])
})

it('keeps the later of two marks set in one place', () => {
  const finger = (at: number, value: number) => ({ at, staff: 'treble', kind: 'fingering', value })
  const merged = { annotations: { 'minuet-g': [finger(0, 3), finger(4, 1), finger(0, 4)] } }
  const { data } = bothKept({ merged, mine: {}, theirs: {}, base: {} }, NAME)
  expect(data.annotations).toEqual({ 'minuet-g': [finger(0, 3), finger(4, 1)] })
})

afterEach(() => keepContent([]))

it('reads the kept copy of a catalog song as the edit read, in a song with an upbeat', () => {
  const house = SNAPSHOT_FIXTURE.find((row) => row.kind === 'piece' && row.id === 'house')
  if (!house || !isRecord(house.body)) throw new Error('The fixture has the house')
  const staves = [{ notes: 'G4/1 | C4/4 | D4/4 | E4/3' }]
  const lines = ['{verse} C@1 C G C@3 |.']
  keepContent([{ ...house, body: { ...house.body, lines, staves } }])
  const piece = pieceById('house')
  if (!piece || isDegreePiece(piece)) throw new Error('The house is a song')
  const original = writtenOriginal(piece)
  const edit = (notes: string) => {
    const changes = catalogChanges('house', { ...original, staves: [{ notes }] })
    if (!changes) throw new Error('No changes')
    return { versions: { house: changes } }
  }
  const mine = edit('G4/1 | C4/4 | D4/4 | G4/3')
  const theirs = edit('G4/1 | A4/4 | D4/4 | E4/3')
  const { data } = bothKept({ merged: mine, mine, theirs, base: {} }, NAME)
  const versions = { list: versionsIn(data, 'house'), opens: 'original', next: 2, names: {} }
  const [kept, was] = [
    selectVersionMusic({ songs: [], songVersions: { house: versions } }, 'house', 'v1'),
    selectVersion(theirs, 'house'),
  ]
  if (!kept || !was) throw new Error('Unreadable')
  expect(readDraft(kept)).toEqual(readDraft(was))
})
