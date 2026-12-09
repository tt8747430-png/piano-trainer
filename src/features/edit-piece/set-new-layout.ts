import type { PieceLayout, PiecesState, PiecesStore } from '@/entities/piece'

export function setNewLayout(store: PiecesStore, layout: PieceLayout | undefined): void {
  store.setState((state) => {
    const next: { -readonly [K in keyof PiecesState]: PiecesState[K] } = { ...state }
    if (layout && Object.keys(layout).length > 0) next.newLayout = layout
    else delete next.newLayout
    return next
  }, true)
}
