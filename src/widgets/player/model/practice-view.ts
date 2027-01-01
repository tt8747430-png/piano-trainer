import type { Hands } from '@piano/music'
import type { LoopParam, PracticeMode } from '@/features/playback'
import type { RestBetween, SwingFeel } from '@/shared/lib/schedule'
export const BETWEEN = ['none', 'countIn', 'rest'] as const
export type Between = (typeof BETWEEN)[number]

export interface PracticeView {
  readonly mode: PracticeMode
  readonly tempo?: number
  readonly speedTraining: boolean
  readonly target?: number
  readonly hands: Hands
  readonly swing: SwingFeel
  readonly loop?: LoopParam
  readonly click?: boolean
  readonly keys?: boolean
  readonly rest?: RestBetween
  readonly restSilent?: boolean
}
