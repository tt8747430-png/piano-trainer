import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { SETTINGS_STORAGE_KEY, SETTINGS_VERSION } from './saved-as'
import { createSettingsStore } from './store'
import {
  errorReportsAdded,
  dailyGoalAdded,
  latencyAdded,
  transposingFoldedIntoLayouts,
} from './steps'

function storageWith(entries: Record<string, string>): Storage {
  const storage = createMemoryStorage()
  for (const [key, value] of Object.entries(entries)) storage.setItem(key, value)
  return storage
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

describe('settings: the transposing score', () => {
  it("leaves the view, as the pitch is now each score layout's, keeping the rest of the view", () => {
    const view = { chordSymbols: false, transposing: true }
    expect(transposingFoldedIntoLayouts({ scoreView: view })).toEqual({
      scoreView: { chordSymbols: false },
    })
    const saved = JSON.stringify({ state: { scoreView: view }, version: 79 })
    const storage = storageWith({ [SETTINGS_STORAGE_KEY]: saved })
    expect(opened(storage).getState().scoreView).not.toHaveProperty('transposing')
    expect(opened(storage).getState().scoreView.chordSymbols).toBe(false)
    expect(storage.getItem(`${SETTINGS_STORAGE_KEY}.v79`)).toBe(saved)
  })
})

describe('settings: daily goal', () => {
  it('aims for ten minutes a day in a new install', () => {
    expect(opened(storageWith({})).getState().dailyGoal).toBe(10)
  })

  it('reads a version 78 save forward with a ten-minute goal, keeping its settings', () => {
    const saved = JSON.stringify({ state: { theme: 'dark', errorReports: false }, version: 78 })
    expect(opened(storageWith({ [SETTINGS_STORAGE_KEY]: saved })).getState()).toMatchObject({
      theme: 'dark',
      errorReports: false,
      dailyGoal: 10,
    })
  })

  it('fills a ten-minute goal as the step from version 78', () => {
    expect(dailyGoalAdded({ theme: 'dark' })).toEqual({ theme: 'dark', dailyGoal: 10 })
    expect(dailyGoalAdded(null)).toBeNull()
  })

  it('keeps a goal turned off', () => {
    const saved = JSON.stringify({ state: { dailyGoal: 0 }, version: SETTINGS_VERSION })
    expect(opened(storageWith({ [SETTINGS_STORAGE_KEY]: saved })).getState().dailyGoal).toBe(0)
  })

  it('reads a goal outside the choices as the default', () => {
    const saved = JSON.stringify({ state: { dailyGoal: 7 }, version: SETTINGS_VERSION })
    expect(opened(storageWith({ [SETTINGS_STORAGE_KEY]: saved })).getState().dailyGoal).toBe(10)
  })
})

describe('settings: timing offsets', () => {
  it('has no timing offset in a new install', () => {
    expect(opened(storageWith({})).getState().midi.latency).toEqual({})
  })

  it('reads a version 79 save forward with no offsets, keeping its MIDI settings', () => {
    const saved = JSON.stringify({
      state: { midi: { sound: true, softest: 8 }, dailyGoal: 20 },
      version: 79,
    })
    expect(opened(storageWith({ [SETTINGS_STORAGE_KEY]: saved })).getState()).toMatchObject({
      dailyGoal: 20,
      midi: { sound: true, softest: 8, latency: {} },
    })
  })

  it('adds no offsets as the step from version 79', () => {
    expect(latencyAdded({ midi: { sound: true } })).toEqual({ midi: { sound: true, latency: {} } })
    expect(latencyAdded({ theme: 'dark' })).toEqual({ theme: 'dark' })
    expect(latencyAdded(null)).toBeNull()
  })

  it('keeps each keyboard’s offset by its name', () => {
    const latency = { 'Roland FP-30X': 39, 'computer-keyboard': -12 }
    const saved = JSON.stringify({ state: { midi: { latency } }, version: SETTINGS_VERSION })
    expect(opened(storageWith({ [SETTINGS_STORAGE_KEY]: saved })).getState().midi.latency).toEqual(
      latency,
    )
  })

  it('drops an offset that is not a whole number of milliseconds within half a second', () => {
    const latency = { a: 12.5, b: 900, c: '40', d: 40, '': 10 }
    const saved = JSON.stringify({ state: { midi: { latency } }, version: SETTINGS_VERSION })
    expect(opened(storageWith({ [SETTINGS_STORAGE_KEY]: saved })).getState().midi.latency).toEqual({
      d: 40,
    })
  })
})

describe('the system text size', () => {
  it('follows the system by default, and keeps a saved choice', () => {
    expect(opened(storageWith({})).getState().systemTextSize).toBe(true)
    const saved = { state: { systemTextSize: false }, version: SETTINGS_VERSION }
    const kept = opened(storageWith({ [SETTINGS_STORAGE_KEY]: JSON.stringify(saved) }))
    expect(kept.getState().systemTextSize).toBe(false)
  })
})
