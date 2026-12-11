import type { LoopParam, PracticeMode } from '@/features/practice'
import type { Hands, SwingFeel } from '@/shared/lib/schedule'

export const BETWEENS = ['none', 'countIn', 'rest'] as const
export type Between = (typeof BETWEENS)[number]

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
