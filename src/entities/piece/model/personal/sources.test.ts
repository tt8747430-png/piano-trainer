import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import type { PieceMusic } from '../music'
import { catalogEntries, selectVersionMusic } from '../selectors'
import { catalogSongSource, composeSongs, songMusic } from '../songs'
import { createPiecesStore } from '../store'
import { versionChanges } from '../version-changes'
import { personalSongSource } from './sources'

const music: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C . . . |'],
}

function songsOnDevice() {
  const store = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const songs = composeSongs([catalogSongSource, personalSongSource(store)])
  const { making } = songs
  if (!making) throw new Error('The personal place makes songs')
  return { songs, making, store }
}

describe('the songs repository', () => {
  it('lets a made song be changed and leaves the catalog read only', () => {
    const { songs, making } = songsOnDevice()
    const id = making.create('Evening', music)
    if (id === null) throw new Error('Evening is a title')
    expect(songs.item(id)?.title).toBe('Evening')
    expect(songs.editing(id)).toBeDefined()
    const [shipped] = catalogEntries()
    if (shipped) expect(songs.editing(shipped.id)).toBeUndefined()
    expect(songs.editing(id)?.saveMusic(id, { ...music, tempo: 96 })).toBe(true)
    expect(songMusic(songs, id)?.tempo).toBe(96)
    expect(songMusic(songs, id)?.title).toBe('Evening')
  })

  it('refuses a song with no title', () => {
    expect(songsOnDevice().making.create('   ', music)).toBeNull()
  })

  it('removes a song and puts it back in its place on undo', () => {
    const { songs, making } = songsOnDevice()
    const first = making.add({ title: 'One', music })
    const second = making.add({ title: 'Two', music }, { publicId: 'p-2' })
    expect(making.copiedFrom('p-2')).toBe(second)
    const undo = songs.editing(first)?.remove(first)
    expect(songs.item(first)).toBeUndefined()
    undo?.()
    const kept = songs.items().filter((item) => songs.editing(item.id))
    expect(kept.map((item) => item.id)).toEqual([first, second])
  })
})

it('takes what was kept under a song and its movements away with it, and Undo brings it back', () => {
  const store = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const songs = composeSongs([catalogSongSource, personalSongSource(store)])
  const id = songs.making?.create('Evening', music)
  if (!id) throw new Error('Evening is a title')
  const comment = {
    id: 'c1',
    at: 0,
    staff: 'treble',
    text: 'Softer',
    created: 1,
    replies: [],
  } as const
  const beside = (key: string) => ({ [key]: ['a'], [`${key}/f2`]: ['b'], other: ['c'] })
  store.setState(({ chordTracks }) => ({
    ignoredIssues: beside(id),
    comments: { [id]: [comment] },
    liveTempo: { [id]: { on: true, beats: [] } },
    chordTracks: { ...chordTracks, recent: ['other', id] },
  }))
  const before = store.getState()
  const undo = songs.editing(id)?.remove(id)
  expect(store.getState()).toMatchObject({ songs: [], ignoredIssues: { other: ['c'] } })
  expect(JSON.stringify(store.getState())).not.toContain(id)
  undo?.()
  expect(store.getState()).toEqual(before)
})

describe('a learner’s own song', () => {
  it('moves the changes of its versions with the bars when the song gains bars', () => {
    const store = createPiecesStore({
      storage: createMemoryStorage(),
      otherTabs: new EventTarget(),
    })
    const songs = composeSongs([catalogSongSource, personalSongSource(store)])
    const bars = ['C4/1', 'D4/1', 'E4/1', 'F4/1']
    const notes = (each: readonly string[]): PieceMusic => ({
      ...music,
      staves: [{ name: 'Voice', notes: each.join(' | ') }],
    })
    const id = songs.making?.create('Evening', notes(bars))
    if (!id) throw new Error('Evening is a title')
    const changes = versionChanges(notes(bars), notes(bars.with(3, 'F4/2 F4/2')))
    store.setState({
      songVersions: {
        [id]: {
          list: [{ id: 'v1', name: 'Mine', params: {}, changes }],
          opens: 'v1',
          next: 2,
          names: {},
        },
      },
    })
    songs.editing(id)?.saveMusic(id, notes(bars.toSpliced(1, 0, 'B3/1', 'B3/1')))
    const moved = store.getState().songVersions[id]?.list[0]?.changes?.flows ?? {}
    expect(
      Object.values(moved).map((flow) => Object.keys(flow.staves?.at?.[0]?.notes?.at ?? {})),
    ).toEqual([['5']])
  })
})

it('keeps a version’s own chord when its song gains a bar', () => {
  const { songs, making, store } = songsOnDevice()
  const written = (lines: string): PieceMusic => ({ ...music, lines: [lines] })
  const original = written('{verse} C C C C')
  const id = making.create('Evening', original)
  if (id === null) throw new Error('Evening is a title')
  const changes = versionChanges(original, written('{verse} C Am C C'))
  store.setState({
    songVersions: {
      [id]: {
        list: [{ id: 'v1', name: 'Sad', params: {}, changes }],
        opens: 'v1',
        next: 2,
        names: {},
      },
    },
  })
  songs.editing(id)?.saveMusic(id, written('{verse} C C C C G'))
  expect(selectVersionMusic(store.getState(), id, 'v1')?.lines).toEqual(['{verse} C Am C C G'])
})
