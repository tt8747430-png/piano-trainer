import { useTranslation } from 'react-i18next'
import { selectRecorder, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setRecorderClick } from '@/features/set-preference'
import { SwitchRow } from '@/shared/ui'

export function MetronomeSwitch() {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const click = useSettings((state) => selectRecorder(state).click)
  return (
    <SwitchRow
      setting="recorder.click"
      label={t('recorderSettings.click')}
      info={t('recorderSettings.clickInfo')}
      checked={click}
      onCheckedChange={(on) => setRecorderClick(store, on)}
    />
  )
}
