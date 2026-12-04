import { useTranslation } from 'react-i18next'
import { selectRecorder, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setRecorderTune } from '@/features/set-preference'
import { SwitchRow } from '@/shared/ui'

export function TuneSwitch() {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const tune = useSettings((state) => selectRecorder(state).tune)
  return (
    <SwitchRow
      setting="recorder.tune"
      label={t('recorderSettings.tune')}
      info={t('recorderSettings.tuneInfo')}
      checked={tune}
      onCheckedChange={(on) => setRecorderTune(store, on)}
    />
  )
}
