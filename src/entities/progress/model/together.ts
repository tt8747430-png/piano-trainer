import { sameValue } from '@/shared/lib'
import type { MergedSides } from '@/shared/lib/sync'
import { HANDS } from '@piano/music'
import { latestEvidence } from './mastery'
import type { SongPlay } from './songs'
import { readProgress } from './store'
import type { Answer, ProgressState } from './types'

const DAY_SECONDS = 86_400

type Kept<V> = Readonly<Partial<Record<string, V>>>

const union = (one: readonly number[], other: readonly number[]): number[] =>
  [...new Set([...one, ...other])].sort((a, b) => a - b)

type Peak = (one: number, other: number, before?: number) => number

const bestOfBoth = (
  peak: Peak,
  one: SongPlay['best'],
  other: SongPlay['best'],
  before: SongPlay['best'] = {},
): SongPlay['best'] =>
  Object.fromEntries(
    HANDS.flatMap((hands) =>
      one[hands] === undefined && other[hands] === undefined
        ? []
        : [[hands, peak(one[hands] ?? 0, other[hands] ?? 0, before[hands])]],
    ),
  )

function answersOfBoth(one: readonly Answer[], other: readonly Answer[]): readonly Answer[] {
  const known = new Set(one.map(({ at }) => at))
  return latestEvidence(
    [...one, ...other.filter(({ at }) => !known.has(at))].toSorted((a, b) =>
      a.at.localeCompare(b.at),
    ),
  )
}

export function progressTogether(sides: MergedSides): MergedSides['merged'] {
  if (sameValue(sides.mine, sides.theirs)) return sides.merged
  const [merged, mine, theirs, base] = [
    readProgress(sides.merged),
    readProgress(sides.mine),
    readProgress(sides.theirs),
    readProgress(sides.base),
  ]
  const met = Object.keys(sides.base).length > 0
  const total = (one: number, other: number, before = 0): number =>
    met ? before + Math.max(0, one - before) + Math.max(0, other - before) : Math.max(one, other)
  const peak: Peak = (one, other, before = 0) => {
    const [low, high] = one < other ? [one, other] : [other, one]
    return met && low < before && high <= before ? low : high
  }
  const both = <V>(
    field: (state: ProgressState) => Kept<V>,
    join: (one: V, other: V, before: V | undefined, kept: V) => V,
  ) =>
    Object.fromEntries(
      Object.entries(field(merged)).flatMap(([key, kept]) => {
        if (kept === undefined) return []
        const [one, other] = [field(mine)[key], field(theirs)[key]]
        const onBoth = one !== undefined && other !== undefined
        return [[key, onBoth ? join(one, other, field(base)[key], kept) : kept] as const]
      }),
    )
  const joined: Partial<ProgressState> = {
    seconds: both(
      (state) => state.seconds,
      (one, other, before) => Math.min(DAY_SECONDS, total(one, other, before)),
    ),
    holds: both(
      (state) => state.holds,
      (one, other, before) => peak(one, other, before),
    ),
    read: both((state) => state.read, union),
    answers: both((state) => state.answers, answersOfBoth),
    trainers: both(
      (state) => state.trainers,
      (one, other, before, kept) => ({
        runs: total(one.runs, other.runs, before?.runs),
        last: kept.last,
        best: peak(one.best, other.best, before?.best),
        bestStreak: peak(one.bestStreak, other.bestStreak, before?.bestStreak),
        fastestClean: peak(one.fastestClean, other.fastestClean, before?.fastestClean),
      }),
    ),
    songs: both(
      (state) => state.songs,
      (one, other, before) => ({
        ...(Date.parse(one.last) >= Date.parse(other.last) ? one : other),
        played: union(one.played, other.played),
        times: total(one.times, other.times, before?.times),
        seconds: total(one.seconds, other.seconds, before?.seconds),
        best: bestOfBoth(peak, one.best, other.best, before?.best),
      }),
    ),
    bestTake: peak(mine.bestTake, theirs.bestTake, base.bestTake),
  }
  return { ...sides.merged, ...joined }
}
