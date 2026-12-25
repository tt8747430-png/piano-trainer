import { Play, Book } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { PieceLink, pieceById } from '@/entities/piece'
import { selectLearned, useProgress } from '@/entities/progress'
import { StepLink } from '@/entities/step'
import { localText, useLocale } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { ProgressBar } from '@/shared/ui'
import { useStepTitle } from '@/entities/course'
import {
  continuePlace,
  continueStep,
  courseProgress,
  journeyProgress,
  reviewStep,
} from '@/features/progress'

export function ContinueAction() {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const id = useId()
  const learned = useProgress(selectLearned)
  const stepTitle = useStepTitle()
  const open = continueStep(learned)
  const next = open ?? reviewStep()
  if (!next) return null
  const { step } = next
  const read = step.kind === 'lesson' || step.kind === 'course-lesson'
  const Icon = read ? Book : Play
  const title = stepTitle(step).primary
  const track = 'course' in next ? next.course : next.journey
  const place = continuePlace(next, learned)
  const progress =
    'course' in next ? courseProgress(next.course, learned) : journeyProgress(next.journey, learned)
  const firstVisit = Object.keys(learned).length === 0
  const verb = !open ? 'reviewTrack' : progress.done === 0 ? 'startTrack' : 'continue'
  const count =
    'n' in place
      ? t('lessonOf', { n: place.n, count: place.count })
      : t('progress', { learned: place.done, total: place.total })
  const bar = (
    <ProgressBar
      done={progress.done}
      total={progress.total}
      label={t('continueProgress')}
      className="flex-none"
    />
  )
  const face = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-none">
        <span className="text-footnote/4 font-semibold text-muted-foreground">
          {t(verb)} · {localText(track.title, locale)}
        </span>
        <h2
          id={id}
          className="font-display text-2xl/[1.2] font-normal text-balance wrap-break-word hyphens-long-words"
        >
          {title}
        </h2>
        <span className="flex flex-col gap-2.5 lg:hidden">
          <span className="text-footnote/4 text-muted-foreground tabular-nums">{count}</span>
          {bar}
        </span>
      </span>
      <span className="hidden min-w-40 flex-1 flex-col gap-2 pr-4 pl-8 lg:flex">
        <span className="self-end text-footnote/4 text-muted-foreground tabular-nums">{count}</span>
        {bar}
      </span>
      {firstVisit ? (
        <span
          aria-hidden
          className="flex h-12.5 shrink-0 items-center justify-center gap-2 rounded-pill bg-primary pr-5 pl-4 text-base font-bold text-primary-foreground transition-[filter] duration-quick ease-out group-hover:brightness-97 [&_svg]:size-5.5"
        >
          <Icon className={read ? undefined : 'fill-current'} />
          {t('startTrack')}
        </span>
      ) : (
        <span
          aria-hidden
          className="grid size-14 shrink-0 place-items-center rounded-pill bg-foreground text-card transition-[filter] duration-quick ease-out group-hover:brightness-125 [&_svg]:size-5.5"
        >
          <Icon className={read ? undefined : 'fill-current'} />
        </span>
      )}
    </>
  )
  const className = cn(
    'group flex items-center gap-4 card p-4 transition-colors duration-quick hover:duration-0 ease-out hover:ring-input',
    firstVisit && 'small-phone:flex-col small-phone:items-stretch',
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
