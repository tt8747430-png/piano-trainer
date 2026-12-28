import { MarkButton } from '@piano/ui'
import type { StepId } from '@/entities/step'
import { useLearned } from './use-learned'

export function LearnedButton({ step }: { step: StepId }) {
  const { learned, toggle } = useLearned(step)
  return <MarkButton mark="learned" labelled on={learned} onToggle={toggle} />
}
