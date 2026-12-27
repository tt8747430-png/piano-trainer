import type { CoverLook } from '@piano/ui/music'
import { songCollections, type Entry } from '@/entities/piece/@x/library'
import type { LibraryCatalog } from './arrangement'
import type { Collection } from './collection'
import { DEFAULT_PLAYLIST_LOOK } from './types'

export interface CatalogSongCollection extends Collection<'songs'> {
  readonly look: CoverLook
}

let held:
  | { from: ReturnType<typeof songCollections>; collections: readonly CatalogSongCollection[] }
  | undefined

export function catalogSongCollections(): readonly CatalogSongCollection[] {
  const from = songCollections()
  if (held?.from !== from)
    held = {
      from,
      collections: from.map(({ id, name, look, entries }) => ({
        id,
        kind: 'songs',
        name,
        look: look ?? DEFAULT_PLAYLIST_LOOK,
        parent: null,
        items: entries.map((entry) => entry.id),
      })),
    }
  return held.collections
}

export const libraryCatalog = (keptSongs: readonly Pick<Entry, 'id'>[]): LibraryCatalog => ({
  collections: catalogSongCollections(),
  keptSongs: keptSongs.map((song) => song.id),
})
