import { useTranslation } from 'react-i18next'
import {
  collectionsByName,
  selectVoicingCollections,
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
  const collections = collectionsByName({ collections: useVoicings(selectVoicingCollections) })
  const holds = (items: readonly string[] | null) =>
    voicings !== undefined &&
    voicings.length > 0 &&
    voicings.every((each) =>
      items === null
        ? collections.every((collection) => !collection.items.includes(each.id))
        : items.includes(each.id),
    )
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
        {[...collections, null].map((collection) => (
          <li key={collection?.id ?? ''}>
            <Row
              as="check"
              title={collection?.name ?? t('voicings.noFolder')}
              checked={holds(collection?.items ?? null)}
              onCheckedChange={() => move(collection?.name ?? null)}
            />
          </li>
        ))}
      </Group>
      <AddField label={t('voicings.newFolder')} onAdd={move} />
    </MakeSheet>
  )
}
