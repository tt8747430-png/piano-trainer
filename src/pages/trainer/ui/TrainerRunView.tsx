import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { RunKey } from '@/entities/progress'
import { selectTrainer, useSettings } from '@/entities/settings'
import { useAnswerRecord } from '@/features/progress'
import { isCard, useTrainer, type Asks, type Question, type RunState } from '@/features/trainer'
import { Button } from '@/shared/ui/primitives/button'
import { cn } from '@/shared/lib'
import { ProgressBar } from '@/shared/ui'
import { TrainerRunResults, TimeLeft, TrainerBoard } from '@/widgets/player'

export function TrainerRunView({
  asks,
  questions,
  rounds,
  limit,
  runKey,
  ended,
  onEnded,
  onDone,
}: {
  asks: Asks
  questions?: readonly Question[] | undefined
  rounds: number
  limit?: number | undefined
  runKey: RunKey
  ended?: RunState | undefined
  onEnded: (run: RunState | null) => void
  onDone: () => void
}) {
  const { t } = useTranslation('quiz')
  const { autoNext } = useSettings(selectTrainer)
  const record = useAnswerRecord()
  const trainer = useTrainer(asks, {
    record,
    rounds,
    questions,
    ended,
    runKey,
    autoNext,
    ...(limit ? { limit } : {}),
  })
  const over = trainer.summary ? trainer.run : null
  useEffect(() => onEnded(over), [over, onEnded])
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
  const { answered, rounds: asked } = trainer.run
  const right = answered.filter((round) => round.correct).length
  const scored = answered.length === 0 || !answered.every((round) => isCard(round.question))
  const tally =
    scored && !isCard(trainer.round.question)
      ? [
          t('tally.right', { count: right }),
          t('tally.wrong', { count: answered.length - right }),
          t('tally.run', { count: trainer.run.streak }),
        ].join(' · ')
      : null
  return (
    <div className="flex flex-1 flex-col gap-4 landscape-phone:gap-2 short-window:gap-2">
      <div className="flex min-h-11 items-center justify-between gap-3 landscape-phone:-mt-2 landscape-phone:min-h-8 short-window:-mt-2 short-window:min-h-8">
        <div className="flex min-w-0 items-center gap-3">
          <p className="flex flex-col text-sm large-text:order-last large-text:text-[4.5vw] large-text:leading-snug text-muted-foreground tabular-nums sm:flex-row sm:gap-3">
            <span>
              {asked > 0
                ? t('roundOf', { n: trainer.number, total: asked })
                : t('round', { n: trainer.number })}
            </span>
            {tally ? <span className="large-text:w-max">{tally}</span> : null}
          </p>
          {limit ? (
            <TimeLeft key={trainer.number} seconds={limit} running={!trainer.round.result} />
          ) : null}
        </div>
        <Button
          variant="link"
          className={cn(
            'px-0 large-text:-mt-2.5 large-text:self-start large-text:text-[5vw] landscape-phone:-my-1.5 short-window:-my-1.5',
            answered.length === 0 && 'invisible',
          )}
          aria-hidden={answered.length === 0 ? true : undefined}
          tabIndex={answered.length === 0 ? -1 : undefined}
          onClick={trainer.stop}
        >
          {t('stop')}
        </Button>
      </div>
      {asked > 0 ? (
        <ProgressBar
          done={trainer.run.answered.length}
          total={asked}
          label={t('progress', { n: trainer.number, total: asked })}
          said={t('progress', { n: trainer.number, total: asked })}
          className="-mt-2 short-window:mt-0 h-2 min-h-2 flex-none"
        />
      ) : null}
      <TrainerBoard trainer={trainer} asks={asks} />
    </div>
  )
}
