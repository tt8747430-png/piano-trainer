import { expect, it } from 'vitest'
import { bothKept } from './both-kept'
import { changesApplied, changesOf } from './music-changes'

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
  const [base, mine, theirs] = ['C4/4|D4/4', 'C4/4|E4/4', 'G4/4|D4/4'].map((notes) => ({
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
