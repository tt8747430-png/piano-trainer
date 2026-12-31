import { Button } from '@piano/ui'
import { Circle, CircleCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { StepId } from '@/entities/step'
import { useLearned } from './use-learned'

export function LearnedButton({ step }: { step: StepId }) {
  const { t } = useTranslation('common')
  const { learned, toggle } = useLearned(step)
  return (
    <Button
      tone="outline"
      icon={learned ? CircleCheck : Circle}
      pressed={learned}
      pressedTone="green"
      onClick={toggle}
    >
      {learned ? t('learned.done') : t('learned.mark')}
    </Button>
  )
}
