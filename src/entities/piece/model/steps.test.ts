import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createPiecesStore, PIECES_STORAGE_KEY, PIECES_VERSION } from './store'
import {
  commonTimeBecomesTimeSymbol,
  leadSheetForHiddenPiano,
  historyOfPersonalSongIds,
  melodyBecomesStaff,
  personalSongIds,
  personalSongsAddedLongAgo,
  staffSizeInMillimetres,
} from './steps'

const opened = (storage: Storage) => createPiecesStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(PIECES_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const CHART = {
  key: 'Bm',
  meter: '12/8',
  tempo: 56,
  pattern: 'r1',
  sections: [{ kind: 'verse', n: 1, lines: ['Bm A G-Em F#7'] }],
  hands: { lh: 'B2/4 | - | - | -' },
}

const WITH_MELODY = { ...CHART, melody: 'B4/4' }
const WITH_STAVES = { ...CHART, staves: [{ notes: 'B4/4' }] }
const ADDED = '2026-11-01T09:00:00.000Z'

const stateAt = (version: number) => {
  const music = version < 7 ? WITH_MELODY : WITH_STAVES
  const song = { id: 'my-1', title: 'Morning', ...music, ...(version < 13 ? {} : { added: ADDED }) }
  return {
    versions: { bz1: music },
    songs: [song],
    nextSong: 2,
    ...(version < 10 ? {} : { annotations: {} }),
    ...(version < 12 ? {} : { recordingSync: {} }),
    ...(version < 14 ? {} : { songVersions: {} }),
  }
}

describe('the pieces store’s steps', () => {
  it('makes a score that hid the piano a lead sheet', () => {
    expect(
      leadSheetForHiddenPiano({ versions: { bz1: { ...WITH_MELODY, hidden: ['piano'] } } }),
    ).toEqual({ versions: { bz1: { ...WITH_MELODY, leadSheet: true } } })
    expect(leadSheetForHiddenPiano({ songs: [{ ...WITH_MELODY, hidden: [] }] })).toEqual({
      songs: [WITH_MELODY],
    })
  })

  it('makes the tune the first single staff, the words on it', () => {
    expect(
      melodyBecomesStaff({ songs: [{ ...WITH_MELODY, lyrics: ['one'], lyricsOn: 'melody' }] }),
    ).toEqual({ songs: [{ ...WITH_STAVES, lyrics: ['one'], lyricsOn: 0 }] })
    expect(melodyBecomesStaff({ versions: { bz1: { ...CHART, lyricsOn: 'rh' } } })).toEqual({
      versions: { bz1: { ...CHART, lyricsOn: 'rh' } },
    })
  })

  it('names common time a time symbol', () => {
    expect(commonTimeBecomesTimeSymbol({ versions: { bz1: { commonTime: true } } })).toEqual({
      versions: { bz1: { timeSymbol: true } },
    })
  })

  it('gives a staff size in millimetres, 100% being 7', () => {
    expect(
      staffSizeInMillimetres({ versions: { bz1: { layout: { staffSize: 115, barsPerLine: 4 } } } }),
    ).toEqual({ versions: { bz1: { layout: { staffSize: 8.1, barsPerLine: 4 } } } })
    expect(staffSizeInMillimetres({ versions: { bz1: { layout: { staffSize: 75 } } } })).toEqual({
      versions: { bz1: { layout: { staffSize: 5.3 } } },
    })
  })

  it('dates an own song added before songs kept the day', () => {
    expect(
      personalSongsAddedLongAgo({ songs: [{ id: 'my-1' }, { id: 'my-2', added: ADDED }] }),
    ).toEqual({
      songs: [
        { id: 'my-1', added: '1970-01-01T00:00:00.000Z' },
        { id: 'my-2', added: ADDED },
      ],
    })
    expect(personalSongsAddedLongAgo(3)).toBe(3)
  })

  it('gives the learner’s songs their song ids, and the patterns in their versions pattern ids', () => {
    const versions = (pattern: string) => ({
      list: [
        { id: 'v1', name: 'Slow', params: { pattern, tempo: 60 } },
        { id: 'v2', name: 'Plain', params: {} },
      ],
      opens: 'v1',
      next: 3,
      names: {},
    })
    expect(
      personalSongIds({
        versions: { bz1: CHART, 'my-4': CHART },
        songs: [{ id: 'my-1', title: 'Morning' }, 'odd'],
        nextSong: 5,
        annotations: { 'my-1': [{ bar: 1 }], bz1: [] },
        recordingSync: { 'my-1': 20 },
        songVersions: { 'my-1': versions('my-2'), bz1: versions('waltz') },
        liveTempo: { 'my-1': { tempo: 90 } },
        comments: { 'my-3': [{ text: 'here' }] },
      }),
    ).toEqual({
      versions: { bz1: CHART, 'song-4': CHART },
      songs: [{ id: 'song-1', title: 'Morning' }, 'odd'],
      nextSong: 5,
      annotations: { 'song-1': [{ bar: 1 }], bz1: [] },
      recordingSync: { 'song-1': 20 },
      songVersions: { 'song-1': versions('pattern-2'), bz1: versions('waltz') },
      liveTempo: { 'song-1': { tempo: 90 } },
      comments: { 'song-3': [{ text: 'here' }] },
    })
    expect(personalSongIds('broken')).toBe('broken')
  })

  it('keeps the score history of each of the learner’s songs under its song id', () => {
    expect(historyOfPersonalSongIds({ moments: { 'my-1': [{ at: 1 }], bz1: [] } })).toEqual({
      moments: { 'song-1': [{ at: 1 }], bz1: [] },
    })
    expect(historyOfPersonalSongIds('broken')).toBe('broken')
  })

  it.each(Array.from({ length: PIECES_VERSION - 1 }, (_, at) => at + 1))(
    'reads a version-%i save forward',
    (version) => {
      const state = opened(savedAt(version, stateAt(version))).getState()
      expect(state.versions.bz1).toMatchObject({ key: 'Bm', staves: [{ notes: 'B4/4' }] })
      expect(state.songs.map((song) => [song.id, song.title, song.key])).toEqual([
        ['song-1', 'Morning', 'Bm'],
      ])
      expect(state.nextSong).toBe(2)
    },
  )

  it('reads a version-29 save into the version where a section holds the words on its chords', () => {
    const sung = {
      ...CHART,
      sections: [{ kind: 'verse', lines: ['G C'], words: [['Amazing', 'grace']] }],
    }
    const state = opened(
      savedAt(29, { songs: [{ id: 'my-1', title: 'Grace', added: ADDED, ...sung }], nextSong: 2 }),
    ).getState()
    expect(PIECES_VERSION).toBe(32)
    expect(state.songs[0]?.sections).toEqual(sung.sections)
  })

  it('reads a version-4 lead sheet forward', () => {
    const music = { ...WITH_MELODY, hidden: ['piano'] }
    const state = opened(savedAt(4, { versions: { bz1: music } })).getState()
    expect(state.versions.bz1).toMatchObject({ leadSheet: true, staves: [{ notes: 'B4/4' }] })
  })

  it('merges a discarded save into the songs kept since, and renames it', () => {
    const discarded = JSON.stringify({ state: stateAt(13), version: 13 })
    const since = { id: 'song-1', title: 'Since', added: ADDED, ...WITH_STAVES }
    const storage = savedAt(PIECES_VERSION, { songs: [since], nextSong: 2 })
    storage.setItem(`${PIECES_STORAGE_KEY}.v13`, discarded)
    const carried = JSON.stringify({ state: stateAt(20), version: 20 })
    storage.setItem(`${PIECES_STORAGE_KEY}.v20`, carried)

    const store = opened(storage)
    const state = store.getState()

    expect(state.songs.map((song) => [song.id, song.title])).toEqual([
      ['song-1', 'Since'],
      ['song-2', 'Morning'],
    ])
    expect(state.versions.bz1).toMatchObject({ key: 'Bm' })
    expect(state.nextSong).toBe(3)
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v13`)).toBeNull()
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v13.recovered`)).toBe(discarded)
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v20`)).toBe(carried)

    store.setState({ songs: state.songs.slice(0, 1), versions: {} })
    const again = opened(storage).getState()
    expect(again.songs.map((song) => song.id)).toEqual(['song-1'])
    expect(again.versions).toEqual({})
  })
})
