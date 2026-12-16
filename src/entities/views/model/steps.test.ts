import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createViewsStore, VIEWS_STORAGE_KEY, VIEWS_VERSION } from './store'
import { practicePathsMoved } from './steps'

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
    expect(opened(storage).getState()).toEqual({ views: {}, searchRecent: [] })
  })
})
