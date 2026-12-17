import { useTranslation } from 'react-i18next'
import {
  selectVoicing,
  selectVoicings,
  tagsOf,
  useVoicings,
  useVoicingsStoreApi,
  type SavedVoicing,
} from '@/entities/voicing-library'
import { tagVoicing } from '@/features/manage-voicings'
import { Group, MakeSheet, Row } from '@/shared/ui'
import { AddField } from './AddField'

export function TagsSheet({
  voicing,
  onClose,
}: {
  voicing: SavedVoicing | undefined
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const store = useVoicingsStoreApi()
  const live = useVoicings(selectVoicing(voicing?.id ?? ''))
  const tags = tagsOf(useVoicings(selectVoicings))
  const toggle = (tag: string) => {
    if (voicing) tagVoicing(store, voicing.id, tag)
  }
  return (
    <MakeSheet
      open={voicing !== undefined}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={t('voicings.menu.tags')}
      dismiss="done"
    >
      {tags.length > 0 ? (
        <Group list label={t('voicings.menu.tags')}>
          {tags.map((tag) => (
            <li key={tag}>
              <Row
                as="check"
                title={tag}
                checked={live?.tags.includes(tag) ?? false}
                onCheckedChange={() => toggle(tag)}
              />
            </li>
          ))}
        </Group>
      ) : null}
      <AddField
        label={t('voicings.newTag')}
        onAdd={(tag) => {
          if (!live?.tags.includes(tag)) toggle(tag)
        }}
      />
    </MakeSheet>
  )
}
