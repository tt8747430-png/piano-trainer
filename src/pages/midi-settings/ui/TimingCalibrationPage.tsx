import { useTranslation } from 'react-i18next'
import { TimingCalibration } from '@/features/connect-midi'
import { InfoTip } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function TimingCalibrationPage() {
  const { t } = useTranslation('common')
  return (
    <SettingsScreen
      title={t('midiSettings.timing.label')}
      actions={
        <InfoTip name={t('midiSettings.timing.label')}>{t('midiSettings.timing.info')}</InfoTip>
      }
    >
      <TimingCalibration />
    </SettingsScreen>
  )
}
