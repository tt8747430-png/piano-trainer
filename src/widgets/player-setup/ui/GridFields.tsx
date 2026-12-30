import { useTranslation } from 'react-i18next'
import { useGridBars, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { Group, Choice } from '@piano/ui'

export function GridFields() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const { bars, choices } = useGridBars()
  const label = t('views.barsPerRow')
  return (
    <Group title={label} tag="h4" surface="bare">
      <Choice
        label={label}
        value={bars}
        options={choices.map(({ bars: each, fits }) => ({
          value: each,
          label: t('views.bars', { count: each }),
          ...(fits ? {} : { reason: t('views.barsNoRoom') }),
        }))}
        onChange={(gridBars) => setScoreView(store, { gridBars })}
      />
    </Group>
  )
}
