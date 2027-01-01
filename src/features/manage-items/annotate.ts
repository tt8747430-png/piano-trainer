import type { ScoreAnnotation } from '@piano/music/notation'
import { samePlace, type PiecesStore } from '@/entities/piece'

export function setAnnotation(store: PiecesStore, pieceId: string, mark: ScoreAnnotation): void {
  store.setState((state) => {
    const kept = (state.annotations[pieceId] ?? []).filter((each) => !samePlace(each, mark))
    return { annotations: { ...state.annotations, [pieceId]: [...kept, mark] } }
  })
}

export function clearAnnotations(
  store: PiecesStore,
  pieceId: string,
  at: number,
  staff: ScoreAnnotation['staff'],
): () => void {
  const here = (each: ScoreAnnotation) => each.at === at && each.staff === staff
  const cleared = (store.getState().annotations[pieceId] ?? []).filter(here)
  store.setState((state) => {
    const kept = (state.annotations[pieceId] ?? []).filter((each) => !here(each))
    const { [pieceId]: _gone, ...others } = state.annotations
    return { annotations: kept.length > 0 ? { ...others, [pieceId]: kept } : others }
  })
  return () => {
    const since = store.getState().annotations[pieceId] ?? []
    for (const mark of cleared)
      if (!since.some((each) => samePlace(each, mark))) setAnnotation(store, pieceId, mark)
  }
}
