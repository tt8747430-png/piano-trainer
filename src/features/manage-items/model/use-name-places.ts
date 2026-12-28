import { useTranslation } from 'react-i18next'
import { useCollections } from '@/entities/library'
import {
  ARRANGED_NAME_MAX,
  renameItem,
  renamePlace,
  shelve,
  usePracticeLibraryStoreApi,
} from '@/entities/practice-library'
import { askName, say } from '@piano/ui'
import type { LibraryKind } from './library-words'

interface Named {
  readonly id: string
  readonly name: string
}

export function useNamePlaces(kind: LibraryKind) {
  const { t } = useTranslation('practice')
  const store = usePracticeLibraryStoreApi()
  const collections = useCollections(kind)
  const rename = (start: string, save: (name: string) => void) =>
    askName({
      title: t('library.edit.renameTitle'),
      label: t('library.edit.name'),
      action: t('library.edit.save'),
      maxLength: ARRANGED_NAME_MAX,
      start,
      save: (name) => {
        save(name)
        return null
      },
    })
  return {
    newFolder: () =>
      askName({
        title: t('library.edit.newFolder'),
        label: t('library.edit.name'),
        action: t('library.edit.create'),
        maxLength: ARRANGED_NAME_MAX,
        save: (name) => {
          if (collections.making?.create({ name })) say(t('library.edit.made', { name }))
          return null
        },
      }),
    renameItem: (item: Named) =>
      rename(item.name, (name) => shelve(store, kind, (shelf) => renameItem(shelf, item.id, name))),
    renamePlace: (place: Named) =>
      rename(place.name, (name) => {
        const editing = collections.editing(place.id)
        if (editing) editing.rename(place.id, name)
        else shelve(store, kind, (shelf) => renamePlace(shelf, place.id, name))
      }),
  }
}
