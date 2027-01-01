import { focusPiece, type ChartPiece, type FlowId } from '@/entities/piece'
import type { PlayerSearch } from './player-search'

export function movementSearch(
  piece: ChartPiece,
  tempo: number | undefined,
  id: FlowId,
): Partial<PlayerSearch> {
  const next = focusPiece(piece, id).tempo
  const kept = tempo === undefined ? undefined : Math.round((next * tempo) / piece.tempo)
  return {
    flow: id,
    bar: undefined,
    loop: undefined,
    turns: undefined,
    tempo: kept === next ? undefined : kept,
  }
}
