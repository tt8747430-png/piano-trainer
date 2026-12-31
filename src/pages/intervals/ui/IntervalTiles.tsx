import { useTranslation } from 'react-i18next'
import { Button, Group } from '@piano/ui'
import { INTERVAL_GROUP_IDS, INTERVALS } from '@piano/music'
import { INTERVAL_ROWS, type RowInterval } from '../model/interval-rows'
import { useIntervalName } from './use-interval-name'

export function IntervalTiles({
  names,
  chosen,
  sounding,
  onPick,
}: {
  names: readonly RowInterval[]
  chosen: RowInterval
  sounding: boolean
  onPick: (name: RowInterval) => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const said = useIntervalName()
  return (
    <div role="group" aria-label={t('intervals.chosen')} className="flex flex-col gap-4">
      {INTERVAL_GROUP_IDS.map((group) => {
        const shown = INTERVAL_ROWS[group].filter((name) => names.includes(name))
        if (shown.length === 0) return null
        return (
          <Group key={group} surface="bare" tag="h3" title={t(`intervals.group.${group}`)}>
            <div className="grid grid-cols-7 gap-1 sm:gap-2 large-text:grid-cols-4">
              {shown.map((name) => {
                const { title, short } = said(name)
                return (
                  <Button
                    key={name}
                    data-slot="tile"
                    tone="outline"
                    label={`${title}. ${t('music:intervalCard.semitones', { n: INTERVALS[name].semitones })}`}
                    pressed={name === chosen}
                    pressedTone={sounding ? 'yellow' : 'ink'}
                    onClick={() => onPick(name)}
                    size="stacked"
                    className="w-full"
                  >
                    <span className="font-semibold">{short}</span>
                    <span className="text-xs/tight font-normal tabular-nums">
                      {INTERVALS[name].semitones}
                    </span>
                  </Button>
                )
              })}
            </div>
          </Group>
        )
      })}
    </div>
  )
}
