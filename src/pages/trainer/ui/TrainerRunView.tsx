import { useTranslation } from 'react-i18next'
import type { RunKey } from '@/entities/progress'
import { selectTrainer, useSettings } from '@/entities/settings'
import { useAnswerRecord } from '@/features/progress'
import { isCard, useTrainer, type Asks } from '@/features/trainer'
import { Button } from '@/shared/ui/primitives/button'
import { ProgressBar } from '@/shared/ui'
import { TrainerRunResults, TimeLeft, TrainerBoard } from '@/widgets/player'

export function TrainerRunView({
  asks,
  rounds,
  limit,
  runKey,
  onDone,
}: {
  asks: Asks
  rounds: number
  limit?: number | undefined
  runKey: RunKey
  onDone: () => void
}) {
  const { t } = useTranslation('quiz')
  const { autoNext } = useSettings(selectTrainer)
  const record = useAnswerRecord()
  const trainer = useTrainer(asks, {
    record,
    rounds,
    runKey,
    autoNext,
    ...(limit ? { limit } : {}),
  })
  if (trainer.summary) {
    return (
      <TrainerRunResults
        summary={trainer.summary}
        onAgain={trainer.again}
        onReview={trainer.review}
        onDone={onDone}
      />
    )
  }
  const { answered } = trainer.run
  const right = answered.filter((round) => round.correct).length
  const scored = answered.length === 0 || !answered.every((round) => isCard(round.question))
  const tally = [
    rounds > 0
      ? t('roundOf', { n: trainer.number, total: rounds })
      : t('round', { n: trainer.number }),
    ...(scored && !isCard(trainer.round.question)
      ? [
          t('tally.right', { count: right }),
          t('tally.wrong', { count: answered.length - right }),
          t('tally.run', { count: trainer.run.streak }),
        ]
      : []),
  ].join(' · ')
  return (
    <div className="flex flex-col gap-4 landscape-phone:gap-2">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <p className="text-sm text-muted-foreground tabular-nums">{tally}</p>
          {limit ? (
            <TimeLeft key={trainer.number} seconds={limit} running={!trainer.round.result} />
          ) : null}
        </div>
        {trainer.run.answered.length > 0 ? (
          <Button variant="link" className="px-0" onClick={trainer.stop}>
            {t('stop')}
          </Button>
        ) : null}
      </div>
      {rounds > 0 ? (
        <ProgressBar
          done={trainer.run.answered.length}
          total={rounds}
          label={t('progress', { n: trainer.number, total: rounds })}
          said={t('progress', { n: trainer.number, total: rounds })}
          className="-mt-2 h-2 min-h-2 flex-none"
        />
      ) : null}
      <TrainerBoard trainer={trainer} asks={asks} />
    </div>
  )
}
