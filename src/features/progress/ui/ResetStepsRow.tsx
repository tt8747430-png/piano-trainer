import { useTranslation } from 'react-i18next'
import { useProgressStoreApi } from '@/entities/progress'
import type { StepId } from '@/entities/step'
import { Group, Row, sayUndo } from '@piano/ui'
import { resetSteps, restoreSteps } from '../reset-steps'

export function ResetStepsRow({
  steps,
  words,
}: {
  steps: readonly StepId[]
  words: {
    readonly row: string
    readonly done: string
  }
}) {
  const { t } = useTranslation('common')
  const store = useProgressStoreApi()
  return (
    <Group title={t('progressGroup')}>
      <Row
        tone="destructive"
        title={words.row}
        onClick={() => {
          const forgotten = resetSteps(store, steps)
          sayUndo(words.done, () => restoreSteps(store, forgotten))
        }}
      />
    </Group>
  )
}
