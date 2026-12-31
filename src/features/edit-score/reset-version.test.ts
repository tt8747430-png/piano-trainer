import { expect, it } from 'vitest'
import { createPiecesStore } from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'
import { resetVersion } from './reset-version'

it('takes your edit away, and Undo brings it back with the music it was made on', () => {
  const store = createPiecesStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const edit = {
    versions: { house: { set: { leadSheet: true } } },
    versionBasePrints: { house: {} },
  }
  store.setState(edit)
  const undo = resetVersion(store, 'house')
  expect(store.getState()).toMatchObject({ versions: {}, versionBasePrints: {} })
  expect(Object.keys(store.getState().versions)).toEqual([])
  undo?.()
  expect(store.getState()).toMatchObject(edit)
  expect(resetVersion(store, 'silent')).toBeNull()
})
