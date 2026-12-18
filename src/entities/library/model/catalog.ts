import { songCollections, type Entry } from '@/entities/piece/@x/library'
import type { LibraryCatalog } from './arrangement'
import { DEFAULT_FOLDER_LOOK } from './types'

const collections = (): LibraryCatalog['collections'] =>
  songCollections().map(({ id, look, entries }) => ({
    id,
    look: look ?? DEFAULT_FOLDER_LOOK,
    songs: entries.map((entry) => entry.id),
  }))

export const libraryCatalog = (keptSongs: readonly Pick<Entry, 'id'>[]): LibraryCatalog => ({
  collections: collections(),
  keptSongs: keptSongs.map((song) => song.id),
})
