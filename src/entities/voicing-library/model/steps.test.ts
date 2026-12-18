import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createVoicingsStore } from './store'

const KEY = 'pt-voicings'

const voicing = (id: string, name: string, folder: string | null) => ({
  id,
  name,
  keys: [60, 64, 67],
  root: 0,
  folder,
  tags: [],
})

const VERSION_1 = {
  voicings: [
    voicing('voicing-1', 'Drop 2', 'Ballads'),
    voicing('voicing-2', 'So What', 'Modal'),
    voicing('voicing-3', 'Shell', null),
    voicing('voicing-4', 'Rootless', 'Ballads'),
  ],
  next: 5,
}

describe('a version 1 save of voicings', () => {
  it('gives each folder name a collection holding its voicings, and keeps the old save', () => {
    const storage = createMemoryStorage()
    const json = JSON.stringify({ state: VERSION_1, version: 1 })
    storage.setItem(KEY, json)
    const state = createVoicingsStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(state.collections).toEqual([
      {
        id: 'folder-1',
        kind: 'voicings',
        name: 'Ballads',
        parent: null,
        items: ['voicing-1', 'voicing-4'],
      },
      { id: 'folder-2', kind: 'voicings', name: 'Modal', parent: null, items: ['voicing-2'] },
    ])
    expect(state.voicings.map((each) => Object.keys(each).includes('folder'))).toEqual([
      false,
      false,
      false,
      false,
    ])
    expect(state.nextFolder).toBe(3)
    expect(state.next).toBe(5)
    expect(storage.getItem(`${KEY}.v1`)).toBe(json)
  })
})
