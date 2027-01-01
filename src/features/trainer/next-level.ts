import { EASY_ACCURACY } from '@/entities/progress'
import type { RunSummary } from './run'

const FEWEST_ANSWERS = 10

export function nextLevelAfter(
  {
    answered,
    accuracy,
    cards,
    review,
  }: Pick<RunSummary, 'answered' | 'accuracy' | 'cards' | 'review'>,
  levels: readonly string[],
  level: string,
): string | undefined {
  const easy = !cards && !review && answered >= FEWEST_ANSWERS && accuracy >= EASY_ACCURACY
  return easy && levels.includes(level) ? levels[levels.indexOf(level) + 1] : undefined
}
