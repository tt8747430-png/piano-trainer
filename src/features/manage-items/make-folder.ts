import {
  folderName,
  MOST_FOLDERS,
  personalFolderId,
  type FolderId,
  type FolderLook,
  type LibraryCatalog,
  type LibraryStore,
  type PersonalFolderId,
} from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import * as edit from './model/layout-edits'

export function makeFolder(
  store: LibraryStore,
  catalog: LibraryCatalog,
  { name, picture, paint }: FolderLook & { name: string },
  { songs = [], parent = null }: { songs?: readonly PieceId[]; parent?: FolderId | null } = {},
): PersonalFolderId | null {
  const kept = folderName(name)
  const { folders, archive, nextFolder } = store.getState()
  const held =
    folders.length +
    archive.reduce(
      (sum, entry) => sum + (entry.kind === 'folder' ? 1 + entry.subfolders.length : 0),
      0,
    )
  if (!kept || held >= MOST_FOLDERS) return null
  const id = personalFolderId(nextFolder)
  edit.editLibrary(store, catalog, (layout) =>
    edit.addFolder(
      layout,
      { id, parent, name: kept, picture, paint, builtIn: false, songs: [] },
      songs,
    ),
  )
  store.setState({ nextFolder: nextFolder + 1 })
  return id
}
