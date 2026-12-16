import { useMemo } from 'react'
import { useRepertoire } from '@/entities/piece/@x/library'
import { arrangeLibrary, type LibraryLayout } from './arrangement'
import { libraryCatalog } from './catalog'
import { useLibrary } from './context'
import type { LibraryState } from './store'

const selectFolders = (state: LibraryState) => state.folders
const selectHome = (state: LibraryState) => state.home
const selectArchive = (state: LibraryState) => state.archive
const selectTrash = (state: LibraryState) => state.trash

export function useLibraryLayout(): LibraryLayout {
  const folders = useLibrary(selectFolders)
  const home = useLibrary(selectHome)
  const archive = useLibrary(selectArchive)
  const trash = useLibrary(selectTrash)
  const repertoire = useRepertoire()
  return useMemo(
    () => arrangeLibrary({ folders, home, archive, trash }, libraryCatalog(repertoire)),
    [folders, home, archive, trash, repertoire],
  )
}
