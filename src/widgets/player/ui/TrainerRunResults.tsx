import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { RunSummary as TrainerSummary } from '@/features/trainer'
import { Button, Group, Row } from '@piano/ui'
import { RunSummary } from '@piano/ui/music'
import { ReviewLink } from './ReviewLink'
import { reviewPage } from './review-page'
import { useRoundFigures } from './use-round-figures'
import { useRoundWords } from './use-round-words'

function MissedRounds({ missed }: { missed: TrainerSummary['missed'] }) {
  const { t } = useTranslation('quiz')
  const words = useRoundWords()
  const answers = missed.map(words.answer)
  const toReview = missed.filter((_, i) => answers.indexOf(answers[i] ?? '') === i)
  const pages = [...new Set(missed.map(reviewPage))]
  const page = pages.length === 1 ? pages[0] : null
  return (
    <Group
      title={t('summary.review')}
      footnote={page ? t(`summary.opens.${page}`) : undefined}
      list
    >
      {toReview.map((question) => {
        const answer = words.answer(question)
        const count = answers.filter((other) => other === answer).length
        const times = count > 1 ? t('summary.mistakes', { count }) : undefined
        return (
          <li key={answer}>
            {reviewPage(question) ? (
              <Row
                as="link"
                title={answer}
                value={times}
                render={<ReviewLink question={question} />}
              />
            ) : (
              <Row title={answer} value={times} />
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
  const { t } = useTranslation(['quiz', 'music'])
  const rounds = useRoundFigures()
  const { answered, missed, cards } = summary
  const figures = cards
    ? rounds.ofCards(answered, summary.averageMs)
    : rounds.ofAnswers({
        accuracy: summary.accuracy,
        right: answered - missed.length,
        answered,
        averageMs: summary.averageMs,
        streak: summary.bestStreak,
      })
  const reviews = !cards && missed.length > 0 ? onReview : undefined
  return (
    <RunSummary
      title={t('summary.title')}
      tag="h2"
      accuracy={cards ? undefined : summary.accuracy}
      figures={figures}
      actions={
        <>
          {reviews ? (
            <Button size="large" onClick={reviews}>
              {t('mistakes.practise')}
            </Button>
          ) : null}
          <Button tone={reviews ? 'quiet' : 'primary'} size="large" onClick={onAgain}>
            {t('music:run.retry')}
          </Button>
          <Button tone="quiet" size="large" onClick={onDone}>
            {t('done')}
          </Button>
        </>
      }
    >
      {children ?? (cards || missed.length === 0 ? null : <MissedRounds missed={missed} />)}
    </RunSummary>
  )
}
