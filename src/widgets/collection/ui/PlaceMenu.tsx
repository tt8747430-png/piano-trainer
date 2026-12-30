import { Eye, EyeOff, Trash2, TextCursorInput } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useCollectionEditing } from '@/entities/library'
import {
  setPlaceHidden,
  usePracticeShelf,
  withFolderAgain,
  type ArrangedPlace,
  type PracticeShelf,
} from '@/entities/practice-library'
import { useNamePlaces, type LibraryKind } from '@/features/manage-items'
import { ActionMenu, sayUndo } from '@piano/ui'

export function PlaceMenu({
  kind,
  place,
  change,
}: {
  kind: LibraryKind
  place: ArrangedPlace
  change: (apply: (shelf: PracticeShelf) => PracticeShelf) => void
}) {
  const { t } = useTranslation('practice')
  const editing = useCollectionEditing(kind, place.id)
  const naming = useNamePlaces(kind)
  const shelf = usePracticeShelf(kind)
  const removeWith = (remove: (id: string) => boolean) => {
    remove(place.id)
    sayUndo(t('library.edit.folderDeleted', { name: place.name }), () =>
      change((each) => withFolderAgain(each, shelf, place.id)),
    )
  }
  return (
    <ActionMenu
      label={t('library.edit.placeMenu', { name: place.name })}
      actions={[
        {
          key: 'rename',
          label: t('library.edit.rename'),
          icon: TextCursorInput,
          onSelect: () => naming.renamePlace(place),
        },
        place.hidden
          ? {
              key: 'show',
              label: t('library.edit.show'),
              icon: Eye,
              onSelect: () => change((each) => setPlaceHidden(each, place.id, false)),
            }
          : {
              key: 'hide',
              label: t('library.edit.hide'),
              icon: EyeOff,
              onSelect: () => change((each) => setPlaceHidden(each, place.id, true)),
            },
        ...(editing
          ? [
              {
                key: 'delete',
                label: t('library.edit.deleteFolder'),
                icon: Trash2,
                destructive: true,
                onSelect: () => removeWith(editing.remove),
              },
            ]
          : []),
      ]}
    />
  )
}
