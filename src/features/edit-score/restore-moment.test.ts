import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  composeSongs,
  createHistoryStore,
  createPiecesStore,
  versionableEntry,
  writtenOriginal,
  type PieceMusic,
} from '@/entities/piece'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { createMemoryStorage } from '@/shared/lib'
import { restoreMoment } from './restore-moment'

beforeEach(() => keepContent(SNAPSHOT_FIXTURE))
afterEach(() => keepContent([]))

function editedHouse() {
  const entry = versionableEntry('house')
  if (!entry || entry.kind === 'listing') throw new Error('The fixture has the house')
  const saving = { storage: createMemoryStorage(), otherTabs: new EventTarget() }
  const pieces = createPiecesStore(saving)
  const original = writtenOriginal(entry)
  const edit = { set: { tempo: 61 } }
  pieces.setState({ versions: { house: edit } })
  const restore = (music: PieceMusic) => {
    const restored = restoreMoment(
      { songs: composeSongs([]), pieces, history: createHistoryStore(saving) },
      'house',
      { at: 1, music, added: 0, removed: 0, bars: [] },
      2,
    )
    if (!restored) throw new Error('The house can be restored')
    return restored
  }
  return { pieces, original, edit, restore }
}

it('has no edit left once the song is back as it was published, and Undo brings the edit back', () => {
  const { pieces, original, edit, restore } = editedHouse()
  const { undo } = restore(original)
  expect(Object.keys(pieces.getState().versions)).toEqual([])
  undo()
  expect(pieces.getState().versions).toEqual({ house: edit })
})

it('undoes only its own song, and no longer once that song has changed again', () => {
  const { pieces, original, edit, restore } = editedHouse()
  const { undo, changes } = restore({ ...original, tempo: 72 })
  const changed = vi.fn()
  const stop = changes(changed)
  const silent = { set: { tempo: 50 } }
  pieces.setState(({ versions }) => ({ versions: { ...versions, silent } }))
  expect(changed).not.toHaveBeenCalled()
  pieces.setState(({ versions }) => ({ versions: { ...versions, house: { set: { tempo: 99 } } } }))
  expect(changed).toHaveBeenCalled()
  stop()
  undo()
  expect(pieces.getState().versions).toEqual({ house: edit, silent })
})
