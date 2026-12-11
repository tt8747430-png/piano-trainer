import type { PatternFit } from '@/entities/pattern'
import type { Performance } from '@/shared/lib/arrangement'
import type { PracticePlayer } from '@/widgets/practice-player'

export interface PlayerOf<Choice, Change> {
  readonly choice: Choice
  readonly performance: Performance
  readonly player: PracticePlayer
  changeSetup(change: Change): void
}

export interface WalkingPlayerOf<Choice, Change> extends PlayerOf<Choice, Change> {
  readonly fit: PatternFit
  readonly headings: readonly string[]
}
