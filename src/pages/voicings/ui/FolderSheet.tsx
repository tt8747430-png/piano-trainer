import { useTranslation } from 'react-i18next'
import {
  foldersOf,
  selectVoicings,
  useVoicings,
  useVoicingsStoreApi,
  type SavedVoicing,
} from '@/entities/voicing-library'
import { moveVoicings } from '@/features/manage-voicings'
import { Group, MakeSheet, Row, say } from '@/shared/ui'
import { AddField } from './AddField'

export function FolderSheet({
  voicings,
  onClose,
}: {
  voicings: readonly SavedVoicing[] | undefined
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const store = useVoicingsStoreApi()
  const folders = foldersOf(useVoicings(selectVoicings))
  const move = (folder: string | null) => {
    if (voicings)
      moveVoicings(
        store,
        voicings.map((each) => each.id),
        folder,
      )
    say(t('voicings.moved', { folder: folder ?? t('voicings.noFolder') }))
    onClose()
  }
  return (
    <MakeSheet
      open={voicings !== undefined}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={t('voicings.menu.move')}
      dismiss="done"
    >
      <Group list label={t('voicings.menu.move')}>
        {[...folders, null].map((folder) => (
          <li key={folder ?? ''}>
            <Row
              as="check"
              title={folder ?? t('voicings.noFolder')}
              checked={
                voicings !== undefined &&
                voicings.length > 0 &&
                voicings.every((each) => each.folder === folder)
              }
              onCheckedChange={() => move(folder)}
            />
          </li>
        ))}
      </Group>
      <AddField label={t('voicings.newFolder')} onAdd={move} />
    </MakeSheet>
  )
}
