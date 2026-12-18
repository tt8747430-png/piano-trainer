import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { DIAGRAM_INVERSIONS_STEPS } from './steps'
import { createDiagramInversionsStore, DIAGRAM_INVERSIONS_STORAGE_KEY } from './store'

describe('the diagram inversions save, version 1 to 2', () => {
  it('keeps the inversions chosen on each of the learner’s songs under its song id', () => {
    expect(DIAGRAM_INVERSIONS_STEPS[1]({ pieces: { 'my-2': { C: 1 }, bz1: { G7: 2 } } })).toEqual({
      pieces: { 'song-2': { C: 1 }, bz1: { G7: 2 } },
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(DIAGRAM_INVERSIONS_STEPS[1]('broken')).toBe('broken')
    expect(DIAGRAM_INVERSIONS_STEPS[1]({ pieces: 3 })).toEqual({ pieces: 3 })
  })

  it('reads a version-1 save forward', () => {
    const storage = createMemoryStorage()
    storage.setItem(
      DIAGRAM_INVERSIONS_STORAGE_KEY,
      JSON.stringify({ state: { pieces: { 'my-2': { C: 1 } } }, version: 1 }),
    )
    const store = createDiagramInversionsStore({ storage, otherTabs: new EventTarget() })
    expect(store.getState().pieces).toEqual({ 'song-2': { C: 1 } })
  })
})
