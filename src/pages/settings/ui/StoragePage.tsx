import { useTranslation } from 'react-i18next'
import { BackupFields, KeepOnDeviceFields } from '@/features/files'
import { Group } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { usePianoSound } from '../model/use-piano-sound'
import { PianoSoundGroup, RemovePianoRow } from './PianoSoundGroup'
import { ResetProgressRow } from './ResetProgressRow'

export function StoragePage() {
  const { t } = useTranslation('settings')
  const piano = usePianoSound()
  return (
    <SettingsScreen title={t('pages.storage')}>
      <KeepOnDeviceFields piano={piano.sound.state === 'known' ? piano.sound.kept : 0} />
      <Group title={t('backup.label')}>
        <BackupFields />
      </Group>
      <PianoSoundGroup piano={piano} />
      <Group className="mt-4">
        <RemovePianoRow piano={piano} />
        <ResetProgressRow />
      </Group>
    </SettingsScreen>
  )
}
