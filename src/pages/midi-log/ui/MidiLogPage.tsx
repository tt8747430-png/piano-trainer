import { useTranslation } from 'react-i18next'
import { MidiLog } from '@/features/connect-midi'
import { InfoTip } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function MidiLogPage() {
  const { t } = useTranslation('common')
  return (
    <SettingsScreen
      title={t('midiSettings.log.label')}
      actions={<InfoTip name={t('midiSettings.log.label')}>{t('midiSettings.log.info')}</InfoTip>}
    >
      <MidiLog />
    </SettingsScreen>
  )
}
