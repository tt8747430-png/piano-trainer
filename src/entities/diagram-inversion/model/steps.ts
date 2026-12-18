import { renameSong } from '@/entities/piece/@x/diagram-inversion'
import { isRecord } from '@/shared/lib'

export const personalSongIds = (saved: unknown): unknown =>
  isRecord(saved) && isRecord(saved.pieces)
    ? {
        ...saved,
        pieces: Object.fromEntries(
          Object.entries(saved.pieces).map(([id, chords]) => [renameSong(id), chords]),
        ),
      }
    : saved

export const DIAGRAM_INVERSIONS_STEPS = {
  1: personalSongIds,
} as const
