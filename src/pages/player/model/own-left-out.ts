import type { PatternChoice } from '@/entities/pattern'
import type { ChordSize } from '@/shared/lib/music'
import type { SetupChange } from '@/widgets/player-setup'

interface Own {
  readonly pattern: PatternChoice
  readonly chordSize?: ChordSize
}

export function ownLeftOut<C extends SetupChange>(change: C, own: Own): C {
  return {
    ...change,
    ...('pattern' in change
      ? { pattern: change.pattern === own.pattern ? undefined : change.pattern }
      : {}),
    ...('chordSize' in change
      ? { chordSize: change.chordSize === own.chordSize ? undefined : change.chordSize }
      : {}),
  }
}
