import { EASY_ACCURACY } from '@/entities/progress'
import type { RunSummary } from './run'

const FEWEST_ANSWERS = 10

export function nextLevelAfter(
  { answered, accuracy, cards }: Pick<RunSummary, 'answered' | 'accuracy' | 'cards'>,
  levels: readonly string[],
  level: string,
): string | undefined {
  const easy = !cards && answered >= FEWEST_ANSWERS && accuracy >= EASY_ACCURACY
  return easy && levels.includes(level) ? levels[levels.indexOf(level) + 1] : undefined
}
