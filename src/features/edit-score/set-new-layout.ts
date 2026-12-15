import type { PieceLayout, PiecesState, PiecesStore } from '@/entities/piece'

export function setNewLayout(store: PiecesStore, layout: PieceLayout | undefined): void {
  store.setState((state) => {
    const next: { -readonly [K in keyof PiecesState]: PiecesState[K] } = { ...state }
    const { labelShifts: _own, ...shared } = layout ?? {}
    if (Object.keys(shared).length > 0) next.newLayout = shared
    else delete next.newLayout
    return next
  }, true)
}
