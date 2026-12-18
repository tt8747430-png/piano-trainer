import {
  DEFAULT_FOLDER_LOOK,
  folderName,
  MOST_FOLDERS,
  folderId,
  type CollectionId,
  type FolderLook,
  type LibraryCatalog,
  type LibraryStore,
} from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function makeFolder(
  store: LibraryStore,
  catalog: LibraryCatalog,
  { name, look = DEFAULT_FOLDER_LOOK }: { name: string; look?: FolderLook },
  { songs = [], parent = null }: { songs?: readonly PieceId[]; parent?: CollectionId | null } = {},
): CollectionId | null {
  const kept = folderName(name)
  const { collections, placements, archive, nextFolder } = store.getState()
  const held =
    collections.length +
    placements.length +
    archive.reduce(
      (sum, entry) => sum + (entry.kind === 'folder' ? 1 + entry.subfolders.length : 0),
      0,
    )
  if (!kept || held >= MOST_FOLDERS) return null
  const id = folderId(nextFolder)
  edit.editLibrary(store, catalog, (layout) =>
    edit.addFolder(layout, { id, name: kept, look, parent, items: [] }, songs),
  )
  store.setState({ nextFolder: nextFolder + 1 })
  return id
}
