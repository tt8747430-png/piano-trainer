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
import { ActionMenu, ROW_ACTS, sayUndo } from '@piano/ui'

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
  const remove = () => {
    if (!editing?.remove(place.id)) return
    sayUndo(t('library.edit.folderDeleted', { name: place.name }), () =>
      change((each) => withFolderAgain(each, shelf, place.id)),
    )
  }
  return (
    <ActionMenu
      label={t('library.edit.placeMenu', { name: place.name })}
      actions={[
        {
          ...ROW_ACTS.rename,
          label: t('library.edit.rename'),
          onSelect: () => naming.renamePlace(place),
        },
        place.hidden
          ? {
              ...ROW_ACTS.show,
              label: t('library.edit.show'),
              onSelect: () => change((each) => setPlaceHidden(each, place.id, false)),
            }
          : {
              ...ROW_ACTS.hide,
              label: t('library.edit.hide'),
              onSelect: () => change((each) => setPlaceHidden(each, place.id, true)),
            },
        ...(editing
          ? [
              {
                ...ROW_ACTS.delete,
                label: t('library.edit.deleteFolder'),
                onSelect: remove,
              },
            ]
          : []),
      ]}
    />
  )
}
