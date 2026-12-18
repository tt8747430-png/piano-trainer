import { describe, expect, it } from 'vitest'
import {
  addFolder,
  arrangedItems,
  arrangedPlaces,
  deleteFolder,
  EMPTY_ARRANGEMENT,
  moveItem,
  orderItems,
  renamePlace,
  type PracticeShelf,
} from './arrangement'

const CATALOG = [
  { id: 'warm-up', name: 'Warm-up' },
  { id: 'scales', name: 'Scales' },
]
const ITEMS = [
  { id: 'hanon-1', group: 'warm-up', name: 'Hanon 1' },
  { id: 'hanon-2', group: 'warm-up', name: 'Hanon 2' },
  { id: 'c-major', group: 'scales', name: 'C major' },
]
const EMPTY: PracticeShelf = {
  library: 'exercises',
  arrangement: EMPTY_ARRANGEMENT,
  collections: [],
}
const withFolder = addFolder(EMPTY, 'folder-1', ' Mornings ')

const rows = (shelf: PracticeShelf) =>
  arrangedItems(ITEMS, arrangedPlaces(CATALOG, shelf), shelf).map((item) => [item.id, item.group])

describe('a practice library’s collections', () => {
  it('makes a folder as a collection of that library, empty', () => {
    expect(withFolder.collections).toEqual([
      { id: 'folder-1', kind: 'exercises', name: 'Mornings', parent: null, items: [] },
    ])
    expect(arrangedPlaces(CATALOG, withFolder).map((place) => place.id)).toEqual([
      'warm-up',
      'scales',
      'folder-1',
    ])
  })

  it('moves an item into a folder, and back home out of every collection', () => {
    const moved = moveItem(withFolder, 'hanon-2', 'folder-1', 'warm-up')
    expect(rows(moved)).toEqual([
      ['hanon-1', 'warm-up'],
      ['c-major', 'scales'],
      ['hanon-2', 'folder-1'],
    ])
    expect(moveItem(moved, 'hanon-2', 'warm-up', 'warm-up').collections).toEqual(
      withFolder.collections,
    )
  })

  it('moves an item into another catalog place, holding it in that place’s collection', () => {
    const moved = moveItem(EMPTY, 'hanon-1', 'scales', 'warm-up')
    expect(moved.collections).toEqual([
      { id: 'scales', kind: 'exercises', name: '', parent: null, items: ['hanon-1'] },
    ])
    expect(moveItem(moved, 'hanon-1', 'warm-up', 'warm-up').collections).toEqual([])
  })

  it('orders a place’s items by its collection', () => {
    const ordered = orderItems(EMPTY, 'warm-up', ['hanon-2', 'hanon-1'])
    expect(rows(ordered).map(([id]) => id)).toEqual(['hanon-2', 'hanon-1', 'c-major'])
  })

  it('renames a folder in its collection and a catalog place in the arrangement', () => {
    const renamed = renamePlace(renamePlace(withFolder, 'folder-1', 'Evenings'), 'scales', 'Runs')
    expect(renamed.collections[0]?.name).toBe('Evenings')
    expect(renamed.arrangement.placeNames).toEqual({ scales: 'Runs' })
  })

  it('deletes a folder, its items going home', () => {
    const moved = moveItem(withFolder, 'hanon-2', 'folder-1', 'warm-up')
    const gone = deleteFolder(moved, 'folder-1')
    expect(gone.collections).toEqual([])
    expect(rows(gone)).toEqual([
      ['hanon-1', 'warm-up'],
      ['hanon-2', 'warm-up'],
      ['c-major', 'scales'],
    ])
  })
})
