import {
  madeCollectionId,
  savedCollectionItems,
  type CollectionSource,
} from '@/entities/library/@x/practice-library'
import {
  arrangedName,
  holdItems,
  renameFolder,
  shelfOf,
  withFolder,
  withoutFolder,
  type ArrangedLibrary,
  type PracticeCollection,
  type PracticeShelf,
} from './arrangement'
import type { PracticeLibraryStore } from './store'

export function shelve(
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

export function practiceCollectionSource<K extends ArrangedLibrary>(
  store: PracticeLibraryStore,
  library: K,
): CollectionSource<K> {
  let held:
    { all: readonly PracticeCollection[]; mine: readonly PracticeCollection<K>[] } | undefined
  const saved = (): readonly PracticeCollection<K>[] => {
    const all = store.getState().collections
    if (held?.all !== all)
      held = {
        all,
        mine: all.flatMap((each) => (each.kind === library ? [{ ...each, kind: library }] : [])),
      }
    return held.mine
  }
  const holds = (id: string) => saved().some((each) => each.id === id)
  const edit = (id: string, change: (shelf: PracticeShelf, id: string) => PracticeShelf) => {
    if (!holds(id)) return false
    shelve(store, library, (shelf) => change(shelf, id))
    return true
  }
  return {
    items: savedCollectionItems(saved),
    subscribe: (listener) => store.subscribe(listener),
    editing: {
      rename: (id, name) => edit(id, (shelf, folder) => renameFolder(shelf, folder, name)),
      setLook: () => false,
      remove: (id) => edit(id, withoutFolder),
      hold: (id, items) => edit(id, (shelf, folder) => holdItems(shelf, folder, items)),
    },
    making: {
      create: ({ name, items = [] }) => {
        if (!arrangedName(name)) return null
        const id = madeCollectionId(store.getState().nextFolder)
        store.setState((state) => ({ nextFolder: state.nextFolder + 1 }))
        shelve(store, library, (shelf) => withFolder(shelf, id, name, items))
        return id
      },
    },
  }
}
