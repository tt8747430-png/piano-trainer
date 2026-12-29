import { Check, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { ANSWERS_ROW } from './answers-row'

type Mark = 'answer' | 'chosen' | 'other'

const MARK: Record<Mark, string> = {
  answer: 'border-success text-foreground',
  chosen: 'border-destructive text-destructive',
  other: 'border-input text-muted-foreground low-phone:hidden',
}

const TIED_WORDS = /\u00a0(?=\p{L})/gu

export function AnsweredChoices({
  choices,
  answer,
  chosen,
}: {
  choices: readonly { value: string; label: string }[]
  answer: string
  chosen: string | null
}) {
  const { t } = useTranslation('quiz')
  const markOf = (value: string): Mark =>
    value === answer ? 'answer' : value === chosen ? 'chosen' : 'other'
  return (
    <ul aria-label={t('answers')} className={ANSWERS_ROW}>
      {choices.map(({ value, label }) => {
        const mark = markOf(value)
        return (
          <li
            key={value}
            className={cn(
              'flex min-h-12 items-center justify-center gap-2 rounded-control border bg-card px-3 py-2 text-center text-base font-semibold text-balance small-phone:gap-1 small-phone:px-1 small-phone:text-sm',
              MARK[mark],
            )}
          >
            {mark === 'answer' ? (
              <Check aria-hidden className="size-4 shrink-0 text-success small-phone:size-3.5" />
            ) : null}
            {mark === 'chosen' ? (
              <X aria-hidden className="size-4 shrink-0 small-phone:size-3.5" />
            ) : null}
            <span className="min-w-0 wrap-break-word hyphens-long-words">
              {label.replace(TIED_WORDS, ' ')}
            </span>
            {mark === 'other' ? null : (
              <span className="sr-only">{t(mark === 'answer' ? 'theAnswer' : 'yourAnswer')}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
