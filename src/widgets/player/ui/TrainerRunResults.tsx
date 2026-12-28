import { cn, LAPTOP, useMediaQuery, formatDecimal, formatPercent, useLocale } from '@piano/ui/lib'
import { RotateCcw, Target } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { RunSummary } from '@/features/trainer'
import { Group, Row, ActionBar, ActionBarButton } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { ReviewLink } from './ReviewLink'
import { reviewPage } from './review-page'
import { useRoundWords } from './use-round-words'

export function TrainerRunResults({
  summary,
  onAgain,
  onReview,
  onDone,
}: {
  summary: RunSummary
  onAgain: () => void
  onReview: () => void
  onDone: () => void
}) {
  const { t } = useTranslation('quiz')
  const laptop = useMediaQuery(LAPTOP)
  const runResultsId = useId()
  const words = useRoundWords()
  const locale = useLocale()
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus(), [])
  const time = {
    term: t('summary.averageTime'),
    value: t('summary.seconds', { seconds: formatDecimal(locale, summary.averageMs / 1000) }),
  }
  const facts = summary.cards
    ? [{ term: t('summary.cards'), value: String(summary.answered) }, time]
    : [
        { term: t('summary.right'), value: formatPercent(locale, summary.accuracy) },
        time,
        { term: t('summary.bestStreak'), value: String(summary.bestStreak) },
      ]
  const missed = summary.cards ? [] : summary.missed
  const toReview = missed.filter(
    (question, i) =>
      missed.findIndex((other) => words.answer(other) === words.answer(question)) === i,
  )
  const main =
    missed.length > 0
      ? { label: t('summary.reviewMissed'), icon: Target, act: onReview }
      : { label: t('summary.again'), icon: RotateCcw, act: onAgain }
  return (
    <section aria-labelledby={runResultsId} className="flex flex-col gap-6">
      <h2 id={runResultsId} ref={title} tabIndex={-1} className="text-4xl outline-none">
        {t('summary.title')}
      </h2>
      <dl
        className={cn(
          'grid gap-3 large-text:grid-cols-1',
          summary.cards ? 'grid-cols-2' : 'grid-cols-3',
        )}
      >
        {facts.map(({ term, value }) => (
          <div
            key={term}
            className="card flex flex-col gap-1 p-4 large-text:flex-row large-text:items-baseline large-text:justify-between"
          >
            <dt className="text-sm text-muted-foreground">{term}</dt>
            <dd className="text-3xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {summary.cards ? null : missed.length === 0 ? (
        <p className="text-muted-foreground">{t('summary.noneMissed')}</p>
      ) : (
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
      )}
      <div className="flex flex-wrap gap-3">
        {laptop ? (
          <Button size="lg" onClick={main.act}>
            <main.icon data-icon="inline-start" aria-hidden />
            {main.label}
          </Button>
        ) : (
          <ActionBar label={main.label}>
            <ActionBarButton
              label={main.label}
              icon={main.icon}
              onClick={main.act}
              emphasis="main"
            />
          </ActionBar>
        )}
        {missed.length > 0 ? (
          <Button variant="outline" size="lg" onClick={onAgain}>
            <RotateCcw data-icon="inline-start" aria-hidden />
            {t('summary.again')}
          </Button>
        ) : null}
        <Button variant="outline" size="lg" onClick={onDone}>
          {t('done')}
        </Button>
      </div>
    </section>
  )
}
