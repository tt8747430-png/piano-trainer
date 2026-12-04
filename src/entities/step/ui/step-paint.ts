import type { Paint } from '@/shared/ui'
import type { Stage } from '../model/types'

export type StepKind = 'lesson' | 'chords' | 'scale' | 'study' | 'song'

export const STEP_PAINT: Readonly<Record<StepKind, Paint>> = {
  lesson: 'sand',
  chords: 'sand',
  scale: 'sky',
  study: 'grass',
  song: 'yellow',
}

export const STAGE_PAINT: Readonly<Record<Stage, Paint>> = {
  beginner: 'grass',
  intermediate: 'sky',
  advanced: 'yellow',
  professional: 'lilac',
}
