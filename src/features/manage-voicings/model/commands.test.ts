import { describe, expect, it } from 'vitest'
import {
  collectionOf,
  createVoicingsStore,
  voicingCollectionSource,
} from '@/entities/voicing-library'
import { createMemoryStorage } from '@/shared/lib'
import { midi, pitchClass } from '@/shared/lib/music'
import { deleteVoicings, saveNewVoicing, tagVoicings, unfileVoicings } from './commands'

const storeOf = () => {
  const store = createVoicingsStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  for (const name of ['Maj7 drop 2', 'So What', 'Shell'])
    saveNewVoicing(store, { name, keys: [midi(60), midi(64), midi(67)], root: pitchClass(0) })
  return store
}

describe('the picked voicings', () => {
  it('move and take a tag together', () => {
    const store = storeOf()
    voicingCollectionSource(store).making?.create({
      name: 'Ballads',
      items: ['voicing-1', 'voicing-2', 'voicing-3'],
    })
    unfileVoicings(store, ['voicing-3'])
    tagVoicings(store, ['voicing-2', 'voicing-3'], 'Quartal')
    const state = store.getState()
    expect(
      state.voicings.map((each) => [collectionOf(state, each.id)?.name ?? null, each.tags]),
    ).toEqual([
      ['Ballads', []],
      ['Ballads', ['Quartal']],
      [null, ['Quartal']],
    ])
  })

  it('are deleted together, and Undo brings each back where it was', () => {
    const store = storeOf()
    const undo = deleteVoicings(store, ['voicing-1', 'voicing-3'])
    expect(store.getState().voicings.map((each) => each.name)).toEqual(['So What'])
    undo()
    expect(store.getState().voicings.map((each) => each.name)).toEqual([
      'Maj7 drop 2',
      'So What',
      'Shell',
    ])
  })
})
