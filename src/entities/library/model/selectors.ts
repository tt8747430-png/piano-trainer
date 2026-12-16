import type { PieceId } from '@/entities/piece/@x/library'
import type { LibraryState } from './store'

export const selectFavourites = (state: LibraryState) => state.favourites
export const selectSort = (state: LibraryState) => state.sort
export const selectDirection = (state: LibraryState) => state.direction

export const selectIsFavourite =
  (id: PieceId) =>
  (state: LibraryState): boolean =>
    state.favourites.includes(id)
