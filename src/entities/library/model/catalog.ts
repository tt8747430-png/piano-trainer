import { songCollections, type PieceId } from '@/entities/piece/@x/library'
import type { LibraryCatalog } from './arrangement'
import { OWN_LOOK } from './types'

const collections = (): LibraryCatalog['collections'] =>
  songCollections().map(({ id, look, entries }) => ({
    id,
    look: look ?? OWN_LOOK,
    songs: entries.map((entry) => entry.id),
  }))

export const libraryCatalog = (own: {
  readonly ownSongs: readonly { readonly id: PieceId }[]
}): LibraryCatalog => ({
  collections: collections(),
  ownSongs: own.ownSongs.map((song) => song.id),
})
