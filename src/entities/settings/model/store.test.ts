import { describe, expect, it } from 'vitest'
import { SETTINGS_STORAGE_KEY, SETTINGS_VERSION } from './saved-as'
import { createSettingsStore } from './store'
import { errorReportsAdded } from './steps'

function storageWith(entries: Record<string, string>): Storage {
  const items = new Map(Object.entries(entries))
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      items.set(key, String(value))
    },
  }
}

const opened = (storage: Storage) =>
  createSettingsStore({
    storage,
    otherTabs: new EventTarget(),
    languages: ['en'],
    finePointer: true,
  })

describe('settings: error reports', () => {
  it('sends error reports in a new install', () => {
    expect(opened(storageWith({})).getState().errorReports).toBe(true)
  })

  it('reads a version 77 save forward, keeping its settings and sending error reports', () => {
    const saved = JSON.stringify({ state: { theme: 'dark', locale: 'ru' }, version: 77 })
    const store = opened(storageWith({ [SETTINGS_STORAGE_KEY]: saved }))
    expect(SETTINGS_VERSION).toBe(78)
    expect(store.getState()).toMatchObject({ theme: 'dark', locale: 'ru', errorReports: true })
  })

  it('keeps error reports turned off', () => {
    const saved = JSON.stringify({ state: { errorReports: false }, version: SETTINGS_VERSION })
    expect(opened(storageWith({ [SETTINGS_STORAGE_KEY]: saved })).getState().errorReports).toBe(
      false,
    )
  })

  it('fills error reports on as the step from version 77', () => {
    expect(errorReportsAdded({ theme: 'dark' })).toEqual({ theme: 'dark', errorReports: true })
    expect(errorReportsAdded(null)).toBeNull()
  })
})
