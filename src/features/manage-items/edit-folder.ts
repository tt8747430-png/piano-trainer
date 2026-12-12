import {
  folderName,
  type FolderId,
  type FolderLook,
  type LibraryCatalog,
  type LibraryStore,
} from '@/entities/library'
import * as edit from './model/layout-edits'

export function editFolder(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: FolderId,
  { name, picture, paint }: FolderLook & { name: string | undefined },
): void {
  const kept = name === undefined ? undefined : folderName(name)
  edit.editLibrary(store, catalog, (layout) =>
    edit.changeFolder(layout, id, ({ name: was, ...folder }) => {
      const named = kept === null ? was : kept
      const next = named ?? (folder.builtIn ? undefined : was)
      return { ...folder, picture, paint, ...(next ? { name: next } : {}) }
    }),
  )
}
