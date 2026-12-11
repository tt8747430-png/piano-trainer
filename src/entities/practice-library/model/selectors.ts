import type { ArrangedLibrary, Arrangement } from './arrangement'
import type { PracticeLibraryState } from './store'
import type { OwnProgression, OwnProgressionId, PracticeKind } from './types'

export const selectFavouritesOf =
  (kind: PracticeKind) =>
  (state: PracticeLibraryState): readonly string[] =>
    state.favourites[kind]

export const selectIsFavouriteOf =
  (kind: PracticeKind, id: string) =>
  (state: PracticeLibraryState): boolean =>
    state.favourites[kind].includes(id)

export const selectOwnProgressions = (state: PracticeLibraryState): readonly OwnProgression[] =>
  state.progressions

export const selectOwnProgression =
  (id: OwnProgressionId) =>
  (state: PracticeLibraryState): OwnProgression | undefined =>
    state.progressions.find((progression) => progression.id === id)

export const selectArrangement =
  (library: ArrangedLibrary) =>
  (state: PracticeLibraryState): Arrangement =>
    state.arrangements[library]

export const selectRecent =
  (library: ArrangedLibrary) =>
  (state: PracticeLibraryState): readonly string[] =>
    state.recent[library]
