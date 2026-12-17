import { useTranslation } from 'react-i18next'
import { A4_RANGE, selectTuner, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setTunerA4 } from '@/features/preferences'
import { Group, Row, Stepper } from '@/shared/ui'
import { ToolPage } from '@/widgets/tool-page'
import { TunerReadout } from '@/widgets/explorer'

export function TunerPage() {
  const { t } = useTranslation(['practice', 'player'])
  const store = useSettingsStoreApi()
  const { a4 } = useSettings(selectTuner)
  const label = t('practice:tools.tuner.settings')
  return (
    <ToolPage
      title={t('practice:pages.tuner')}
      column={720}
      side={
        <Group label={label}>
          <Row
            as="static"
            title={label}
            setting="tuner.a4"
            control={
              <Stepper
                label={label}
                value={a4}
                min={A4_RANGE.min}
                max={A4_RANGE.max}
                format={(hz) => t('player:tuner.hz', { hz })}
                onChange={(hz) => setTunerA4(store, hz)}
                decrease={t('player:tuner.lower')}
                increase={t('player:tuner.higher')}
              />
            }
          />
        </Group>
      }
    >
      <div className="mt-4 mb-3 flex w-full flex-1 flex-col lg:mb-2">
        <TunerReadout />
      </div>
    </ToolPage>
  )
}
