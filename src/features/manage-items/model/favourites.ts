import {
  MOST_PIECES,
  selectFavourites,
  useLibrary,
  useLibraryStoreApi,
  type LibraryStore,
} from '@/entities/library'
import {
  selectFavourites as selectPatternFavourites,
  usePatternsState,
  usePatternsStateApi,
  type PersonalPatternsStore,
} from '@/entities/pattern'
import type { PieceId } from '@/entities/piece'
import {
  selectFavouritesOf,
  usePracticeLibrary,
  usePracticeLibraryStoreApi,
  type PracticeKind,
  type PracticeLibraryStore,
} from '@/entities/practice-library'
import { favouritesIn, type Favourites } from '@/shared/lib'

export interface ShownFavourite {
  readonly on: boolean
  readonly onToggle: () => void
}

export interface ShownFavourites<T> extends Favourites<T> {
  readonly list: readonly T[]
  readonly of: (id: T) => ShownFavourite
}

const shown = <T>(favourites: Favourites<T>, list: readonly T[]): ShownFavourites<T> => ({
  ...favourites,
  list,
  of: (id) => ({ on: list.includes(id), onToggle: () => favourites.toggle(id) }),
})

export const songFavourites = (store: LibraryStore): Favourites<PieceId> =>
  favouritesIn(
    () => store.getState().favourites,
    (favourites) => store.setState({ favourites }),
    MOST_PIECES,
  )

export const practiceFavourites = (
  store: PracticeLibraryStore,
  kind: PracticeKind,
): Favourites<string> =>
  favouritesIn(
    () => store.getState().favourites[kind],
    (list) => store.setState((state) => ({ favourites: { ...state.favourites, [kind]: list } })),
  )

export const patternFavourites = (store: PersonalPatternsStore): Favourites<string> =>
  favouritesIn(
    () => store.getState().favourites,
    (favourites) => store.setState({ favourites }),
  )

export function useSongFavourites(): ShownFavourites<PieceId> {
  const store = useLibraryStoreApi()
  return shown(songFavourites(store), useLibrary(selectFavourites))
}

export function usePracticeFavourites(kind: PracticeKind): ShownFavourites<string> {
  const store = usePracticeLibraryStoreApi()
  return shown(practiceFavourites(store, kind), usePracticeLibrary(selectFavouritesOf(kind)))
}

export function usePatternFavourites(): ShownFavourites<string> {
  const store = usePatternsStateApi()
  return shown(patternFavourites(store), usePatternsState(selectPatternFavourites))
}
