import { isCount, isRecord } from '@/shared/lib'
import type { PieceId } from '@/entities/piece/@x/progress'
import { HANDS, type Hands } from '@/shared/lib/schedule'

export interface SongPlay {
  readonly played: readonly number[]
  readonly at: number
  readonly times: number
  readonly seconds: number
  readonly bars: number
  readonly pickup: boolean
  readonly last: string
  readonly best: Readonly<Partial<Record<Hands, number>>>
}

export const SONGS_KEPT = 100

const isScore = (value: unknown): value is number => isCount(value) && value <= 100

function bestOf(value: unknown): SongPlay['best'] {
  if (!isRecord(value)) return {}
  const saved = value
  return Object.fromEntries(
    HANDS.flatMap((hands) => {
      const score = saved[hands]
      return isScore(score) ? [[hands, score]] : []
    }),
  )
}

export function songPlay(value: unknown): SongPlay | undefined {
  if (!isRecord(value)) return undefined
  const { played, at, times, seconds, bars, pickup, last, best } = value
  if (!Array.isArray(played) || !isCount(at) || !isCount(times) || !isCount(bars)) return undefined
  if (typeof pickup !== 'boolean') return undefined
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return undefined
  if (typeof last !== 'string' || Number.isNaN(Date.parse(last))) return undefined
  const sorted = [...new Set(played.filter(isCount))].sort((a, b) => a - b)
  return { played: sorted, at, times, seconds, bars, pickup, last, best: bestOf(best) }
}

export interface SongStretch {
  readonly played: readonly number[]
  readonly at: number
  readonly started: boolean
  readonly seconds: number
  readonly bars: number
  readonly pickup: boolean
  readonly ended: string
}

export function withSongStretch(
  songs: Readonly<Partial<Record<PieceId, SongPlay>>>,
  pieceId: PieceId,
  stretch: SongStretch,
): Readonly<Partial<Record<PieceId, SongPlay>>> {
  const was = songs[pieceId]
  if (!was && !stretch.started && stretch.played.length === 0 && stretch.seconds <= 0) return songs
  const played = [...new Set([...(was?.played ?? []), ...stretch.played])].sort((a, b) => a - b)
  const next: SongPlay = {
    played,
    at: stretch.at,
    times: (was?.times ?? 0) + (stretch.started ? 1 : 0),
    seconds: (was?.seconds ?? 0) + Math.max(0, stretch.seconds),
    bars: stretch.bars,
    pickup: stretch.pickup,
    last: stretch.ended,
    best: was?.best ?? {},
  }
  return withSong(songs, pieceId, next)
}

function withSong(
  songs: Readonly<Partial<Record<PieceId, SongPlay>>>,
  pieceId: PieceId,
  next: SongPlay,
): Readonly<Partial<Record<PieceId, SongPlay>>> {
  const kept = Object.entries(songs)
    .filter(([id]) => id !== pieceId)
    .slice(-(SONGS_KEPT - 1))
  return { ...Object.fromEntries(kept), [pieceId]: next }
}

export function withWaitScore(
  songs: Readonly<Partial<Record<PieceId, SongPlay>>>,
  pieceId: PieceId,
  hands: Hands,
  score: number,
  bars: number,
  pickup: boolean,
  now: Date,
): Readonly<Partial<Record<PieceId, SongPlay>>> {
  const was = songs[pieceId]
  if ((was?.best[hands] ?? -1) >= score) return songs
  const base: SongPlay = was ?? {
    played: [],
    at: 0,
    times: 0,
    seconds: 0,
    bars,
    pickup,
    last: now.toISOString(),
    best: {},
  }
  return withSong(songs, pieceId, { ...base, best: { ...base.best, [hands]: score } })
}
