import { describe, expect, it } from 'vitest'
import {
  collectionHolding,
  isCatalogCollection,
  itemsMoved,
  nextCollectionNumber,
  readCollection,
  type Collection,
  type CollectionRules,
} from './collection'

const rules: CollectionRules = {
  isId: (value): value is string => typeof value === 'string' && value.length > 0,
  name: (value) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : null),
  isItem: (value): value is string => typeof value === 'string' && value.startsWith('v-'),
}

const folder = (id: string, items: string[]): Collection<'voicings'> => ({
  id,
  kind: 'voicings',
  name: id,
  parent: null,
  items,
})

describe('readCollection', () => {
  it('keeps a saved collection of its kind, each item once across the store', () => {
    const taken = new Set(['v-1'])
    expect(
      readCollection(
        {
          id: 'folder-2',
          kind: 'voicings',
          name: ' Jazz ',
          parent: 'folder-2',
          items: ['v-1', 'v-2', 'v-2', 7],
        },
        'voicings',
        rules,
        taken,
      ),
    ).toEqual({ id: 'folder-2', kind: 'voicings', name: 'Jazz', parent: null, items: ['v-2'] })
  })

  it('drops a collection of another kind or without a name', () => {
    expect(
      readCollection({ id: 'folder-1', kind: 'songs', name: 'A' }, 'voicings', rules, new Set()),
    ).toBe(null)
    expect(
      readCollection({ id: 'folder-1', kind: 'voicings', name: ' ' }, 'voicings', rules, new Set()),
    ).toBe(null)
  })
})

describe('itemsMoved', () => {
  it('takes the items out of every collection and puts them at the end of one', () => {
    expect(
      itemsMoved([folder('folder-1', ['a', 'b']), folder('folder-2', ['c'])], ['a'], 'folder-2'),
    ).toEqual([folder('folder-1', ['b']), folder('folder-2', ['c', 'a'])])
  })

  it('takes them out of all with no target', () => {
    expect(itemsMoved([folder('folder-1', ['a', 'b'])], ['b'], null)).toEqual([
      folder('folder-1', ['a']),
    ])
  })
})

describe('collections', () => {
  it('tells catalog ones from personal ones', () => {
    expect(isCatalogCollection({ id: 'folder-3' })).toBe(false)
    expect(isCatalogCollection({ id: 'hymns' })).toBe(true)
  })

  it('numbers the next personal one past the saved counter and every id', () => {
    expect(nextCollectionNumber([{ id: 'folder-4' }, { id: 'hymns' }], 2)).toBe(5)
    expect(nextCollectionNumber([], 'x')).toBe(1)
  })

  it('finds the collection holding an item', () => {
    expect(collectionHolding([folder('folder-1', ['a'])], 'a')?.id).toBe('folder-1')
  })
})
