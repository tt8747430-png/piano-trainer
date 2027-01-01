import type { LibraryState, LibraryStore, ShelfState } from '@/entities/library'

export interface ShelfChange {
  readonly before: ShelfState
  readonly after: ShelfState
  readonly undo: () => void
  readonly changes: (changed: () => void) => () => void
}

const shelfOf = ({
  collections,
  placements,
  playlistOrder,
  home,
  archive,
  trash,
}: LibraryState): ShelfState => ({
  collections,
  placements,
  playlistOrder,
  home,
  archive,
  trash,
})

const sameShelf = (one: ShelfState, other: ShelfState) =>
  one.collections === other.collections &&
  one.placements === other.placements &&
  one.playlistOrder === other.playlistOrder &&
  one.home === other.home &&
  one.archive === other.archive &&
  one.trash === other.trash

export function changeShelf(store: LibraryStore, change: () => void): ShelfChange {
  const before = shelfOf(store.getState())
  change()
  const after = shelfOf(store.getState())
  return {
    before,
    after,
    undo: () => store.setState(before),
    changes: (changed) =>
      store.subscribe((state) => {
        if (!sameShelf(after, state)) changed()
      }),
  }
}
