import { Play, Book } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { PieceLink, pieceById } from '@/entities/piece'
import { selectLearned, useProgress } from '@/entities/progress'
import { StepLink } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { cn, useLocale, unbroken } from '@piano/ui/lib'
import { Button, ProgressBar } from '@piano/ui'
import { useStepTitle } from '@/entities/course'
import { useContinueStep, continueVerb, reviewStep, trackProgress } from '@/features/progress'

export function ContinueAction() {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const id = useId()
  const learned = useProgress(selectLearned)
  const stepTitle = useStepTitle()
  const open = useContinueStep()
  const next = open ?? reviewStep()
  if (!next) return null
  const { step } = next
  const read = step.kind === 'lesson' || step.kind === 'course-lesson'
  const Icon = read ? Book : Play
  const title = stepTitle(step).primary
  const track = 'course' in next ? next.course : next.journey
  const progress = trackProgress(next, learned)
  const firstVisit = Object.keys(learned).length === 0 && !next.begun
  const verb = open ? continueVerb(open, learned) : 'reviewTrack'
  const count = t('progress', { learned: progress.done, total: progress.total })
  const bar = (
    <ProgressBar
      done={progress.done}
      total={progress.total}
      label={t('continueProgress')}
      className="flex-none"
    />
  )
  const button = {
    tone: 'primary',
    size: 'large',
    render: <span aria-hidden />,
    className: 'group-hover:reacts-hover',
  } as const
  const face = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-initial">
        <span className="text-sm/tight font-semibold text-muted-foreground">
          {t(verb)} · {localText(track.title, locale)}
        </span>
        <h2
          id={id}
          className="text-2xl/tight font-semibold tracking-title text-balance wrap-break-word hyphens-long-words"
        >
          {unbroken(title)}
        </h2>
        <span className="flex flex-col gap-3 lg:hidden">
          <span className="text-sm/tight text-muted-foreground tabular-nums">{count}</span>
          {bar}
        </span>
      </span>
      <span className="hidden min-w-40 flex-1 flex-col gap-2 pr-4 pl-8 lg:flex">
        <span className="self-end text-sm/tight text-muted-foreground tabular-nums">{count}</span>
        {bar}
      </span>
      {firstVisit ? (
        <Button {...button} icon={Icon}>
          {t('startTrack')}
        </Button>
      ) : (
        <Button {...button} icon={Icon} label={t(verb)} />
      )}
    </>
  )
  const className = cn(
    'group flex items-center gap-4 card p-4 reacts',
    firstVisit && 'max-sm:flex-col max-sm:items-stretch',
  )
  return (
    <section aria-labelledby={id}>
      {step.kind === 'piece' ? (
        <PieceLink
          entry={pieceById(step.pieceId) ?? { id: step.pieceId, kind: 'song' }}
          className={className}
        >
          {face}
        </PieceLink>
      ) : (
        <StepLink step={step} className={className}>
          {face}
        </StepLink>
      )}
    </section>
  )
}
