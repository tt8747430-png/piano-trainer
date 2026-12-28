import { LearnedToggle } from '@piano/ui'
import type { ComponentProps } from 'react'
import type { StepId } from '@/entities/step'
import { useLearned } from './use-learned'

export function LearnedButton({
  step,
  ...look
}: { step: StepId } & Omit<ComponentProps<typeof LearnedToggle>, 'learned' | 'onToggle'>) {
  const { learned, toggle } = useLearned(step)
  return <LearnedToggle learned={learned} onToggle={toggle} {...look} />
}
