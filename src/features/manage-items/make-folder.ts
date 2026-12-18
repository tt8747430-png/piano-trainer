import {
  folderName,
  MOST_FOLDERS,
  personalCollectionId,
  type CollectionId,
  type FolderLook,
  type LibraryCatalog,
  type LibraryStore,
  type PersonalCollectionId,
} from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function makeFolder(
  store: LibraryStore,
  catalog: LibraryCatalog,
  { name, picture, paint }: FolderLook & { name: string },
  { songs = [], parent = null }: { songs?: readonly PieceId[]; parent?: CollectionId | null } = {},
): PersonalCollectionId | null {
  const kept = folderName(name)
  const { collections, archive, nextFolder } = store.getState()
  const held =
    collections.length +
    archive.reduce(
      (sum, entry) => sum + (entry.kind === 'folder' ? 1 + entry.subfolders.length : 0),
      0,
    )
  if (!kept || held >= MOST_FOLDERS) return null
  const id = personalCollectionId(nextFolder)
  edit.editLibrary(store, catalog, (layout) =>
    edit.addFolder(
      layout,
      {
        id,
        kind: 'songs',
        name: kept,
        look: { picture, paint },
        parent,
        builtIn: false,
        items: [],
      },
      songs,
    ),
  )
  store.setState({ nextFolder: nextFolder + 1 })
  return id
}
