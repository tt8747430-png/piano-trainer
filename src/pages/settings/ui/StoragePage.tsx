import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProgressStoreApi } from '@/entities/progress'
import { BackupFields, KeepOnDeviceFields } from '@/features/files'
import { resetProgress } from '@/features/progress'
import { ConfirmDialog, Group, Row, say } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { usePianoSound } from '../model/use-piano-sound'
import { PianoSoundGroup, RemovePianoRow } from './PianoSoundGroup'

export function StoragePage() {
  const { t } = useTranslation('settings')
  const progress = useProgressStoreApi()
  const [confirming, setConfirming] = useState(false)
  const piano = usePianoSound()
  return (
    <SettingsScreen title={t('pages.storage')}>
      <KeepOnDeviceFields piano={piano.sound.state === 'known' ? piano.sound.kept : 0} />
      <Group title={t('backup.label')}>
        <BackupFields />
      </Group>
      <PianoSoundGroup piano={piano} />
      <Group tone="destructive" className="mt-4">
        <RemovePianoRow piano={piano} />
        <Row tone="destructive" title={t('progress.reset')} onClick={() => setConfirming(true)} />
        <ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          title={t('progress.title')}
          body={t('progress.body')}
          action={t('progress.confirm')}
          cancel={t('progress.cancel')}
          onConfirm={() => {
            resetProgress(progress)
            say(t('progress.done'))
          }}
        />
      </Group>
    </SettingsScreen>
  )
}
