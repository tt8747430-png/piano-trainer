import type {
  CommentReply,
  PieceId,
  PiecesState,
  PiecesStore,
  ScoreComment,
} from '@/entities/piece'
import type { StaffId } from '@piano/music/notation'

function withComments(
  state: PiecesState,
  pieceId: PieceId,
  change: (comments: readonly ScoreComment[]) => readonly ScoreComment[],
): PiecesState {
  const { [pieceId]: was = [], ...others } = state.comments ?? {}
  const next = change(was)
  const comments = next.length > 0 ? { ...others, [pieceId]: next } : others
  const { comments: _old, ...rest } = state
  return Object.keys(comments).length > 0 ? { ...rest, comments } : rest
}

const change = (
  store: PiecesStore,
  pieceId: PieceId,
  edit: (comments: readonly ScoreComment[]) => readonly ScoreComment[],
) => store.setState((state) => withComments(state, pieceId, edit), true)

export function createComment(
  store: PiecesStore,
  pieceId: PieceId,
  place: { readonly at: number; readonly staff: StaffId },
  text: string,
  now: number = Date.now(),
): string {
  const id = `c-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  change(store, pieceId, (comments) => [
    ...comments,
    { id, at: place.at, staff: place.staff, text, created: now, replies: [] },
  ])
  return id
}

export function editComment(store: PiecesStore, pieceId: PieceId, id: string, text: string): void {
  change(store, pieceId, (comments) =>
    comments.map((comment) => (comment.id === id ? { ...comment, text } : comment)),
  )
}

export function replyToComment(
  store: PiecesStore,
  pieceId: PieceId,
  id: string,
  text: string,
  now: number = Date.now(),
): void {
  const reply: CommentReply = { text, created: now }
  change(store, pieceId, (comments) =>
    comments.map((comment) =>
      comment.id === id ? { ...comment, replies: [...comment.replies, reply] } : comment,
    ),
  )
}

export function deleteComments(store: PiecesStore, pieceId: PieceId, ids: readonly string[]): void {
  change(store, pieceId, (comments) => comments.filter((comment) => !ids.includes(comment.id)))
}

export function moveComments(
  store: PiecesStore,
  pieceId: PieceId,
  places: ReadonlyMap<string, Pick<ScoreComment, 'at' | 'staff'>>,
): void {
  change(store, pieceId, (comments) =>
    comments.map((comment) => ({ ...comment, ...places.get(comment.id) })),
  )
}

export function restoreComments(
  store: PiecesStore,
  pieceId: PieceId,
  removed: readonly ScoreComment[],
): void {
  change(store, pieceId, (comments) => [...comments, ...removed])
}
