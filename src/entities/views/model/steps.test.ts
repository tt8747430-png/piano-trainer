import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createViewsStore, VIEWS_STORAGE_KEY, VIEWS_VERSION } from './store'
import { withHidden } from './panels'
import {
  panelSizesKept,
  panelWindowsKept,
  panelsHiddenKept,
  layoutTabsKept,
  personalIdsPerKind,
  playlistPathsMoved,
  practicePathsMoved,
} from './steps'

const opened = (storage: Storage) => createViewsStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(VIEWS_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const VERSION_1_VIEWS = {
  '/practice/chords/find': { keys: '60-64-67' },
  '/practice/progressions/passing': { from: 'G7', to: 'Am7b5' },
  '/practice/trainers/intervals': { level: 2 },
  '/practice/patterns/waltz/edit': { tab: 'bass' },
  '/play/bz5': { key: 'A', tempo: 80, swing: true },
}

describe('the views store’s steps', () => {
  it('moves each view kept under a Practice page that moved to its new path', () => {
    expect(practicePathsMoved({ views: VERSION_1_VIEWS })).toEqual({
      views: {
        '/practice/chord-finder': { keys: '60-64-67' },
        '/practice/passing-chords': { from: 'G7', to: 'Am7b5' },
        '/practice/quiz/intervals': { level: 2 },
        '/practice/accompaniment/patterns/waltz/edit': { tab: 'bass' },
        '/play/bz5': { key: 'A', tempo: 80, swing: true },
      },
    })
    expect(practicePathsMoved(null)).toBeNull()
  })

  it('reads a version-1 save forward', () => {
    const state = opened(savedAt(1, { views: VERSION_1_VIEWS, searchRecent: ['hanon'] })).getState()
    expect(state.views['/practice/chord-finder']).toEqual({ keys: '60-64-67' })
    expect(state.views['/play/bz5']).toEqual({ key: 'A', tempo: 80, swing: true })
    expect(state.searchRecent).toEqual(['hanon'])
  })

  it('merges a discarded version-1 save under the views kept since, and renames it', () => {
    const discarded = JSON.stringify({
      state: { views: VERSION_1_VIEWS, searchRecent: ['hanon', 'waltz'] },
      version: 1,
    })
    const storage = savedAt(VIEWS_VERSION, {
      views: { '/play/bz5': { key: 'D' } },
      searchRecent: ['waltz'],
    })
    storage.setItem(`${VIEWS_STORAGE_KEY}.v1`, discarded)

    const store = opened(storage)

    expect(store.getState().views['/play/bz5']).toEqual({ key: 'D' })
    expect(store.getState().views['/practice/reharmonise']).toBeUndefined()
    expect(store.getState().views['/practice/chord-finder']).toEqual({ keys: '60-64-67' })
    expect(store.getState().searchRecent).toEqual(['waltz', 'hanon'])
    expect(storage.getItem(`${VIEWS_STORAGE_KEY}.v1`)).toBeNull()
    expect(storage.getItem(`${VIEWS_STORAGE_KEY}.v1.recovered`)).toBe(discarded)

    store.setState({ views: {}, searchRecent: [] })
    expect(opened(storage).getState()).toEqual({
      views: {},
      searchRecent: [],
      panelSizes: {},
      hiddenPanels: [],
      panelWindows: {},
      propertiesPlace: 'bottom',
      layoutTabs: {},
    })
  })

  it('renames the learner’s own items in each path and in the pattern and course of a view', () => {
    expect(
      personalIdsPerKind({
        views: {
          '/play/my-3': { pattern: 'my-2', course: 'own-course-1', key: 'A', place: 'my-1' },
          '/practice/progressions/mine-4': { key: 'C' },
          '/practice/accompaniment/patterns/my-2/edit': { tab: 'bass' },
          '/lessons/own-lesson-1': { panel: 'notes' },
          '/courses/own-course-1/own-lesson-2': { tempo: 80 },
          '/play/bz5': { pattern: 'waltz' },
        },
        searchRecent: ['my-3'],
      }),
    ).toEqual({
      views: {
        '/play/song-3': { pattern: 'pattern-2', course: 'course-1', key: 'A', place: 'my-1' },
        '/practice/progressions/progression-4': { key: 'C' },
        '/practice/accompaniment/patterns/pattern-2/edit': { tab: 'bass' },
        '/lessons/lesson-1': { panel: 'notes' },
        '/courses/course-1/lesson-2': { tempo: 80 },
        '/play/bz5': { pattern: 'waltz' },
      },
      searchRecent: ['my-3'],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(personalIdsPerKind('broken')).toBe('broken')
    expect(personalIdsPerKind({ views: 3 })).toEqual({ views: 3 })
  })

  it('moves each view kept under a playlist to the playlist’s new path', () => {
    expect(
      playlistPathsMoved({
        views: {
          '/songs/folders/folder-3': { sort: 'title' },
          '/songs/folders/folder-3/archived': { sort: 'added' },
          '/songs/shared-folders/0b6f': { sort: 'played' },
          '/songs/all': { sort: 'composer' },
        },
        searchRecent: ['hymns'],
      }),
    ).toEqual({
      views: {
        '/songs/playlists/folder-3': { sort: 'title' },
        '/songs/playlists/folder-3/archived': { sort: 'added' },
        '/songs/shared-playlists/0b6f': { sort: 'played' },
        '/songs/all': { sort: 'composer' },
      },
      searchRecent: ['hymns'],
    })
    expect(playlistPathsMoved(null)).toBeNull()
  })

  it('reads a version-3 save forward, keeping the old save', () => {
    const saved = { views: { '/songs/folders/folder-3': { sort: 'title' } }, searchRecent: [] }
    const storage = savedAt(3, saved)
    expect(opened(storage).getState().views['/songs/playlists/folder-3']).toEqual({
      sort: 'title',
    })
    expect(storage.getItem(`${VIEWS_STORAGE_KEY}.v3`)).toBe(
      JSON.stringify({ state: saved, version: 3 }),
    )
  })
})

it('carries a save from before panels kept their size, and reads only real sizes', () => {
  expect(panelSizesKept({ views: {}, searchRecent: ['hanon'] })).toEqual({
    views: {},
    searchRecent: ['hanon'],
    panelSizes: {},
  })
  const kept = savedAt(5, { views: {}, searchRecent: [], panelSizes: { rail: 420, foot: 'big' } })
  expect(opened(kept).getState().panelSizes).toEqual({ rail: 420 })
})

it('carries a save from before panels could be hidden, and reads only a real place', () => {
  expect(panelsHiddenKept({ views: {}, panelSizes: { rail: 420 } })).toEqual({
    views: {},
    panelSizes: { rail: 420 },
    hiddenPanels: [],
    panelWindow: null,
    propertiesPlace: 'bottom',
  })
  const at = { right: 40, top: 160 }
  const read = (hiddenPanels: unknown, panelWindow: unknown) => {
    const state = opened(savedAt(6, { hiddenPanels, panelWindow })).getState()
    return [state.hiddenPanels, state.panelWindows]
  }
  expect(read(['notes', 3], { mode: 'float', at })).toEqual([
    ['notes'],
    { rail: { mode: 'float', at } },
  ])
  expect(read('notes', { mode: 'sideways', at })).toEqual([[], {}])
  expect(read([], { mode: 'float', at: { right: 'far' } })).toEqual([[], {}])
})

it('hides and shows panels without naming one twice', () => {
  expect(withHidden(['notes'], ['notes', 'keys'], true)).toEqual(['notes', 'keys'])
  expect(withHidden(['notes', 'keys'], ['notes'], false)).toEqual(['keys'])
})

it('carries a save from before a song kept its open layouts, and reads only lists of names', () => {
  expect(layoutTabsKept({ views: {} })).toEqual({ views: {}, layoutTabs: {} })
  const saved = savedAt(7, { layoutTabs: { ave: ['score', 4, 'part:s'], hymn: 'score' } })
  expect(opened(saved).getState().layoutTabs).toEqual({ ave: ['score', 'part:s'] })
})

it('carries a save from when only the rail had a place', () => {
  const rail = { mode: 'right', at: { right: 40, top: 160 } }
  expect(panelWindowsKept({ views: {}, panelWindow: rail })).toEqual({
    views: {},
    panelWindows: { rail },
  })
  expect(panelWindowsKept({ panelWindow: null })).toEqual({ panelWindows: {} })
})
