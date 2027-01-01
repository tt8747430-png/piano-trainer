import { describe, expect, it } from 'vitest'
import {
  arrangedItems,
  arrangedPlaces,
  EMPTY_ARRANGEMENT,
  holdItems,
  moveItem,
  orderItems,
  orderPlaces,
  renameFolder,
  renamePlace,
  setPlaceHidden,
  withFolder,
  withFolderAgain,
  withoutFolder,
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
const mornings = withFolder(EMPTY, 'folder-1', ' Mornings ')

const rows = (shelf: PracticeShelf) =>
  arrangedItems(ITEMS, arrangedPlaces(CATALOG, shelf), shelf).map((item) => [item.id, item.group])

describe('a practice library’s folders and places', () => {
  it('makes a folder as a collection of that library, empty, listed after the catalog places', () => {
    expect(mornings.collections).toEqual([
      { id: 'folder-1', kind: 'exercises', name: 'Mornings', parent: null, items: [] },
    ])
    expect(arrangedPlaces(CATALOG, mornings).map((place) => place.id)).toEqual([
      'warm-up',
      'scales',
      'folder-1',
    ])
  })

  it('moves an item into a folder, and back home out of every collection', () => {
    const moved = moveItem(mornings, 'hanon-2', 'folder-1', 'warm-up')
    expect(rows(moved)).toEqual([
      ['hanon-1', 'warm-up'],
      ['c-major', 'scales'],
      ['hanon-2', 'folder-1'],
    ])
    expect(moveItem(moved, 'hanon-2', 'warm-up', 'warm-up').collections).toEqual(
      mornings.collections,
    )
  })

  it('puts an item back into its folder at the place it had', () => {
    const filled = holdItems(mornings, 'folder-1', ['hanon-1', 'hanon-2', 'c-major'])
    const moved = moveItem(filled, 'hanon-2', 'warm-up', 'warm-up')
    expect(moved.collections[0]?.items).toEqual(['hanon-1', 'c-major'])
    expect(moveItem(moved, 'hanon-2', 'folder-1', 'warm-up', 1)).toEqual(filled)
  })

  it('moves an item into another catalog place as view state, not a collection', () => {
    const moved = moveItem(mornings, 'hanon-1', 'scales', 'warm-up')
    expect(moved.collections).toEqual(mornings.collections)
    expect(moved.arrangement.placed).toEqual({ 'hanon-1': 'scales' })
    const into = moveItem(moved, 'hanon-1', 'folder-1', 'warm-up')
    expect(into.arrangement.placed).toEqual({})
    expect(into.collections[0]?.items).toEqual(['hanon-1'])
  })

  it('keeps an item home that a catalog place only lists in its order', () => {
    const ordered = orderItems(EMPTY, 'scales', ['hanon-1', 'c-major'])
    expect(rows(ordered)).toEqual([
      ['hanon-1', 'warm-up'],
      ['hanon-2', 'warm-up'],
      ['c-major', 'scales'],
    ])
  })

  it('orders a catalog place in the arrangement and a folder in its collection', () => {
    const ordered = orderItems(EMPTY, 'warm-up', ['hanon-2', 'hanon-1'])
    expect(rows(ordered).map(([id]) => id)).toEqual(['hanon-2', 'hanon-1', 'c-major'])
    const filled = holdItems(mornings, 'folder-1', ['hanon-1', 'c-major'])
    expect(orderItems(filled, 'folder-1', ['c-major', 'hanon-1']).collections[0]?.items).toEqual([
      'c-major',
      'hanon-1',
    ])
  })

  it('keeps what a folder hides, in its place, when the rest is ordered', () => {
    const filled = holdItems(mornings, 'folder-1', ['hanon-1', 'hanon-2', 'c-major'])
    expect(orderItems(filled, 'folder-1', ['c-major', 'hanon-1']).collections[0]?.items).toEqual([
      'c-major',
      'hanon-2',
      'hanon-1',
    ])
  })

  it('keeps the place of what this device does not have yet when the rest is ordered', () => {
    const items = orderItems(EMPTY, 'warm-up', ['hanon-9', 'hanon-1', 'hanon-2'])
    expect(orderItems(items, 'warm-up', ['hanon-2', 'hanon-1']).arrangement.sequence).toEqual({
      'warm-up': ['hanon-9', 'hanon-2', 'hanon-1'],
    })
    const places = orderPlaces(EMPTY, ['new-place', 'scales'])
    expect(orderPlaces(places, ['warm-up', 'scales']).arrangement.order).toEqual([
      'new-place',
      'warm-up',
      'scales',
    ])
  })

  it('renames a folder in its collection and a catalog place in the arrangement', () => {
    const renamed = renamePlace(renameFolder(mornings, 'folder-1', 'Evenings'), 'scales', 'Runs')
    expect(renamed.collections[0]?.name).toBe('Evenings')
    expect(renamed.arrangement.placeNames).toEqual({ scales: 'Runs' })
  })

  it('deletes a folder, its items going home', () => {
    const moved = moveItem(mornings, 'hanon-2', 'folder-1', 'warm-up')
    const gone = withoutFolder(moved, 'folder-1')
    expect(gone.collections).toEqual([])
    expect(rows(gone)).toEqual([
      ['hanon-1', 'warm-up'],
      ['hanon-2', 'warm-up'],
      ['c-major', 'scales'],
    ])
  })

  it('puts a deleted folder back where it was, hidden or not, with what it held', () => {
    const two = withFolder(mornings, 'folder-2', 'Evenings')
    const held = moveItem(two, 'hanon-2', 'folder-1', 'warm-up')
    const was = setPlaceHidden(orderPlaces(held, ['folder-1', 'scales']), 'folder-1', true)
    expect(withFolderAgain(withoutFolder(was, 'folder-1'), was, 'folder-1')).toEqual(was)
    expect(withFolderAgain(withoutFolder(held, 'folder-1'), held, 'folder-1')).toEqual(held)
  })
})
