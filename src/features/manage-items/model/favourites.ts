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

export interface ShownFavourites<T> extends Favourites<T> {
  readonly list: readonly T[]
}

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
  return { ...songFavourites(store), list: useLibrary(selectFavourites) }
}

export function usePracticeFavourites(kind: PracticeKind): ShownFavourites<string> {
  const store = usePracticeLibraryStoreApi()
  return { ...practiceFavourites(store, kind), list: usePracticeLibrary(selectFavouritesOf(kind)) }
}

export function usePatternFavourites(): ShownFavourites<string> {
  const store = usePatternsStateApi()
  return { ...patternFavourites(store), list: usePatternsState(selectPatternFavourites) }
}
