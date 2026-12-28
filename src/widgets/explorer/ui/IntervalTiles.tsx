import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { INTERVAL_GROUP_IDS, INTERVALS } from '@piano/music'
import { INTERVAL_ROWS, type RowInterval } from '../model/interval-rows'
import { useIntervalName } from './use-interval-name'

export function IntervalTiles({
  names,
  chosen,
  onPick,
}: {
  names: readonly RowInterval[]
  chosen: RowInterval
  onPick: (name: RowInterval) => void
}) {
  const { t } = useTranslation('practice')
  const said = useIntervalName()
  return (
    <div role="group" aria-label={t('intervals.chosen')} className="flex flex-col gap-4">
      {INTERVAL_GROUP_IDS.map((group) => {
        const shown = INTERVAL_ROWS[group].filter((name) => names.includes(name))
        if (shown.length === 0) return null
        return (
          <section
            key={group}
            aria-labelledby={`interval-group-${group}`}
            className="flex flex-col gap-2"
          >
            <h3 id={`interval-group-${group}`} className="section-label">
              {t(`intervals.group.${group}`)}
            </h3>
            <div className="grid grid-cols-7 gap-2 large-text:grid-cols-4">
              {shown.map((name) => {
                const { title, short } = said(name)
                const on = name === chosen
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={on}
                    title={title}
                    onClick={() => onPick(name)}
                    className={cn(
                      'relative flex min-h-13 w-full flex-col items-center justify-center gap-px rounded-control bg-card leading-natural ring-1 ring-border transition-colors hover:bg-muted',
                      on && 'bg-chosen-solid text-chosen-solid-foreground hover:bg-chosen-solid',
                    )}
                  >
                    <span aria-hidden className="font-bold">
                      {short}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        'text-xs/[normal] tabular-nums',
                        on ? 'opacity-70' : 'text-muted-foreground',
                      )}
                    >
                      {INTERVALS[name].semitones}
                    </span>
                    <span className="sr-only">{title}</span>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
