import { useTranslation } from 'react-i18next'
import { useGridBars, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { Group, Choice } from '@/shared/ui'

export function GridFields() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const { bars, choices } = useGridBars()
  const label = t('views.barsPerRow')
  return (
    <Group title={label} tag="h4" surface="framed">
      <Choice
        label={label}
        value={bars}
        options={choices.map((each) => ({
          value: each,
          label: t('views.bars', { count: each }),
        }))}
        onChange={(gridBars) => setScoreView(store, { gridBars })}
      />
    </Group>
  )
}
