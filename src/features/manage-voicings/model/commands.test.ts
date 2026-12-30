import { describe, expect, it } from 'vitest'
import {
  collectionOf,
  createVoicingsStore,
  voicingCollectionSource,
} from '@/entities/voicing-library'
import { createMemoryStorage } from '@/shared/lib'
import { midi, pitchClass } from '@piano/music'
import { deleteVoicings, placesKept, saveNewVoicing, tagVoicings, unfileVoicings } from './commands'

const storeOf = () => {
  const store = createVoicingsStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const kept = (name: string) =>
    saveNewVoicing(store, { name, keys: [midi(60), midi(64), midi(67)], root: pitchClass(0) })
  return { store, drop: kept('Maj7 drop 2'), soWhat: kept('So What'), shell: kept('Shell') }
}

describe('the picked voicings', () => {
  it('move and take a tag together', () => {
    const { store, drop, soWhat, shell } = storeOf()
    voicingCollectionSource(store).making?.create({
      name: 'Ballads',
      items: [drop, soWhat, shell],
    })
    unfileVoicings(store, [shell])
    tagVoicings(store, [soWhat, shell], 'Quartal')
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
    const { store, drop, shell } = storeOf()
    const undo = deleteVoicings(store, [drop, shell])
    expect(store.getState().voicings.map((each) => each.name)).toEqual(['So What'])
    undo()
    expect(store.getState().voicings.map((each) => each.name)).toEqual([
      'Maj7 drop 2',
      'So What',
      'Shell',
    ])
  })

  it('go back to the folders they were moved from', () => {
    const { store, drop, soWhat, shell } = storeOf()
    const folders = voicingCollectionSource(store).making
    folders?.create({ name: 'Ballads', items: [soWhat] })
    const before = store.getState()
    const undo = placesKept(store, [drop, soWhat, shell])
    folders?.create({ name: 'Blues', items: [drop, soWhat, shell] })
    undo()
    const after = store.getState()
    expect(after.voicings).toEqual(before.voicings)
    expect([drop, soWhat, shell].map((id) => collectionOf(after, id)?.name ?? null)).toEqual([
      null,
      'Ballads',
      null,
    ])
  })
})
