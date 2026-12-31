import { flowCasts, flowKey, type Draft, type PieceId, type PiecesStore } from '@/entities/piece'
import { placesMoved } from '@/features/edit-score'
import { besideOf, movedBeside, withBeside, type Beside } from '@/features/manage-items'

const sameMarks = (one: Beside, other: Beside): boolean =>
  [...one].every(([song, marks]) => {
    const others = other.get(song)
    return (
      marks.comments === others?.comments &&
      marks.annotations === others?.annotations &&
      marks.live === others?.live
    )
  })

const commentsOnly = (now: Beside, next: Beside): Beside =>
  new Map([...now].map(([song, marks]) => [song, { ...marks, comments: next.get(song)?.comments }]))

export function marksFollow(pieces: PiecesStore, songId: PieceId, shownInPlayer: boolean) {
  const left = new WeakMap<Draft, Beside>()
  let written: Beside | null = null
  return (draft: Draft, was: Draft): void => {
    const flows = [...new Set([was, draft].flatMap((each) => flowCasts(each).map(({ id }) => id)))]
    const songs = new Map(flows.map((flow) => [flowKey(songId, flow), flow]))
    const keys = [...songs.keys()]
    const now = besideOf(pieces.getState(), keys)
    const back = left.get(draft)
    left.set(was, now)
    const move = placesMoved(was, draft, back !== undefined)
    if (!move) {
      written = now
      return
    }
    const next =
      back && written && sameMarks(now, written)
        ? new Map(keys.map((key) => [key, back.get(key) ?? {}]))
        : movedBeside(now, keys, ({ song, at, staff }) => {
            const { flow, ...to } = move({ flow: songs.get(song) ?? '', at, staff })
            return { ...to, song: flowKey(songId, flow) }
          })
    const kept = shownInPlayer ? next : commentsOnly(now, next)
    if (!sameMarks(now, kept)) pieces.setState((state) => withBeside(state, kept), true)
    written = besideOf(pieces.getState(), keys)
  }
}
