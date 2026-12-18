import type { ArrangedLibrary, Arrangement } from './arrangement'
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
