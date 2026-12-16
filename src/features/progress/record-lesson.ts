import type { PieceId } from '@/entities/piece'
import {
  barsLessonKey,
  chordLessonKey,
  selectLessonDone,
  withHold,
  withLesson,
  type LessonKey,
  type PlayedBars,
  type ProgressStore,
} from '@/entities/progress'

function recordLesson(store: ProgressStore, key: LessonKey, now: Date): void {
  if (selectLessonDone(key)(store.getState())) return
  store.setState((state) => withLesson(state, key, now.toISOString()))
}

export function recordPass(store: ProgressStore, pieceId: PieceId, bars: PlayedBars, now: Date) {
  recordLesson(store, barsLessonKey(pieceId, bars), now)
}

export function recordHold(store: ProgressStore, pieceId: PieceId, symbol: string, now: Date) {
  store.setState((state) => withHold(state, chordLessonKey(pieceId, symbol), now.toISOString()))
}
