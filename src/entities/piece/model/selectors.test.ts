import { afterEach, describe, expect, it } from 'vitest'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { isRecord } from '@/shared/lib'
import {
  allCollections,
  entryById,
  inMethodBook,
  isCollectionPiece,
  isSongCollectionId,
  pieceById,
  songCollections,
} from './selectors'

describe('the pieces', () => {
  it('read each piece of the snapshot through its parser, in its collection', () => {
    const house = SNAPSHOT_FIXTURE.find((row) => row.kind === 'piece' && row.id === 'house')
    expect(pieceById('house')).toStrictEqual(house?.body)
    expect(isCollectionPiece('house')).toBe(true)
    expect(isCollectionPiece('psalm')).toBe(false)
  })
})

describe('the song collections', () => {
  it('come from the songs row in its order, the studies after them', () => {
    expect(songCollections().map((collection) => collection.id)).toStrictEqual([
      'first-songs',
      'called-to-play',
    ])
    expect(allCollections().map((collection) => collection.id)).toStrictEqual([
      'first-songs',
      'called-to-play',
      'studies',
    ])
    expect(songCollections()[1]).toMatchObject({
      name: { en: 'Called to Play', ru: 'Призван играть' },
      look: { picture: 'piano', paint: 'sky' },
      entries: [{ id: 'house' }],
    })
  })

  it('keep a listing whole among the entries', () => {
    const listing = songCollections()[0]?.entries[0]
    expect(listing).toStrictEqual({
      kind: 'listing',
      id: 'psalm',
      title: 'Псалом',
      titleEn: 'A psalm',
      credits: [{ role: 'music', names: 'A. Composer' }],
      source: { book: 'called-to-play', number: 4, page: 14 },
      key: 'Cm',
      meter: '3/4',
      note: { en: 'Fingers marked.', ru: 'Аппликатура указана.' },
    })
    expect(entryById('psalm')).toBe(listing)
    expect(pieceById('psalm')).toBeUndefined()
  })

  it('hold a song added to one of them in that one only', () => {
    const house = SNAPSHOT_FIXTURE.find((row) => row.kind === 'piece' && row.id === 'house')
    keepContent([
      {
        kind: 'piece',
        id: 'carol',
        version: '1',
        body: {
          ...(isRecord(house?.body) ? house.body : {}),
          id: 'carol',
          title: 'A carol',
          collection: 'first-songs',
        },
      },
    ])
    const holding = songCollections().filter(({ entries }) =>
      entries.some(({ id }) => id === 'carol'),
    )
    keepContent([])
    expect(holding.map(({ id }) => id)).toStrictEqual(['first-songs'])
  })

  it('know a song collection by its id and a method book by its field', () => {
    expect(isSongCollectionId('called-to-play')).toBe(true)
    expect(isSongCollectionId('studies')).toBe(false)
    expect(isSongCollectionId('carols')).toBe(false)
    expect(inMethodBook('called-to-play', 'house')).toBe(true)
    expect(inMethodBook('seven-types', 'house')).toBe(false)
  })
})

describe('a song the songs row does not list', () => {
  afterEach(() => keepContent([]))

  it('is left out, and the others stay', () => {
    const row = SNAPSHOT_FIXTURE.find(({ kind, id }) => kind === 'collection' && id === 'songs')
    if (!row || !isRecord(row.body) || !Array.isArray(row.body.collections))
      throw new Error('no songs row')
    const collections = row.body.collections.filter(isRecord).map((each) => ({
      ...each,
      entries: Array.isArray(each.entries) ? each.entries.filter((entry) => entry !== 'house') : [],
    }))
    keepContent([{ ...row, version: 'later', body: { ...row.body, collections } }])
    expect(entryById('house')).toBeUndefined()
    expect(songCollections().length).toBeGreaterThan(0)
  })
})
