import { renameSong } from '@/entities/piece/@x/take'
import { isRecord, unchangedSave, withoutFields } from '@/shared/lib'
import { beatsPerBar, isMeter } from '@piano/music'
import { LONGEST_TAKE_MS } from './types'

const withTakes = (saved: unknown, change: (take: Record<string, unknown>) => unknown): unknown =>
  isRecord(saved) && Array.isArray(saved.takes)
    ? {
        ...saved,
        takes: saved.takes.map((take: unknown) => (isRecord(take) ? change(take) : take)),
      }
    : saved

function fullBars(take: Record<string, unknown>): readonly number[] | null {
  const { meter, tempo, length } = take
  if (!isMeter(meter) || typeof tempo !== 'number' || tempo <= 0) return null
  if (typeof length !== 'number' || !Number.isFinite(length) || length < 0) return null
  const bar = (beatsPerBar(meter) * 60_000) / tempo
  const count = Math.max(1, Math.ceil(length / bar))
  const lines = Array.from({ length: count + 1 }, (_, line) =>
    Math.min(Math.round(line * bar), LONGEST_TAKE_MS),
  )
  return lines.filter((at, line) => line === 0 || at > (lines[line - 1] ?? at))
}

export const barlinesAdded = (saved: unknown): unknown =>
  withTakes(saved, (take) => {
    if (Array.isArray(take.bars)) return take
    const bars = fullBars(take)
    return bars ? { ...take, bars } : take
  })

export const personalSongIds = (saved: unknown): unknown =>
  withTakes(saved, (take) =>
    typeof take.pieceId === 'string' ? { ...take, pieceId: renameSong(take.pieceId) } : take,
  )

export const TAKES_STEPS = {
  1: barlinesAdded,
  2: unchangedSave,
  3: unchangedSave,
  4: personalSongIds,
  5: unchangedSave,
  6: withoutFields('nextTake'),
} as const
