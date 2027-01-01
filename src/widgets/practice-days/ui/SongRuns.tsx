import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { selectHistory, useProgress } from '@/entities/progress'
import { clockSaid, daySaid } from '@/shared/lib'
import { Group } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { songOfRun } from '../model/song-of-run'
import { RunRow } from './RunRow'

const SHOWN = 3

export function SongRuns({ song }: { song: string }) {
  const { t } = useTranslation(['piece', 'music'])
  const locale = useLocale()
  const history = useProgress(selectHistory)
  const runs = useMemo(
    () =>
      history
        .flatMap((run) => (run.kind === 'played' && songOfRun(run) === song ? [run] : []))
        .slice(0, SHOWN),
    [history, song],
  )
  if (runs.length === 0) return null
  const now = new Date().getTime()
  return (
    <div className="print:hidden">
      <Group level="section" title={t('practice.runs')}>
        {runs.map(({ id, at, tempo, accuracy }) => (
          <RunRow
            key={id}
            id={id}
            name={daySaid(at, locale, now)}
            detail={`${clockSaid(at, locale)} · ${t('music:bpm', { tempo })}`}
            accuracy={t('music:run.percent', { percent: accuracy })}
          />
        ))}
      </Group>
    </div>
  )
}
