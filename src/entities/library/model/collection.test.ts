import { describe, expect, it } from 'vitest'
import {
  collectionHolding,
  collectionOf,
  itemsMoved,
  nextCollectionNumber,
  readCollection,
  type CollectionRules,
  type SavedCollection,
} from './collection'
import { catalogCollectionSource, composeCollections } from './collections'

const rules: CollectionRules = {
  name: (value) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : null),
  isItem: (value): value is string => typeof value === 'string' && value.startsWith('v-'),
}

const playlist = (id: string, items: string[]): SavedCollection<'voicings'> => ({
  id,
  kind: 'voicings',
  name: id,
  parent: null,
  items,
})

describe('readCollection', () => {
  it('keeps a learner’s saved collection of its kind, each item once across the store', () => {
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

  it('drops one of another kind, without a name, or not a learner’s playlist', () => {
    const read = (saved: unknown) => readCollection(saved, 'voicings', rules, new Set())
    expect(read({ id: 'folder-1', kind: 'songs', name: 'A' })).toBe(null)
    expect(read({ id: 'folder-1', kind: 'voicings', name: ' ' })).toBe(null)
    expect(read({ id: 'hymns', kind: 'voicings', name: 'Hymns' })).toBe(null)
  })
})

describe('itemsMoved', () => {
  it('takes the items out of every collection and puts them at the end of one', () => {
    expect(
      itemsMoved(
        [playlist('folder-1', ['a', 'b']), playlist('folder-2', ['c'])],
        ['a'],
        'folder-2',
      ),
    ).toEqual([playlist('folder-1', ['b']), playlist('folder-2', ['c', 'a'])])
  })

  it('takes them out of all with no target', () => {
    expect(itemsMoved([playlist('folder-1', ['a', 'b'])], ['b'], null)).toEqual([
      playlist('folder-1', ['a']),
    ])
  })
})

describe('collections', () => {
  it('numbers the next playlist past the saved counter and every id', () => {
    expect(nextCollectionNumber([{ id: 'folder-4' }], 2)).toBe(5)
    expect(nextCollectionNumber([], 'x')).toBe(1)
  })

  it('finds the collection holding an item', () => {
    expect(collectionHolding([playlist('folder-1', ['a'])], 'a')?.id).toBe('folder-1')
  })

  it('reads a saved collection named in both languages', () => {
    expect(collectionOf(playlist('folder-1', [])).name).toEqual({ en: 'folder-1', ru: 'folder-1' })
  })

  it('lists catalog collections first and lets only the learner’s be edited', () => {
    const catalog = catalogCollectionSource(() => [
      {
        id: 'hymns',
        kind: 'voicings' as const,
        name: { en: 'Hymns', ru: 'Гимны' },
        parent: null,
        items: [],
      },
    ])
    const editing = {
      rename: () => true,
      setLook: () => false,
      remove: () => true,
      hold: () => true,
    }
    const mine = [collectionOf(playlist('folder-1', ['v-1']))]
    const repository = composeCollections([
      catalog,
      { items: () => mine, subscribe: () => () => undefined, editing },
    ])
    expect(repository.items().map((each) => each.id)).toEqual(['hymns', 'folder-1'])
    expect(repository.editing('hymns')).toBeUndefined()
    expect(repository.editing('folder-1')).toBe(editing)
  })
})
