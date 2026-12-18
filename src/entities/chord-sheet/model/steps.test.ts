import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { CHORD_SHEETS_STORAGE_KEY, CHORD_SHEETS_VERSION, createChordSheetsStore } from './store'
import { CHORD_SHEETS_STEPS } from './steps'
import type { SavedChordSheet } from './types'

const opened = (storage: Storage) =>
  createChordSheetsStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(CHORD_SHEETS_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const SAVED = {
  id: 'sheet-1',
  name: 'Sunday set',
  text: 'G 4/4; verse: G D Em C',
  style: 'worship-1',
  tempo: 72,
}

const SCRATCH = { text: 'D 3/4; verse: D A', style: 'pop-1', tempo: 90 }

const VERSION_1 = { scratch: SCRATCH, mine: [SAVED], nextId: 2 }
const VERSION_2 = { ...VERSION_1, recent: ['sheet-1', 'in-hand'] }

const named = (sheets: readonly SavedChordSheet[]) => sheets.map((sheet) => [sheet.id, sheet.name])

describe('the chord sheets store’s steps', () => {
  it.each([
    [1, VERSION_1],
    [2, VERSION_2],
  ])('reads a version-%i save forward', (version, saved) => {
    const state = opened(savedAt(version, saved)).getState()
    expect(named(state.sheets)).toEqual([['sheet-1', 'Sunday set']])
    expect(state.sheets[0]?.tempo).toBe(72)
    expect(state.scratch.tempo).toBe(90)
    expect(state.nextId).toBe(2)
  })

  it('keeps a version-2 save’s recent sheets', () => {
    expect(opened(savedAt(2, VERSION_2)).getState().recent).toEqual(['sheet-1', 'in-hand'])
  })

  it('merges a discarded save into the sheets kept since, and renames it', () => {
    const discarded = JSON.stringify({ state: VERSION_2, version: 2 })
    const storage = savedAt(CHORD_SHEETS_VERSION, {
      sheets: [{ ...SAVED, name: 'Since' }],
      nextId: 2,
    })
    storage.setItem(`${CHORD_SHEETS_STORAGE_KEY}.v2`, discarded)

    const store = opened(storage)
    const state = store.getState()

    expect(named(state.sheets)).toEqual([
      ['sheet-1', 'Since'],
      ['sheet-2', 'Sunday set'],
    ])
    expect(state.scratch.tempo).toBe(90)
    expect(state.nextId).toBe(3)
    expect(storage.getItem(`${CHORD_SHEETS_STORAGE_KEY}.v2`)).toBeNull()
    expect(storage.getItem(`${CHORD_SHEETS_STORAGE_KEY}.v2.recovered`)).toBe(discarded)

    store.setState({ sheets: state.sheets.slice(0, 1) })
    expect(named(opened(storage).getState().sheets)).toEqual([['sheet-1', 'Since']])
  })
})

describe('the chord sheets save, version 3 to 4', () => {
  it('calls the saved sheets sheets', () => {
    expect(CHORD_SHEETS_STEPS[3]({ scratch: SCRATCH, mine: [SAVED], nextId: 2 })).toStrictEqual({
      scratch: SCRATCH,
      sheets: [SAVED],
      nextId: 2,
    })
  })
})

describe('the chord sheets save, version 4 to 5', () => {
  it('plays a sheet set to one of the learner’s patterns with that pattern’s new id', () => {
    expect(
      CHORD_SHEETS_STEPS[4]({
        scratch: { ...SCRATCH, style: 'pattern:my-2' },
        sheets: [
          { ...SAVED, style: 'pattern:my-3' },
          { ...SAVED, id: 'sheet-2', style: 'pattern:waltz' },
          { ...SAVED, id: 'sheet-3' },
        ],
        nextId: 4,
      }),
    ).toEqual({
      scratch: { ...SCRATCH, style: 'pattern:pattern-2' },
      sheets: [
        { ...SAVED, style: 'pattern:pattern-3' },
        { ...SAVED, id: 'sheet-2', style: 'pattern:waltz' },
        { ...SAVED, id: 'sheet-3' },
      ],
      nextId: 4,
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(CHORD_SHEETS_STEPS[4]('broken')).toBe('broken')
  })
})
