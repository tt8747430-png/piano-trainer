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
  { name, picture, paint }: FolderLook & { name: string | undefined },
): void {
  const kept = name === undefined ? undefined : folderName(name)
  edit.editLibrary(store, catalog, (layout) =>
    edit.changeFolder(layout, id, (folder) => ({
      ...folder,
      look: { picture, paint },
      name: kept ?? folder.name,
    })),
  )
}
