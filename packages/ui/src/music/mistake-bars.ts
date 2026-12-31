import type { VerdictMark } from './verdict-shape'

export type RunStep = 'clean' | 'slip' | 'pause'
export type ShownStep = RunStep | 'missed' | 'unplayed'

export const STEP_VERDICT = {
  clean: 'right',
  slip: 'wrong',
  missed: 'missed',
  pause: 'unsure',
  unplayed: 'unplayed',
} as const satisfies Record<ShownStep, VerdictMark>

export interface BarsWithoutNotes {
  readonly unplayed?: readonly number[]
  readonly missed?: readonly number[]
}

export const shownSteps = (
  steps: readonly RunStep[],
  { unplayed = [], missed = [] }: BarsWithoutNotes = {},
): readonly ShownStep[] =>
  steps.map((step, bar) =>
    unplayed.includes(bar) ? 'unplayed' : missed.includes(bar) ? 'missed' : step,
  )

export const isMistake = (step: ShownStep): boolean => step === 'slip' || step === 'missed'

export function mistakeBars(steps: readonly ShownStep[]): { first: number; last: number } | null {
  const slips = steps.flatMap((step, bar) => (isMistake(step) ? [bar] : []))
  const first = slips[0]
  const last = slips.at(-1)
  return first === undefined || last === undefined ? null : { first, last }
}

const GROUP = 4

export interface RunBarGroup {
  readonly first: number
  readonly steps: readonly ShownStep[]
}

export function playedGroups(steps: readonly ShownStep[], pickup: boolean): readonly RunBarGroup[] {
  const lead = pickup ? 1 : 0
  const count = Math.max(1, Math.ceil((steps.length - lead) / GROUP))
  return Array.from({ length: count }, (_, i): RunBarGroup => {
    const first = i === 0 ? 0 : i * GROUP + lead
    return { first, steps: steps.slice(first, (i + 1) * GROUP + lead) }
  }).filter((group) => group.steps.some((step) => step !== 'unplayed'))
}
