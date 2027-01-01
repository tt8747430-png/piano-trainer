import { EASY_ACCURACY, type PracticeRun } from '@/entities/progress'

const RUNS = 3

export function isEasyLevel(
  history: readonly PracticeRun[],
  pathname: string,
  level: number,
): boolean {
  const last = history
    .flatMap((run) => {
      if (run.kind !== 'played') return []
      const { pathname: page, searchParams } = new URL(run.href, 'https://piano')
      return page === pathname
        ? {
            accuracy: run.accuracy,
            level: Number(searchParams.get('level')),
            piece: searchParams.get('piece'),
          }
        : []
    })
    .slice(0, RUNS)
  return (
    new Set(last.map(({ piece }) => piece)).size === RUNS &&
    last.every((run) => run.level === level && run.accuracy >= EASY_ACCURACY)
  )
}
