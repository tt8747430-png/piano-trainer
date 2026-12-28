import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'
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
                return (
                  <Button
                    key={name}
                    tone="outline"
                    label={title}
                    pressed={name === chosen}
                    onClick={() => onPick(name)}
                    className="h-auto min-h-13 w-full flex-col gap-0 px-0 leading-natural"
                  >
                    <span className="font-semibold">{short}</span>
                    <span className="text-xs/[normal] font-normal tabular-nums opacity-70">
                      {INTERVALS[name].semitones}
                    </span>
                  </Button>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
