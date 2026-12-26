import {
  flowCasts,
  flowOf,
  focusFlow,
  readDraft,
  writeDraft,
  type PieceMusic,
} from '@/entities/piece'
import { transpose, type TransposeApplies } from './settings'

export function transposedMusic(
  music: PieceMusic,
  semitones: number,
  applies: TransposeApplies,
): PieceMusic {
  if (semitones === 0) return music
  const moved = flowCasts(music).reduce(
    (whole, { id }) => writeDraft(transpose(readDraft(focusFlow(whole, id)), semitones, applies)),
    music,
  )
  return focusFlow(moved, flowOf(music).id)
}
