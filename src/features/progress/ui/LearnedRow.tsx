import { Row } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import type { StepId } from '@/entities/step'
import { useLearned } from './use-learned'

export function LearnedRow({ step }: { step: StepId }) {
  const { t } = useTranslation('common')
  const { learned, toggle } = useLearned(step)
  return (
    <Row
      as="switch"
      title={t('learned.mark')}
      note={t('learned.note')}
      checked={learned}
      onCheckedChange={toggle}
    />
  )
}
