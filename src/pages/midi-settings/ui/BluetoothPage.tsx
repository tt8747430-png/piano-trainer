import { useTranslation } from 'react-i18next'
import { BluetoothSteps } from '@/features/playback'
import { SettingsGroup } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function BluetoothPage() {
  const { t } = useTranslation('common')
  return (
    <SettingsScreen title={t('midiSettings.bluetooth.connect')}>
      <SettingsGroup flush>
        <BluetoothSteps />
      </SettingsGroup>
    </SettingsScreen>
  )
}
