import { journeySteps, type Journey } from '@/entities/lesson'
import { stepIdOf, type StepId } from '@/entities/step'

export const levelNumbers = (journey: Journey): ReadonlyMap<StepId, number> =>
  new Map(
    journeySteps(journey).flatMap((step, i): [StepId, number][] =>
      step.kind === 'lesson' ? [[stepIdOf(step), i + 1]] : [],
    ),
  )
