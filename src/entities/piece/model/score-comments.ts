import { isRecord } from '@/shared/lib'
import { isStaffId, type StaffId } from '@/shared/lib/notation'

export const COMMENT_TEXT_MAX = 2000

export interface CommentReply {
  readonly text: string
  readonly created: number
}

export interface ScoreComment {
  readonly id: string
  readonly at: number
  readonly staff: StaffId
  readonly text: string
  readonly created: number
  readonly replies: readonly CommentReply[]
}

const textOf = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' && value.length <= COMMENT_TEXT_MAX
    ? value
    : null

const timeOf = (value: unknown): number | null =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null

function replyOf(saved: unknown): CommentReply | null {
  if (!isRecord(saved)) return null
  const text = textOf(saved.text)
  const created = timeOf(saved.created)
  return text !== null && created !== null ? { text, created } : null
}

export function scoreCommentOf(saved: unknown): ScoreComment | null {
  if (!isRecord(saved)) return null
  const { id, staff } = saved
  const at = timeOf(saved.at)
  const text = textOf(saved.text)
  const created = timeOf(saved.created)
  if (typeof id !== 'string' || id === '' || at === null || !isStaffId(staff)) return null
  if (text === null || created === null) return null
  const replies = Array.isArray(saved.replies)
    ? saved.replies.flatMap((each) => replyOf(each) ?? [])
    : []
  return { id, at, staff, text, created, replies }
}

export const commentsInOrder = (comments: readonly ScoreComment[]): readonly ScoreComment[] =>
  comments.toSorted(
    (a, b) => a.at - b.at || a.staff.localeCompare(b.staff) || a.created - b.created,
  )
