import { describe, expect, it } from 'vitest'
import { personalRecords } from './personal-records'

const named = (id: string) => ({ id, name: { en: id, ru: id } })

function opened(favourites: readonly string[] = []) {
  let kept = { records: ['a', 'b', 'c'].map(named), favourites }
  let book = { title: 'first' }
  const records = personalRecords({
    read: () => kept,
    write: (next: {
      records: readonly ReturnType<typeof named>[]
      favourites: readonly string[]
    }) => {
      kept = { records: [...next.records], favourites: next.favourites }
    },
    keptName: (name) => name.trim() || null,
    itemOf: ({ id }) => `${id} in the ${book.title} book`,
    madeFrom: () => book,
  })
  return {
    records,
    kept: () => kept,
    openBook: (title: string) => {
      book = { title }
    },
  }
}

const ids = ({ kept }: ReturnType<typeof opened>) => kept().records.map(({ id }) => id)

describe('personal records', () => {
  it('makes the items once, and again when the records or what they are made from change', () => {
    const { records, openBook } = opened()
    const first = records.items()
    expect(records.items()).toBe(first)
    openBook('second')
    expect(records.items()[0]).toBe('a in the second book')
    records.add(named('d'))
    expect(records.items()).toHaveLength(4)
  })

  it('renames in one language, and refuses an empty name or a record it does not hold', () => {
    const { records } = opened()
    expect(records.rename('b', ' Loop ', 'en')).toBe(true)
    expect(records.recordAt('b')?.name).toEqual({ en: 'Loop', ru: 'b' })
    expect(records.rename('b', ' ', 'en')).toBe(false)
    expect(records.rename('z', 'Loop', 'en')).toBe(false)
  })

  it('puts a removed record back where it stood, with its favourite, and only once', () => {
    const place = opened(['b'])
    const undo = place.records.remove('b')
    expect(ids(place)).toEqual(['a', 'c'])
    expect(place.kept().favourites).toEqual([])
    undo?.()
    undo?.()
    expect(ids(place)).toEqual(['a', 'b', 'c'])
    expect(place.kept().favourites).toEqual(['b'])
    expect(place.records.remove('z')).toBeNull()
  })
})
