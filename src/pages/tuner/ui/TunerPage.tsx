import { useTranslation } from 'react-i18next'
import { A4_RANGE, selectTuner, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setTunerA4 } from '@/features/preferences'
import { Group, Row, ScreenHeader, Stepper } from '@piano/ui'
import { TunerReadout } from '@/widgets/explorer'

export function TunerPage() {
  const { t } = useTranslation(['practice', 'player'])
  const store = useSettingsStoreApi()
  const { a4 } = useSettings(selectTuner)
  const label = t('practice:tools.tuner.settings')
  return (
    <div className="flex min-h-screen-free flex-col">
      <ScreenHeader title={t('practice:pages.tuner')} back />
      <div className="mx-auto -mb-4.5 flex w-full flex-1 flex-col items-center gap-4 pt-2 text-center lg:mb-0 lg:max-w-190 lg:gap-6 lg:pb-8">
        <div className="mt-4 mb-3 flex w-full flex-1 flex-col lg:mb-2">
          <TunerReadout />
        </div>
        <div className="w-full text-start">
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
        </div>
      </div>
    </div>
  )
}
