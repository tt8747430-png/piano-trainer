import type { PieceId } from '@/entities/piece/@x/take'
import type { TakesState } from './store'
import { NOTES_ROOM, type Take, type TakeId } from './types'

export const selectTakesOf = (state: TakesState, pieceId: PieceId): Take[] =>
  state.takes.filter((take) => take.pieceId === pieceId).reverse()

export const selectTake = (state: TakesState, id: TakeId): Take | undefined =>
  state.takes.find((take) => take.id === id)

export const selectRoomLeft = (state: TakesState): number =>
  Math.max(0, NOTES_ROOM - state.takes.reduce((sum, take) => sum + take.notes.length, 0))
