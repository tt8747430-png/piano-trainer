import { movementKey, type Draft, type PieceId, type PiecesStore } from '@/entities/piece'
import { createPlacesBeside } from '@/features/edit-score'
import { moveComments } from '@/features/manage-items'

export function commentsFollow(pieces: PiecesStore, songId: PieceId) {
  const follow = createPlacesBeside()
  return (draft: Draft, was: Draft): void => {
    const key = movementKey(songId, draft)
    if (key !== movementKey(songId, was)) return
    const comments = pieces.getState().comments?.[key] ?? []
    const places = new Map(comments.map(({ id, at, staff }) => [id, { at, staff }]))
    const next = follow(was, draft, places)
    if (next !== places && comments.length > 0) moveComments(pieces, key, next)
  }
}
