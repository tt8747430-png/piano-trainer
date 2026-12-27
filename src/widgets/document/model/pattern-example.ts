import { type ShownKeys, unmarked } from '@piano/ui/music'
import { catalogPatterns } from '@/entities/pattern'
import type { PatternId } from '@/entities/pattern'
import { type Piece, arrangePiece, ownChoice } from '@/entities/piece'

import { audibleHands, isAudible, schedule, type Sound } from '@/shared/lib/schedule'

interface PatternOpening {
  readonly sounds: readonly Sound[]
  readonly shown: ShownKeys
}

const BOTH = audibleHands('both')

export function patternOpening(piece: Piece, pattern: PatternId): PatternOpening {
  const performance = arrangePiece(piece, { ...ownChoice(piece), pattern }, catalogPatterns)
  const secondSystem = performance.bars.find((bar) => bar.section > 0 || bar.system > 0)
  const { sounds } = schedule(performance, {
    tempo: piece.tempo,
    hands: BOTH,
    fromTick: performance.notes.find((n) => isAudible(n, BOTH))?.startTick ?? 0,
    toTick: secondSystem?.startTick ?? performance.totalTicks,
  })
  const keys = [
    ...new Set(sounds.flatMap((sound) => (sound.kind === 'note' ? [sound.midi] : []))),
  ].sort((a, b) => a - b)
  return { sounds, shown: unmarked(keys) }
}
