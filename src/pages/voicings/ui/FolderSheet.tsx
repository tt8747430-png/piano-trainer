import { AddNameForm } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import {
  collectionsByName,
  selectVoicingCollections,
  useVoicings,
  useVoicingsStoreApi,
  type SavedVoicing,
} from '@/entities/voicing-library'
import { useCollections } from '@/entities/library'
import { unfileVoicings } from '@/features/manage-voicings'
import { Group, Row, say, AdaptiveDialog } from '@piano/ui'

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
  const repository = useCollections('voicings')
  const ids = (voicings ?? []).map((each) => each.id)
  const moved = (folder: string | null) => {
    say(t('voicings.moved', { folder: folder ?? t('voicings.noFolder') }))
    onClose()
  }
  const into = (collection: { id: string; name: string } | null) => {
    if (collection === null) unfileVoicings(store, ids)
    else repository.editing(collection.id)?.hold(collection.id, ids)
    moved(collection?.name ?? null)
  }
  const make = (name: string) => {
    if (repository.making?.create({ name, items: ids })) moved(name.trim())
  }
  return (
    <AdaptiveDialog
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
              onCheckedChange={() => into(collection)}
            />
          </li>
        ))}
      </Group>
      <AddNameForm label={t('voicings.newFolder')} onAdd={make} />
    </AdaptiveDialog>
  )
}
