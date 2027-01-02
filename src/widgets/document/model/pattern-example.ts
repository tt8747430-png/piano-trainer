import type { LessonBlock } from '@/entities/lesson'
import { catalogPatterns, type BookPattern } from '@/entities/pattern'
import { type Piece, arrangePiece, ownChoice, pieceById } from '@/entities/piece'

import { audibleHands, isAudible, schedule, type Sound } from '@/shared/lib/schedule'

export interface PlayedPattern {
  readonly pattern: BookPattern
  readonly piece: Piece
}

export function playedPattern(
  block: Extract<LessonBlock, { readonly kind: 'pattern' }>,
): PlayedPattern | null {
  const pattern = catalogPatterns.item(block.pattern)
  const piece = pieceById(block.piece)
  return pattern && piece ? { pattern, piece } : null
}

const BOTH = audibleHands('both')

export function patternOpening({ piece, pattern }: PlayedPattern): readonly Sound[] {
  const performance = arrangePiece(
    piece,
    { ...ownChoice(piece), pattern: pattern.id },
    catalogPatterns,
  )
  const secondSystem = performance.bars.find((bar) => bar.section > 0 || bar.system > 0)
  return schedule(performance, {
    tempo: piece.tempo,
    hands: BOTH,
    fromTick: performance.notes.find((n) => isAudible(n, BOTH))?.startTick ?? 0,
    toTick: secondSystem?.startTick ?? performance.totalTicks,
  }).sounds
}
