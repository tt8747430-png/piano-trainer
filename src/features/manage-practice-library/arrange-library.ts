import {
  addFolder,
  arrangedName,
  libraryFolderId,
  type ArrangedLibrary,
  type Arrangement,
  type LibraryFolderId,
  type PracticeLibraryStore,
} from '@/entities/practice-library'

export function arrangeLibrary(
  store: PracticeLibraryStore,
  library: ArrangedLibrary,
  change: (arrangement: Arrangement) => Arrangement,
): void {
  store.setState((state) => ({
    arrangements: { ...state.arrangements, [library]: change(state.arrangements[library]) },
  }))
}

export function makeLibraryFolder(
  store: PracticeLibraryStore,
  library: ArrangedLibrary,
  name: string,
): LibraryFolderId | null {
  if (!arrangedName(name)) return null
  const id = libraryFolderId(store.getState().nextFolder)
  store.setState((state) => ({
    nextFolder: state.nextFolder + 1,
    arrangements: {
      ...state.arrangements,
      [library]: addFolder(state.arrangements[library], id, name),
    },
  }))
  return id
}
