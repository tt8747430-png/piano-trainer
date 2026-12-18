import { useMemo } from 'react'
import {
  shelfOf,
  type ArrangedLibrary,
  type Arrangement,
  type PracticeCollection,
  type PracticeShelf,
} from './arrangement'
import { usePracticeLibrary } from './context'
import type { PracticeLibraryState } from './store'
import type { PracticeKind } from './types'

export const selectFavouritesOf =
  (kind: PracticeKind) =>
  (state: PracticeLibraryState): readonly string[] =>
    state.favourites[kind]

export const selectIsFavouriteOf =
  (kind: PracticeKind, id: string) =>
  (state: PracticeLibraryState): boolean =>
    state.favourites[kind].includes(id)

export const selectArrangement =
  (library: ArrangedLibrary) =>
  (state: PracticeLibraryState): Arrangement =>
    state.arrangements[library]

export const selectRecent =
  (library: ArrangedLibrary) =>
  (state: PracticeLibraryState): readonly string[] =>
    state.recent[library]

const selectCollections = (state: PracticeLibraryState): readonly PracticeCollection[] =>
  state.collections

export function usePracticeShelf(library: ArrangedLibrary): PracticeShelf {
  const arrangement = usePracticeLibrary(selectArrangement(library))
  const collections = usePracticeLibrary(selectCollections)
  return useMemo(
    () => shelfOf(library, arrangement, collections),
    [arrangement, collections, library],
  )
}
