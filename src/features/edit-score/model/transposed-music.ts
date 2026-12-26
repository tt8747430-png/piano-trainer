import {
  flowCasts,
  flowOf,
  focusFlow,
  readDraft,
  writeDraft,
  type PieceMusic,
} from '@/entities/piece'
import type { SpelledNote } from '@/shared/lib/music'
import { transpose, type TransposeApplies } from './settings'

export function transposedMusic(
  music: PieceMusic,
  semitones: number,
  applies: TransposeApplies,
  chosen?: SpelledNote,
): PieceMusic {
  if (semitones === 0 && !chosen) return music
  const moved = flowCasts(music).reduce(
    (whole, { id }) =>
      writeDraft(transpose(readDraft(focusFlow(whole, id)), semitones, applies, chosen)),
    music,
  )
  return focusFlow(moved, flowOf(music).id)
}
