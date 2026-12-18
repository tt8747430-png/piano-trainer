import { songCollections, type PieceId } from '@/entities/piece/@x/library'
import type { LibraryCatalog } from './arrangement'
import { DEFAULT_FOLDER_LOOK } from './types'

const collections = (): LibraryCatalog['collections'] =>
  songCollections().map(({ id, look, entries }) => ({
    id,
    look: look ?? DEFAULT_FOLDER_LOOK,
    songs: entries.map((entry) => entry.id),
  }))

export const libraryCatalog = ({
  personalSongs,
}: {
  readonly personalSongs: readonly { readonly id: PieceId }[]
}): LibraryCatalog => ({
  collections: collections(),
  personalSongs: personalSongs.map((song) => song.id),
})
