import type { PieceId, PiecesStore } from '@/entities/piece'

export function resetVersion(store: PiecesStore, id: PieceId): void {
  store.setState((state) => ({
    versions: Object.fromEntries(Object.entries(state.versions).filter(([kept]) => kept !== id)),
  }))
}
