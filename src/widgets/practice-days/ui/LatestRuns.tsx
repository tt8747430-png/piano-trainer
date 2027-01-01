import { useMemo, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { selectHistory, useProgress } from '@/entities/progress'
import { clockSaid, daySaid } from '@/shared/lib'
import { Group } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { RunRow } from './RunRow'

const SHOWN = 3

const pathOf = (href: string) => href.split(/[?#]/)[0]

export function LatestRuns({
  path,
  level,
  inKeys = false,
}: {
  path: string
  inKeys?: boolean
  level?: ComponentProps<typeof Group>['level']
}) {
  const { t } = useTranslation(['piece', 'music'])
  const locale = useLocale()
  const history = useProgress(selectHistory)
  const runs = useMemo(
    () =>
      history
        .flatMap((run) => (run.kind === 'played' && pathOf(run.href) === path ? [run] : []))
        .slice(0, SHOWN),
    [history, path],
  )
  if (runs.length === 0) return null
  const now = new Date().getTime()
  return (
    <div className="print:hidden">
      <Group level={level} title={t('practice.runs')}>
        {runs.map(({ id, at, title, tempo, accuracy }) => (
          <RunRow
            key={id}
            id={id}
            name={daySaid(at, locale, now)}
            detail={`${inKeys ? title : clockSaid(at, locale)} · ${t('music:bpm', { tempo })}`}
            accuracy={t('music:run.percent', { percent: accuracy })}
          />
        ))}
      </Group>
    </div>
  )
}
