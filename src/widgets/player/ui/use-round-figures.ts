import { useTranslation } from 'react-i18next'
import { formatDecimal, formatPercent, useLocale } from '@piano/ui/lib'
import type { RunFigure } from '@piano/ui/music'

interface RoundScore {
  readonly accuracy: number
  readonly right: number
  readonly answered: number
  readonly averageMs: number
  readonly streak: number
}

export function useRoundFigures() {
  const { t } = useTranslation('quiz')
  const locale = useLocale()
  const time = (averageMs: number): RunFigure => ({
    figure: t('summary.seconds', { seconds: formatDecimal(locale, averageMs / 1000) }),
    label: t('summary.averageTime'),
  })
  return {
    ofCards: (cards: number, averageMs: number): readonly RunFigure[] => [
      { figure: String(cards), label: t('summary.cards', { count: cards }) },
      time(averageMs),
    ],
    ofAnswers: (score: RoundScore): readonly RunFigure[] => [
      {
        figure: formatPercent(locale, score.accuracy),
        sub: t('score', { correct: score.right, total: score.answered }),
        label: t('summary.right'),
      },
      time(score.averageMs),
      { figure: String(score.streak), label: t('summary.bestStreak') },
    ],
  }
}
