import type { VerdictMark } from './verdict-shape'

export type RunStep = 'clean' | 'slip' | 'pause'

export const STEP_VERDICT = {
  clean: 'right',
  slip: 'wrong',
  pause: 'unsure',
} as const satisfies Record<RunStep, VerdictMark>

export function mistakeBars(steps: readonly RunStep[]): { first: number; last: number } | null {
  const slips = steps.flatMap((step, bar) => (step === 'slip' ? [bar] : []))
  const first = slips[0]
  const last = slips.at(-1)
  return first === undefined || last === undefined ? null : { first, last }
}
