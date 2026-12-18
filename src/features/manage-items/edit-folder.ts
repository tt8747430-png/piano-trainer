import {
  folderName,
  type CollectionId,
  type FolderLook,
  type LibraryCatalog,
  type LibraryStore,
} from '@/entities/library'
import * as edit from './model/layout-edits'

export function editFolder(
  store: LibraryStore,
  catalog: LibraryCatalog,
  id: CollectionId,
  change: { readonly name?: string; readonly look?: FolderLook },
): void {
  const name = change.name === undefined ? null : folderName(change.name)
  edit.editLibrary(store, catalog, (layout) =>
    edit.changeFolder(layout, id, (folder) => ({
      ...folder,
      look: change.look ?? folder.look,
      name: name ?? folder.name,
    })),
  )
}
