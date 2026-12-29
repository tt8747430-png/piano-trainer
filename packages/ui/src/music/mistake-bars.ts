import type { VerdictMark } from './verdict-shape'

export type RunStep = 'clean' | 'slip' | 'pause'
export type ShownStep = RunStep | 'unplayed'

export const STEP_VERDICT = {
  clean: 'right',
  slip: 'wrong',
  pause: 'unsure',
  unplayed: 'unplayed',
} as const satisfies Record<ShownStep, VerdictMark>

export const shownSteps = (
  steps: readonly RunStep[],
  unplayed: readonly number[] = [],
): readonly ShownStep[] => steps.map((step, bar) => (unplayed.includes(bar) ? 'unplayed' : step))

export function mistakeBars(steps: readonly ShownStep[]): { first: number; last: number } | null {
  const slips = steps.flatMap((step, bar) => (step === 'slip' ? [bar] : []))
  const first = slips[0]
  const last = slips.at(-1)
  return first === undefined || last === undefined ? null : { first, last }
}
