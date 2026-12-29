import { useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { stepOf, type StepId } from '@/entities/step'
import { selectAnswers, selectIsLearned, useProgressStoreApi } from '@/entities/progress'
import { useAnswerRecord } from '@/features/progress'
import { checkPlan, useTrainer, type CheckPlan } from '@/features/trainer'
import { useShortcuts, useUp } from '@piano/ui/lib'
import { ScreenHeader } from '@piano/ui'
import { useStepTitle } from '@/entities/course'
import { TrainerBoard, TrainerRunResults } from '@/widgets/player'
import { CheckGaps } from './CheckGaps'

function CheckFlow({ plan, again }: { plan: CheckPlan; again: () => void }) {
  const { t } = useTranslation(['quiz', 'common'])
  const store = useProgressStoreApi()
  const stepTitle = useStepTitle()
  const step = stepOf(plan.of)
  const title = step ? stepTitle(step).primary : ''
  const record = useAnswerRecord()
  const trainer = useTrainer(plan.asks, { record, rounds: plan.length })
  const [learnedBefore] = useState(() => selectIsLearned(plan.of)(store.getState()))
  const close = useUp()
  useShortcuts(t('quiz:shortcuts.group'), [
    { label: t('quiz:shortcuts.close'), combo: { key: 'Escape' }, run: close },
  ])

  return (
    <div className="board-screen flex min-h-screen-free flex-col gap-3 lg:gap-4">
      <ScreenHeader
        title={t('quiz:checkTitle', { title })}
        back={{ close: true, onClick: close }}
      />
      {trainer.summary ? (
        <TrainerRunResults summary={trainer.summary} onAgain={again} onDone={close}>
          <CheckGaps plan={plan} title={title} newlyLearned={!learnedBefore} />
        </TrainerRunResults>
      ) : (
        <TrainerBoard trainer={trainer} asks={plan.asks} />
      )}
    </div>
  )
}

function CheckDraw({ of, again }: { of: StepId; again: () => void }) {
  const progress = useProgressStoreApi()
  const [plan] = useState(() => checkPlan(of, (skill) => selectAnswers(skill)(progress.getState())))
  return plan ? <CheckFlow plan={plan} again={again} /> : null
}

export function CheckPage() {
  const { of } = useSearch({ from: '/shell/check' })
  const [attempt, setAttempt] = useState(0)
  return of ? (
    <CheckDraw key={`${of}:${attempt}`} of={of} again={() => setAttempt((n) => n + 1)} />
  ) : null
}
