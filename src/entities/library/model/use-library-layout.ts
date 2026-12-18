import { useMemo } from 'react'
import { useEditableSongs } from '@/entities/piece/@x/library'
import { arrangeLibrary, type LibraryLayout } from './arrangement'
import { libraryCatalog } from './catalog'
import { useLibrary } from './context'
import type { LibraryState } from './store'

const selectCollections = (state: LibraryState) => state.collections
const selectPlacements = (state: LibraryState) => state.placements
const selectFolderOrder = (state: LibraryState) => state.folderOrder
const selectHome = (state: LibraryState) => state.home
const selectArchive = (state: LibraryState) => state.archive
const selectTrash = (state: LibraryState) => state.trash

export function useLibraryLayout(): LibraryLayout {
  const collections = useLibrary(selectCollections)
  const placements = useLibrary(selectPlacements)
  const folderOrder = useLibrary(selectFolderOrder)
  const home = useLibrary(selectHome)
  const archive = useLibrary(selectArchive)
  const trash = useLibrary(selectTrash)
  const kept = useEditableSongs()
  return useMemo(
    () =>
      arrangeLibrary(
        { collections, placements, folderOrder, home, archive, trash },
        libraryCatalog(kept),
      ),
    [collections, placements, folderOrder, home, archive, trash, kept],
  )
}
