import type { PersonalPatternsState } from './personal/store'
import type { PatternId } from './types'

export const selectIsFavourite =
  (id: string) =>
  (state: PersonalPatternsState): boolean =>
    state.favourites.includes(id)

export const selectIsHidden =
  (id: PatternId) =>
  (state: PersonalPatternsState): boolean =>
    state.hidden.includes(id)

export const selectFavourites = (state: PersonalPatternsState) => state.favourites
export const selectHidden = (state: PersonalPatternsState) => state.hidden
