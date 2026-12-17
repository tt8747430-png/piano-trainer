import { useTranslation } from 'react-i18next'
import {
  INTERVAL_ORDERS,
  INTERVAL_SPEEDS,
  selectIntervals,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setIntervals } from '@/features/preferences'
import { Group, Choice } from '@/shared/ui'

export function IntervalSettings() {
  const { t } = useTranslation('practice')
  const store = useSettingsStoreApi()
  const intervals = useSettings(selectIntervals)
  return (
    <Group surface="fill" label={t('intervals.settings')}>
      <Choice
        field="under"
        setting="intervals.order"
        label={t('intervals.order.label')}
        value={intervals.order}
        options={INTERVAL_ORDERS.map((order) => ({
          value: order,
          label: t(`intervals.order.${order}`),
        }))}
        onChange={(order) => setIntervals(store, { order })}
      />
      <Choice
        field="under"
        setting="intervals.speed"
        label={t('intervals.speed.label')}
        value={intervals.speed}
        options={INTERVAL_SPEEDS.map((speed) => ({
          value: speed,
          label: t(`intervals.speed.${speed}`),
        }))}
        onChange={(speed) => setIntervals(store, { speed })}
      />
    </Group>
  )
}
