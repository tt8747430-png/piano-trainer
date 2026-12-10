import type { LiveTempo, PieceId, PiecesState, PiecesStore } from '@/entities/piece'

function withLive(state: PiecesState, pieceId: PieceId, live: LiveTempo | null): PiecesState {
  const { [pieceId]: _was, ...others } = state.liveTempo ?? {}
  const liveTempo = live ? { ...others, [pieceId]: live } : others
  const { liveTempo: _old, ...rest } = state
  return Object.keys(liveTempo).length > 0 ? { ...rest, liveTempo } : rest
}

export function setLiveTempo(store: PiecesStore, pieceId: PieceId, live: LiveTempo | null): void {
  store.setState((state) => withLive(state, pieceId, live), true)
}

export function switchLiveTempo(store: PiecesStore, pieceId: PieceId, on: boolean): void {
  const live = store.getState().liveTempo?.[pieceId]
  if (live) setLiveTempo(store, pieceId, { ...live, on })
}
