import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { midi, pitchClass } from '@/shared/lib/music'
import { voicingCollectionSource } from './collections'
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

describe('a saved voicing library', () => {
  it('merges two collections of one name into the first', () => {
    const storage = createMemoryStorage()
    const collection = (id: string, items: string[]) => ({
      id,
      kind: 'voicings',
      name: 'Ballads',
      parent: null,
      items,
    })
    storage.setItem(
      KEY,
      JSON.stringify({
        version: 2,
        state: {
          voicings: VERSION_1.voicings,
          collections: [
            collection('folder-1', ['voicing-1']),
            collection('folder-3', ['voicing-2']),
          ],
          next: 5,
          nextFolder: 4,
        },
      }),
    )
    const state = createVoicingsStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(state.collections).toEqual([collection('folder-1', ['voicing-1', 'voicing-2'])])
    expect(state.nextFolder).toBe(4)
  })
})

describe('the voicings’ collections', () => {
  it('makes one by a new name, holds voicings in it, and lets it be renamed and removed', () => {
    const store = createVoicingsStore({
      storage: createMemoryStorage(),
      otherTabs: new EventTarget(),
    })
    store.setState({
      voicings: VERSION_1.voicings.map(({ folder: _folder, ...voicing }) => ({
        ...voicing,
        keys: [midi(60), midi(64), midi(67)],
        root: pitchClass(0),
      })),
      next: 5,
    })
    const source = voicingCollectionSource(store)
    const id = source.making?.create({ name: 'Ballads', items: ['voicing-1'] })
    expect(id).toBe('folder-1')
    expect(source.making?.create({ name: ' Ballads ', items: ['voicing-2'] })).toBe('folder-1')
    expect(source.editing?.hold('folder-1', ['voicing-3'])).toBe(true)
    expect(source.items().map((each) => [each.name, each.items])).toEqual([
      [{ en: 'Ballads', ru: 'Ballads' }, ['voicing-1', 'voicing-2', 'voicing-3']],
    ])
    expect(source.editing?.rename('folder-1', 'Slow')).toBe(true)
    expect(store.getState().collections[0]?.name).toBe('Slow')
    expect(source.editing?.remove('folder-1')).toBe(true)
    expect(store.getState().collections).toEqual([])
  })
})
