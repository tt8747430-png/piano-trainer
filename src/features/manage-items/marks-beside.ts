import type { LiveTempo, PieceId, PiecesState, ScoreComment } from '@/entities/piece'
import type { StaffId, ScoreAnnotation } from '@piano/music/notation'

interface MarksBeside {
  readonly comments?: readonly ScoreComment[] | undefined
  readonly annotations?: readonly ScoreAnnotation[] | undefined
  readonly live?: LiveTempo | undefined
}
export type Beside = ReadonlyMap<PieceId, MarksBeside>

interface Place {
  readonly song: PieceId
  readonly at: number
  readonly staff: StaffId
}
type Move = (place: Place) => Place & { readonly gone: boolean }

export const besideOf = (state: PiecesState, songs: readonly PieceId[]): Beside =>
  new Map(
    songs.map((song) => [
      song,
      {
        comments: state.comments?.[song],
        annotations: state.annotations[song],
        live: state.liveTempo?.[song],
      },
    ]),
  )

function replaced<Kept>(
  all: Readonly<Record<string, Kept>> | undefined,
  beside: Beside,
  read: (marks: MarksBeside) => Kept | undefined,
): Readonly<Record<string, Kept>> | undefined {
  const others = Object.entries(all ?? {}).filter(([song]) => !beside.has(song))
  const own = [...beside].flatMap(([song, marks]) => {
    const kept = read(marks)
    return kept === undefined ? [] : [[song, kept] as const]
  })
  return others.length + own.length === 0 ? undefined : Object.fromEntries([...others, ...own])
}

export function withBeside(state: PiecesState, beside: Beside): PiecesState {
  const { comments: _comments, liveTempo: _live, ...rest } = state
  const comments = replaced(state.comments, beside, (marks) => marks.comments)
  const liveTempo = replaced(state.liveTempo, beside, (marks) => marks.live)
  return {
    ...rest,
    annotations: replaced(state.annotations, beside, (marks) => marks.annotations) ?? {},
    ...(comments ? { comments } : {}),
    ...(liveTempo ? { liveTempo } : {}),
  }
}

const someOf = <Item>(items: readonly Item[]): readonly Item[] | undefined =>
  items.length > 0 ? items : undefined

export function movedBeside(beside: Beside, songs: readonly PieceId[], move: Move): Beside {
  const all = [...beside]
  const comments = all.flatMap(([song, marks]) =>
    (marks.comments ?? []).map((comment) => {
      const to = move({ song, at: comment.at, staff: comment.staff })
      return { song: to.song, mark: { ...comment, at: to.at, staff: to.staff } }
    }),
  )
  const annotations = all.flatMap(([song, marks]) =>
    (marks.annotations ?? []).flatMap((annotation) => {
      const to = move({ song, at: annotation.at, staff: annotation.staff })
      return to.gone ? [] : [{ song: to.song, mark: { ...annotation, at: to.at, staff: to.staff } }]
    }),
  )
  const beats = all.flatMap(([song, { live }]) =>
    (live?.beats ?? []).flatMap((beat) => {
      const from = move({ song, at: beat.tick, staff: 'treble' })
      const last = move({ song, at: beat.until - 1, staff: 'treble' })
      const until = last.gone ? last.at : last.at + 1
      return last.song === from.song && until > from.at
        ? [{ song: from.song, live, mark: { ...beat, tick: from.at, until } }]
        : []
    }),
  )
  const on = <Mark>(song: PieceId, marks: readonly { song: PieceId; mark: Mark }[]) =>
    someOf(marks.filter((each) => each.song === song).map(({ mark }) => mark))
  return new Map(
    songs.map((song) => {
      const live = beside.get(song)?.live ?? beats.find((each) => each.song === song)?.live
      const own = on(song, beats) ?? []
      return [
        song,
        {
          comments: on(song, comments),
          annotations: on(song, annotations),
          live: live && (own.length > 0 || live.options) ? { ...live, beats: own } : undefined,
        },
      ]
    }),
  )
}
