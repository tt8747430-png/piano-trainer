import type { PieceId } from '@/entities/piece/@x/progress'
import { isCount, isRecord } from '@/shared/lib'

export interface PlayedLoop {
  readonly first: number
  readonly last: number
}

export type PlayedLoops = Readonly<Partial<Record<PieceId, readonly PlayedLoop[]>>>

export const LOOPS_KEPT = 6
export const LOOPED_SONGS_KEPT = 100

const within = (inner: PlayedLoop, outer: PlayedLoop) =>
  inner.first >= outer.first && inner.last <= outer.last

const same = (one: PlayedLoop, other: PlayedLoop) =>
  one.first === other.first && one.last === other.last

export function withLoop(
  loops: PlayedLoops,
  pieceId: PieceId,
  loop: PlayedLoop,
  grows: boolean,
): PlayedLoops {
  const before = loops[pieceId] ?? []
  const others = before.filter((each) => (grows ? !within(each, loop) : !same(each, loop)))
  const songs = Object.entries(loops)
    .filter(([id]) => id !== pieceId)
    .slice(-(LOOPED_SONGS_KEPT - 1))
  return {
    ...Object.fromEntries(songs),
    [pieceId]: [{ first: loop.first, last: loop.last }, ...others].slice(0, LOOPS_KEPT),
  }
}

export function playedLoops(value: unknown): readonly PlayedLoop[] | undefined {
  if (!Array.isArray(value)) return undefined
  const loops = value.flatMap((each): PlayedLoop[] => {
    if (!isRecord(each)) return []
    const { first, last } = each
    return isCount(first) && isCount(last) && first <= last ? [{ first, last }] : []
  })
  return loops.length > 0 ? loops.slice(0, LOOPS_KEPT) : undefined
}
