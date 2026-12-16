import type { PieceId } from '@/entities/piece/@x/diagram-inversion'
import type { ChosenInversions } from './chosen'
import type { DiagramInversionsState } from './store'

const NONE: ChosenInversions = {}

export const selectChosenInversions =
  (pieceId: PieceId) =>
  (state: DiagramInversionsState): ChosenInversions =>
    state.pieces[pieceId] ?? NONE
