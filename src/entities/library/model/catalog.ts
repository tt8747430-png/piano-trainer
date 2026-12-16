import { isSongCollectionId, songCollections, type PieceId } from '@/entities/piece/@x/library'
import type { LibraryCatalog } from './arrangement'

const collections = (): LibraryCatalog['collections'] =>
  songCollections().flatMap(({ id, entries }) =>
    isSongCollectionId(id) ? [{ id, songs: entries.map((entry) => entry.id) }] : [],
  )

export const libraryCatalog = (own: {
  readonly ownSongs: readonly { readonly id: PieceId }[]
}): LibraryCatalog => ({
  collections: collections(),
  ownSongs: own.ownSongs.map((song) => song.id),
})
