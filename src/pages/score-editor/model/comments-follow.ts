import { flowCasts, flowKey, type Draft, type PieceId, type PiecesStore } from '@/entities/piece'
import { createPlacesBeside } from '@/features/edit-score'
import { moveComments } from '@/features/manage-items'

export function commentsFollow(pieces: PiecesStore, songId: PieceId) {
  const follow = createPlacesBeside()
  return (draft: Draft, was: Draft): void => {
    const { comments = {} } = pieces.getState()
    const places = new Map(
      flowCasts(was).flatMap(({ id: flow }) =>
        (comments[flowKey(songId, flow)] ?? []).map(
          ({ id, at, staff }) => [id, { flow, at, staff }] as const,
        ),
      ),
    )
    const next = follow(was, draft, places)
    if (next === places || places.size === 0) return
    moveComments(
      pieces,
      new Map(
        [...next].map(([id, { flow, at, staff }]) => [
          id,
          { song: flowKey(songId, flow), at, staff },
        ]),
      ),
    )
  }
}
