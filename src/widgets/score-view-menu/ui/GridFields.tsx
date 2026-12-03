import { useTranslation } from 'react-i18next'
import { useGridBars, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/set-preference'
import { PanelField, Segmented } from '@/shared/ui'

/**
 * The Grid's own options, as the board's View panel draws them: Bars per row under its name, a
 * segment each of the screen's two choices (2 · 3 bars on a phone, 4 · 8 from 640px).
 */
export function GridFields() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const { bars, choices } = useGridBars()
  const label = t('views.barsPerRow')
  return (
    <PanelField label={label}>
      <Segmented
        label={label}
        value={bars}
        options={choices.map((each) => ({
          value: each,
          label: t('views.bars', { count: each }),
        }))}
        onChange={(gridBars) => setScoreView(store, { gridBars })}
      />
    </PanelField>
  )
}
