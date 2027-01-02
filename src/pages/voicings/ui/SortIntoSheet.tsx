import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  allTagged,
  collectionsByName,
  selectVoicingCollections,
  selectVoicings,
  tagsOf,
  useVoicings,
  useVoicingsStoreApi,
  VOICING_LABEL_MAX,
  type SavedVoicing,
} from '@/entities/voicing-library'
import { useCollections } from '@/entities/library'
import { placesKept, tagVoicings, unfileVoicings } from '@/features/manage-voicings'
import { Dialog, askName, Group, Row, sayUndo } from '@piano/ui'

interface Place {
  readonly key: string
  readonly name: string
  readonly holds: boolean
  readonly onPick: () => void
}

export function SortIntoSheet({
  by,
  voicings,
  onClose,
}: {
  by: 'folder' | 'tag'
  voicings: readonly SavedVoicing[]
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const folders = useFolders(voicings, onClose)
  const tags = useTags(voicings)
  const { places, onAdd } = by === 'folder' ? folders : tags
  const title = t(by === 'folder' ? 'voicings.menu.move' : 'voicings.menu.tags')
  const newOne = t(by === 'folder' ? 'voicings.newFolder' : 'voicings.newTag')
  const askNew = () =>
    askName({
      title: newOne,
      label: t('voicings.capture.name'),
      action: t('voicings.capture.create'),
      maxLength: VOICING_LABEL_MAX,
      save: (name) => {
        onAdd(name)
        return null
      },
    })
  return (
    <Dialog
      open={voicings.length > 0}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={title}
      dismiss="done"
    >
      <Group list label={title}>
        {places.map((place) => (
          <li key={place.key}>
            {by === 'folder' ? (
              <Row
                title={place.name}
                current={place.holds}
                trailing={place.holds ? <Check aria-hidden className="size-4" /> : null}
                onClick={place.holds ? onClose : place.onPick}
              />
            ) : (
              <Row
                as="check"
                title={place.name}
                checked={place.holds}
                onCheckedChange={place.onPick}
              />
            )}
          </li>
        ))}
        <li>
          <Row tone="link" title={newOne} onClick={askNew} />
        </li>
      </Group>
    </Dialog>
  )
}

function useFolders(voicings: readonly SavedVoicing[], onClose: () => void) {
  const { t } = useTranslation('practice')
  const store = useVoicingsStoreApi()
  const collections = collectionsByName({ collections: useVoicings(selectVoicingCollections) })
  const repository = useCollections('voicings')
  const ids = voicings.map((each) => each.id)
  const moved = (folder: string, undo: () => void) => {
    sayUndo(t('voicings.moved', { folder }), undo)
    onClose()
  }
  const places: Place[] = collections.map(({ id, name, items }) => ({
    key: id,
    name,
    holds: ids.every((each) => items.includes(each)),
    onPick: () => {
      const undo = placesKept(store, ids)
      repository.editing(id)?.hold(id, ids)
      moved(name, undo)
    },
  }))
  const none: Place = {
    key: '',
    name: t('voicings.noFolder'),
    holds: ids.every((each) => collections.every(({ items }) => !items.includes(each))),
    onPick: () => {
      const undo = placesKept(store, ids)
      unfileVoicings(store, ids)
      moved(t('voicings.noFolder'), undo)
    },
  }
  return {
    places: [...places, none],
    onAdd: (name: string) => {
      const undo = placesKept(store, ids)
      if (repository.making?.create({ name, items: ids })) moved(name, undo)
    },
  }
}

function useTags(voicings: readonly SavedVoicing[]) {
  const store = useVoicingsStoreApi()
  const all = useVoicings(selectVoicings)
  const ids = voicings.map((each) => each.id)
  const chosen = all.filter((each) => ids.includes(each.id))
  const toggle = (tag: string) => tagVoicings(store, ids, tag)
  return {
    places: tagsOf(all).map((tag): Place => ({
      key: tag,
      name: tag,
      holds: allTagged(chosen, tag),
      onPick: () => toggle(tag),
    })),
    onAdd: (tag: string) => {
      if (!allTagged(chosen, tag)) toggle(tag)
    },
  }
}
