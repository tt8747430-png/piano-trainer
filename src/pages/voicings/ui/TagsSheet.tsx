import { useTranslation } from 'react-i18next'
import {
  allTagged,
  selectVoicings,
  tagsOf,
  useVoicings,
  useVoicingsStoreApi,
} from '@/entities/voicing-library'
import { tagVoicings } from '@/features/manage-voicings'
import { Group, MakeSheet, Row } from '@/shared/ui'
import { AddField } from './AddField'

export function TagsSheet({
  ids,
  onClose,
}: {
  ids: readonly string[] | undefined
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const store = useVoicingsStoreApi()
  const all = useVoicings(selectVoicings)
  const live = all.filter((each) => ids?.includes(each.id))
  const tags = tagsOf(all)
  const toggle = (tag: string) => {
    if (ids) tagVoicings(store, ids, tag)
  }
  return (
    <MakeSheet
      open={ids !== undefined}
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
                checked={allTagged(live, tag)}
                onCheckedChange={() => toggle(tag)}
              />
            </li>
          ))}
        </Group>
      ) : null}
      <AddField
        label={t('voicings.newTag')}
        onAdd={(tag) => {
          if (!allTagged(live, tag)) toggle(tag)
        }}
      />
    </MakeSheet>
  )
}
