import { useTranslation } from 'react-i18next'
import { useProgressStoreApi } from '@/entities/progress'
import type { StepId } from '@/entities/step'
import { RowButton, SettingsGroup, say } from '@/shared/ui'
import { resetSteps, restoreSteps } from '../reset-steps'

export function ResetStepsRow({
  steps,
  words,
}: {
  steps: readonly StepId[]
  words: {
    readonly row: string
    readonly done: string
    readonly undo: string
  }
}) {
  const { t } = useTranslation('common')
  const store = useProgressStoreApi()
  return (
    <SettingsGroup flush title={t('progressGroup')}>
      <RowButton
        tone="link"
        title={words.row}
        onClick={() => {
          const forgotten = resetSteps(store, steps)
          say(words.done, { label: words.undo, onClick: () => restoreSteps(store, forgotten) })
        }}
      />
    </SettingsGroup>
  )
}
