import type { PersonalPatternsState } from './personal/store'
import type { PatternId } from './types'

export const selectIsHidden =
  (id: PatternId) =>
  (state: PersonalPatternsState): boolean =>
    state.hidden.includes(id)

export const selectFavourites = (state: PersonalPatternsState) => state.favourites
export const selectHidden = (state: PersonalPatternsState) => state.hidden
