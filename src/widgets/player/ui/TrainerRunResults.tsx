import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { RunSummary as TrainerSummary } from '@/features/trainer'
import { Button, Group, Row } from '@piano/ui'
import { formatDecimal, formatPercent, useLocale } from '@piano/ui/lib'
import { RunSummary } from '@piano/ui/music'
import { RotateCcw, Target } from 'lucide-react'
import { ReviewLink } from './ReviewLink'
import { reviewPage } from './review-page'
import { useRoundWords } from './use-round-words'

function MissedRounds({ missed }: { missed: TrainerSummary['missed'] }) {
  const { t } = useTranslation('quiz')
  const words = useRoundWords()
  const toReview = missed.filter(
    (question, i) =>
      missed.findIndex((other) => words.answer(other) === words.answer(question)) === i,
  )
  return (
    <Group title={t('summary.review')} list>
      {toReview.map((question, i) => {
        const page = reviewPage(question)
        return (
          <li key={i}>
            {page ? (
              <Row
                as="link"
                title={words.answer(question)}
                detail={t(`summary.opens.${page}`)}
                render={<ReviewLink question={question} />}
              />
            ) : (
              <p className="px-4 py-3">{words.answer(question)}</p>
            )}
          </li>
        )
      })}
    </Group>
  )
}

export function TrainerRunResults({
  summary,
  onAgain,
  onReview,
  onDone,
  children,
}: {
  summary: TrainerSummary
  onAgain: () => void
  onReview?: () => void
  onDone: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation('quiz')
  const locale = useLocale()
  const { answered, missed, cards } = summary
  const time = {
    figure: t('summary.seconds', { seconds: formatDecimal(locale, summary.averageMs / 1000) }),
    label: t('summary.averageTime'),
  }
  const figures = cards
    ? [{ figure: String(answered), label: t('summary.cards') }, time]
    : [
        {
          figure: formatPercent(locale, summary.accuracy),
          sub: t('score', { correct: answered - missed.length, total: answered }),
          label: t('summary.right'),
        },
        time,
        { figure: String(summary.bestStreak), label: t('summary.bestStreak') },
      ]
  const reviews = !cards && missed.length > 0 ? onReview : undefined
  return (
    <RunSummary
      title={t('summary.title')}
      tag="h2"
      accuracy={cards ? undefined : summary.accuracy}
      figures={figures}
      actions={
        <div className="flex flex-col gap-3">
          {reviews ? (
            <Button size="large" icon={Target} onClick={reviews}>
              {t('summary.reviewMissed')}
            </Button>
          ) : null}
          <div className="flex gap-3">
            <Button tone="quiet" size="large" className="flex-1" onClick={onDone}>
              {t('done')}
            </Button>
            <Button
              tone={reviews ? 'quiet' : 'primary'}
              size="large"
              icon={RotateCcw}
              className="flex-1"
              onClick={onAgain}
            >
              {t('summary.again')}
            </Button>
          </div>
        </div>
      }
    >
      {children ?? (cards || missed.length === 0 ? null : <MissedRounds missed={missed} />)}
    </RunSummary>
  )
}
