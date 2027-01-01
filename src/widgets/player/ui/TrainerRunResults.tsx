import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { RunSummary as TrainerSummary } from '@/features/trainer'
import { Button, Group, Row, PlayButton } from '@piano/ui'
import { RunSummary } from '@piano/ui/music'
import { NextLevel, type LevelOffer } from './NextLevel'
import { missedAnswers } from './missed-answers'
import { ReviewLink } from './ReviewLink'
import { reviewPage } from './review-page'
import { useRoundFigures } from './use-round-figures'
import { useRoundWords } from './use-round-words'

function MissedRounds({ missed }: { missed: TrainerSummary['missed'] }) {
  const { t } = useTranslation('quiz')
  const words = useRoundWords()
  const pages = [...new Set(missed.map(reviewPage))]
  const page = pages.length === 1 ? pages[0] : null
  return (
    <Group
      title={t('summary.review')}
      footnote={page ? t(`summary.opens.${page}`) : undefined}
      list
    >
      {missedAnswers(missed, words.answer).map(({ question, answer, times }) => {
        const mistakes = times > 1 ? t('summary.mistakes', { count: times }) : undefined
        return (
          <li key={answer}>
            {reviewPage(question) ? (
              <Row
                as="link"
                title={answer}
                value={mistakes}
                render={<ReviewLink question={question} />}
              />
            ) : (
              <Row title={answer} value={mistakes} />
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
  nextLevel,
  next,
  children,
}: {
  summary: TrainerSummary
  onAgain: () => void
  onReview?: () => void
  onDone: () => void
  nextLevel?: LevelOffer | undefined
  next?: ReactNode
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
            <PlayButton size="large" playing={false} onPlay={reviews}>
              {t('mistakes.practise')}
            </PlayButton>
          ) : null}
          {reviews ? (
            <Button tone="outline" size="large" onClick={onAgain}>
              {t('music:run.retry')}
            </Button>
          ) : (
            <PlayButton size="large" playing={false} onPlay={onAgain}>
              {t('music:run.retry')}
            </PlayButton>
          )}
          <Button tone="outline" size="large" onClick={onDone}>
            {t('done')}
          </Button>
        </>
      }
    >
      {nextLevel ? <NextLevel {...nextLevel} /> : null}
      {children ?? (cards || missed.length === 0 ? null : <MissedRounds missed={missed} />)}
      {next}
    </RunSummary>
  )
}
