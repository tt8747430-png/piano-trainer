import type { OwnPattern, OwnPatternId, PatternRef } from './own'
import type { PatternsState } from './store'
import type { PatternId } from './types'

export const selectIsFavourite =
  (ref: PatternRef) =>
  (state: PatternsState): boolean =>
    state.favourites.includes(ref)

export const selectIsHidden =
  (id: PatternId) =>
  (state: PatternsState): boolean =>
    state.hidden.includes(id)

export const selectOwnPattern =
  (id: OwnPatternId) =>
  (state: PatternsState): OwnPattern | undefined =>
    state.own.find((pattern) => pattern.id === id)

export const selectFavourites = (state: PatternsState) => state.favourites
export const selectHidden = (state: PatternsState) => state.hidden
