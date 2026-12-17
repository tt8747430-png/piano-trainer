import type { NewLayout, PiecesState, PiecesStore } from '@/entities/piece'

export function setNewLayout(store: PiecesStore, layout: NewLayout | undefined): void {
  store.setState((state) => {
    const next: { -readonly [K in keyof PiecesState]: PiecesState[K] } = { ...state }
    const { labelShifts: _own, ...format } = layout?.format ?? {}
    const notation = layout?.notation ?? {}
    const shared = {
      ...(Object.keys(format).length > 0 ? { format } : {}),
      ...(Object.keys(notation).length > 0 ? { notation } : {}),
    }
    if (Object.keys(shared).length > 0) next.newLayout = shared
    else delete next.newLayout
    return next
  }, true)
}
