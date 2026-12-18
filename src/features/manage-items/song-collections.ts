import {
  libraryCatalog,
  savedCollectionItems,
  type CollectionSource,
  type LibraryState,
  type LibraryStore,
  type SongCollection,
} from '@/entities/library'
import { editableSongs, type Songs } from '@/entities/piece'
import { deleteFolder } from './delete-folder'
import { editFolder } from './edit-folder'
import { makeFolder } from './make-folder'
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
            entry.kind === 'folder'
              ? [entry.folder, ...entry.subfolders].flatMap((record) =>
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
      rename: (id, name) => edit(id, () => editFolder(store, catalog(), id, { name })),
      setLook: (id, look) => edit(id, () => editFolder(store, catalog(), id, { look })),
      remove: (id) => edit(id, () => deleteFolder(store, catalog(), id)),
      hold: (id, items) =>
        edit(id, () => moveTo(store, catalog(), { songs: items, folders: [] }, id)),
    },
    making: {
      create: ({ name, look, parent = null, items = [] }) =>
        makeFolder(store, catalog(), { name, ...(look ? { look } : {}) }, { songs: items, parent }),
    },
  }
}
