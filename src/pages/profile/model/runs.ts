import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { dateOfDay, localDay, type PracticeRun } from '@/entities/progress'
import { useRunName } from '@/features/trainer'
import { clockSaid, sentenceStart, weekdaySaid } from '@/shared/lib'
import { useRunTitle } from './run-title'

export interface RunLine {
  readonly id: string
  readonly name: string
  readonly detail: string
  readonly accuracy: string
}

export function useRunLines(
  dayName?: (day: string) => string,
): (runs: readonly PracticeRun[]) => readonly RunLine[] {
  const { t } = useTranslation(['account', 'music'])
  const locale = useLocale()
  const runName = useRunName()
  const titleOf = useRunTitle()
  return (runs) =>
    runs.flatMap((run) => {
      const clock = clockSaid(run.at, locale)
      const time = dayName
        ? t('profile.history.runTitle', { day: dayName(localDay(new Date(run.at))), time: clock })
        : clock
      const accuracy = t('music:run.percent', { percent: run.accuracy })
      if (run.kind === 'played')
        return [
          {
            id: run.id,
            name: titleOf(run),
            detail: `${time} · ${t('music:bpm', { tempo: run.tempo })}`,
            accuracy,
          },
        ]
      const name = runName(run.key)
      if (name === null) return []
      return [
        {
          id: run.id,
          name: [name.trainer, name.level].filter(Boolean).join(' · '),
          detail: t('profile.history.row', { time, count: run.answered }),
          accuracy,
        },
      ]
    })
}

export function useHistoryDay(today: string): (day: string) => string {
  const { t } = useTranslation('account')
  const locale = useLocale()
  const yesterday = localDay(dateOfDay(today, -1))
  return (day) =>
    day === today
      ? t('profile.history.today')
      : day === yesterday
        ? t('profile.history.yesterday')
        : sentenceStart(weekdaySaid(dateOfDay(day), locale), locale)
}

export function byDay(
  runs: readonly PracticeRun[],
): readonly { readonly day: string; readonly runs: readonly PracticeRun[] }[] {
  const days = new Map<string, PracticeRun[]>()
  for (const run of runs) {
    const day = localDay(new Date(run.at))
    days.set(day, [...(days.get(day) ?? []), run])
  }
  return [...days].map(([day, kept]) => ({ day, runs: kept }))
}
