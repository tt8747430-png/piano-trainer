import { samePlace, type Annotation, type PiecesStore } from '@/entities/piece'

export function setAnnotation(store: PiecesStore, pieceId: string, mark: Annotation): void {
  store.setState((state) => {
    const kept = (state.annotations[pieceId] ?? []).filter((each) => !samePlace(each, mark))
    return { annotations: { ...state.annotations, [pieceId]: [...kept, mark] } }
  })
}

export function clearAnnotations(
  store: PiecesStore,
  pieceId: string,
  at: number,
  staff: Annotation['staff'],
): void {
  store.setState((state) => {
    const kept = (state.annotations[pieceId] ?? []).filter(
      (each) => each.at !== at || each.staff !== staff,
    )
    const { [pieceId]: _gone, ...others } = state.annotations
    return { annotations: kept.length > 0 ? { ...others, [pieceId]: kept } : others }
  })
}
