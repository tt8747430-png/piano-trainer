import type { PieceId } from '@/entities/piece/@x/progress'

export type LessonKey = ChordLessonKey | `${PieceId}:bars:${number}-${number}`

export type ChordLessonKey = `${PieceId}:chord:${string}`

export const CHORD_HOLDS = 3

export interface PlayedBars {
  readonly first: number
  readonly last: number
}

export const chordLessonKey = (pieceId: PieceId, symbol: string): ChordLessonKey =>
  `${pieceId}:chord:${symbol}`

export const barsLessonKey = (pieceId: PieceId, { first, last }: PlayedBars): LessonKey =>
  `${pieceId}:bars:${first + 1}-${last + 1}`

const KEY_MAX = 100

const KEY = /^[^:\s]+:(?:chord:\S.*|bars:([1-9]\d*)-([1-9]\d*))$/

export function isLessonKey(key: string): key is LessonKey {
  const match = key.length <= KEY_MAX ? KEY.exec(key) : null
  if (!match) return false
  const [, first, last] = match
  return first === undefined || Number(first) <= Number(last)
}

export const isChordLessonKey = (key: string): key is ChordLessonKey =>
  isLessonKey(key) && key.includes(':chord:')

const LESSONS_KEPT = 2000

type Lessons = Readonly<Partial<Record<LessonKey, string>>>

export function keptLessons(lessons: Lessons): Lessons {
  const entries = Object.entries(lessons).flatMap(([key, at]) =>
    at === undefined ? [] : [[key, at] as const],
  )
  if (entries.length <= LESSONS_KEPT) return lessons
  const latest = entries
    .toSorted(([, a], [, b]) => Date.parse(b) - Date.parse(a))
    .slice(0, LESSONS_KEPT)
  return Object.fromEntries(latest)
}

type Holds = Readonly<Partial<Record<ChordLessonKey, number>>>

export function keptHolds(holds: Holds): Holds {
  const entries = Object.entries(holds)
  return entries.length <= LESSONS_KEPT ? holds : Object.fromEntries(entries.slice(-LESSONS_KEPT))
}
