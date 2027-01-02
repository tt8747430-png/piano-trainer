import {
  libraryCatalog,
  savedCollectionItems,
  type CollectionSource,
  type LibraryState,
  type LibraryStore,
  type SongCollection,
} from '@/entities/library'
import { editableSongs, type Songs } from '@/entities/piece'
import { deletePlaylist } from './delete-playlist'
import { editPlaylist } from './edit-playlist'
import { makePlaylist } from './make-playlist'
import { moveTo } from './move-to'

export function songCollectionSource(store: LibraryStore, songs: Songs): CollectionSource<'songs'> {
  const catalog = () => libraryCatalog(editableSongs(songs))
  let read:
    | {
        collections: LibraryState['collections']
        archive: LibraryState['archive']
        all: readonly SongCollection[]
      }
    | undefined
  const saved = (): readonly SongCollection[] => {
    const { collections, archive } = store.getState()
    if (read?.collections !== collections || read.archive !== archive)
      read = {
        collections,
        archive,
        all: [
          ...collections,
          ...archive.flatMap((entry) =>
            entry.kind === 'playlist'
              ? [entry.playlist, ...entry.subplaylists].flatMap((record) =>
                  'name' in record ? [record] : [],
                )
              : [],
          ),
        ],
      }
    return read.all
  }
  const held = (id: string) => saved().some((each) => each.id === id)
  const edit = (id: string, change: () => void) => {
    if (!held(id)) return false
    change()
    return true
  }
  return {
    items: savedCollectionItems(saved),
    subscribe: (listener) => store.subscribe(listener),
    editing: {
      rename: (id, name) => edit(id, () => editPlaylist(store, catalog(), id, { name })),
      setLook: (id, look) => edit(id, () => editPlaylist(store, catalog(), id, { look })),
      remove: (id) => edit(id, () => deletePlaylist(store, catalog(), id)),
      hold: (id, items) => {
        const live = store.getState().collections.some((each) => each.id === id)
        if (live) moveTo(store, catalog(), { songs: items, playlists: [] }, id)
        return live
      },
    },
    making: {
      create: ({ name, look, parent = null, items = [] }) =>
        makePlaylist(
          store,
          catalog(),
          { name, ...(look ? { look } : {}) },
          { songs: items, parent },
        ),
    },
  }
}
