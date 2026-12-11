import { BUILT_IN_PATTERNS } from '@/entities/pattern'
import type { PatternId } from '@/entities/pattern'
import type { Piece } from '@/entities/piece'

import { arrangePiece, ownChoice } from '@/features/practice'
import { audibleHands, isAudible, schedule, type Sound } from '@/shared/lib/schedule'
import { type ShownKeys, unmarked } from '@/shared/ui'

interface PatternOpening {
  readonly sounds: readonly Sound[]
  readonly shown: ShownKeys
}

const BOTH = audibleHands('both')

export function patternOpening(piece: Piece, pattern: PatternId): PatternOpening {
  const performance = arrangePiece(piece, { ...ownChoice(piece), pattern }, BUILT_IN_PATTERNS)
  const secondLine = performance.bars.find((bar) => bar.section > 0 || bar.line > 0)
  const { sounds } = schedule(performance, {
    tempo: piece.tempo,
    hands: BOTH,
    fromTick: performance.notes.find((n) => isAudible(n, BOTH))?.startTick ?? 0,
    toTick: secondLine?.startTick ?? performance.totalTicks,
  })
  const keys = [
    ...new Set(sounds.flatMap((sound) => (sound.kind === 'note' ? [sound.midi] : []))),
  ].sort((a, b) => a - b)
  return { sounds, shown: unmarked(keys) }
}
