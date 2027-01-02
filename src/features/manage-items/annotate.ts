import type { ScoreAnnotation } from '@piano/music/notation'
import { samePlace, type PiecesStore } from '@/entities/piece'

const valueOf = (mark: ScoreAnnotation) => ('value' in mark ? mark.value : undefined)

export const sameAnnotation = (a: ScoreAnnotation, b: ScoreAnnotation): boolean =>
  samePlace(a, b) && valueOf(a) === valueOf(b)

function keep(
  store: PiecesStore,
  pieceId: string,
  keeps: (mark: ScoreAnnotation) => boolean,
  added: readonly ScoreAnnotation[] = [],
): void {
  store.setState((state) => {
    const { [pieceId]: marks = [], ...others } = state.annotations
    const kept = [...marks.filter(keeps), ...added]
    return { annotations: kept.length > 0 ? { ...others, [pieceId]: kept } : others }
  })
}

export const setAnnotation = (store: PiecesStore, pieceId: string, mark: ScoreAnnotation): void =>
  keep(store, pieceId, (each) => !samePlace(each, mark), [mark])

export function pressAnnotation(store: PiecesStore, pieceId: string, mark: ScoreAnnotation): void {
  const marks = store.getState().annotations[pieceId] ?? []
  if (mark.kind !== 'text' && marks.some((each) => sameAnnotation(each, mark)))
    keep(store, pieceId, (each) => !samePlace(each, mark))
  else setAnnotation(store, pieceId, mark)
}

export function clearAnnotations(
  store: PiecesStore,
  pieceId: string,
  at: number,
  staff: ScoreAnnotation['staff'],
): () => void {
  const here = (each: ScoreAnnotation) => each.at === at && each.staff === staff
  const cleared = (store.getState().annotations[pieceId] ?? []).filter(here)
  keep(store, pieceId, (each) => !here(each))
  return () => {
    const since = store.getState().annotations[pieceId] ?? []
    for (const mark of cleared)
      if (!since.some((each) => samePlace(each, mark))) setAnnotation(store, pieceId, mark)
  }
}
