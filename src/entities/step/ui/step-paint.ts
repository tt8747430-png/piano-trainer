import type { Paint } from '@piano/ui'

export type StepKind = 'lesson' | 'chords' | 'scale' | 'study' | 'song'

export const STEP_PAINT: Readonly<Record<StepKind, Paint>> = {
  lesson: 'sand',
  chords: 'sand',
  scale: 'sky',
  study: 'grass',
  song: 'yellow',
}
