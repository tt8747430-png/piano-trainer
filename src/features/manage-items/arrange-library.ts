import { personalCollectionId, type PersonalCollectionId } from '@/entities/library'
import {
  addFolder,
  arrangedName,
  shelfOf,
  type ArrangedLibrary,
  type PracticeLibraryStore,
  type PracticeShelf,
} from '@/entities/practice-library'

export function arrangeLibrary(
  store: PracticeLibraryStore,
  library: ArrangedLibrary,
  change: (shelf: PracticeShelf) => PracticeShelf,
): void {
  store.setState((state) => {
    const shelf = change(shelfOf(library, state.arrangements[library], state.collections))
    return {
      arrangements: { ...state.arrangements, [library]: shelf.arrangement },
      collections: [
        ...state.collections.filter((each) => each.kind !== library),
        ...shelf.collections,
      ],
    }
  })
}

export function makeLibraryFolder(
  store: PracticeLibraryStore,
  library: ArrangedLibrary,
  name: string,
): PersonalCollectionId | null {
  if (!arrangedName(name)) return null
  const id = personalCollectionId(store.getState().nextFolder)
  store.setState((state) => ({ nextFolder: state.nextFolder + 1 }))
  arrangeLibrary(store, library, (shelf) => addFolder(shelf, id, name))
  return id
}
