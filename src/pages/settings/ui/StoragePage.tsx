import { useTranslation } from 'react-i18next'
import { useProgressStoreApi } from '@/entities/progress'
import { BackupFields, KeepOnDeviceFields } from '@/features/files'
import { resetProgress } from '@/features/progress'
import { confirm, Group, Row, say } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { usePianoSound } from '../model/use-piano-sound'
import { PianoSoundGroup, RemovePianoRow } from './PianoSoundGroup'

export function StoragePage() {
  const { t } = useTranslation('settings')
  const progress = useProgressStoreApi()
  const askToReset = async () => {
    const yes = await confirm({
      title: t('progress.title'),
      body: t('progress.body'),
      action: t('progress.confirm'),
      cancel: t('progress.cancel'),
    })
    if (yes) {
      resetProgress(progress)
      say(t('progress.done'))
    }
  }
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
        <Row
          setting="progress.reset"
          tone="destructive"
          title={t('progress.reset')}
          onClick={() => void askToReset()}
        />
      </Group>
    </SettingsScreen>
  )
}
