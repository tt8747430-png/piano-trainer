import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { collectionPieces, isCollectionPiece, pieceById, songCollections } from './selectors'

describe('the pieces', () => {
  it('read each piece of the snapshot through its parser, in its collection', () => {
    const house = SNAPSHOT_FIXTURE.find((row) => row.kind === 'piece' && row.id === 'house')
    expect(pieceById('house')).toStrictEqual(house?.body)
    expect(collectionPieces().map((piece) => piece.id)).toStrictEqual(['house'])
    expect(isCollectionPiece('house')).toBe(true)
    expect(
      songCollections()
        .find((collection) => collection.id === 'called-to-play')
        ?.entries.map((entry) => entry.id),
    ).toStrictEqual(['house'])
  })
})
