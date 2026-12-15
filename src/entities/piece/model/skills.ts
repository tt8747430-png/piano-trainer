import {
  CHORD_QUALITIES,
  chordSkill,
  type ChordKind,
  type SkillId,
  type SpelledNote,
} from '@/shared/lib/music'
import { factsOf } from './facts'
import type { Piece } from './types'

export function skillsOfPiece(piece: Piece): SkillId[] {
  const used = new Set(factsOf(piece).chords.map((chord) => chord.quality))
  return CHORD_QUALITIES.filter((quality) => used.has(quality)).map(chordSkill)
}

export const chordsOfPiece = (piece: Piece): { root: SpelledNote; quality: ChordKind }[] => [
  ...factsOf(piece).chords,
]
