import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { isCard, type TrainerRun } from '@/features/trainer'
import { Button, ProgressBar } from '@piano/ui'
import { cn } from '@piano/ui/lib'

export function TrainerProgress({
  trainer,
  onStop,
  timer,
}: {
  trainer: TrainerRun
  onStop: (() => void) | undefined
  timer: ReactNode
}) {
  const { t } = useTranslation('quiz')
  const { answered, streak, rounds: total } = trainer.run
  const right = answered.filter((round) => round.correct).length
  const scored = answered.length === 0 || !answered.every((round) => isCard(round.question))
  const tally =
    scored && !isCard(trainer.round.question)
      ? [
          t('tally.right', { count: right }),
          t('tally.wrong', { count: answered.length - right }),
          t('tally.run', { count: streak }),
        ].join(' · ')
      : null
  const round =
    total > 0 ? t('roundOf', { n: trainer.number, total }) : t('round', { n: trainer.number })
  return (
    <>
      <div className="flex min-h-11 items-center justify-between gap-3 landscape-phone:-mt-2 landscape-phone:min-h-8 short-window:-mt-2 short-window:min-h-8">
        <div className="flex min-w-0 items-center gap-3">
          <p className="flex flex-col text-sm large-text:order-last large-text:text-[4.5vw] large-text:leading-tight text-muted-foreground tabular-nums sm:flex-row sm:gap-3">
            <span>{round}</span>
            {tally ? <span className="large-text:w-max">{tally}</span> : null}
          </p>
          {timer}
        </div>
        {onStop ? (
          <Button
            tone="link"
            className={cn(
              'large-text:-mt-2.5 large-text:self-start large-text:text-[5vw] landscape-phone:-my-1.5 short-window:-my-1.5',
              answered.length === 0 && 'invisible',
            )}
            aria-hidden={answered.length === 0 ? true : undefined}
            tabIndex={answered.length === 0 ? -1 : undefined}
            onClick={onStop}
          >
            {t('stop')}
          </Button>
        ) : null}
      </div>
      {total > 0 ? (
        <ProgressBar
          tone="blue"
          done={answered.length}
          total={total}
          label={round}
          said={round}
          className="-mt-2 short-window:mt-0 flex-none"
        />
      ) : null}
    </>
  )
}
