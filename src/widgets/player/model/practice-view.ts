import type { LoopParam, PracticeMode } from '@/features/playback'
import type { Hands, SwingFeel } from '@/shared/lib/schedule'
export type Between = 'none' | 'countIn' | 'rest'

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
  readonly rest?: number
  readonly restSilent?: boolean
  readonly repeats?: number
}
