import { Ellipsis, Eye, EyeOff, PencilLine, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useCollectionEditing } from '@/entities/library'
import { setPlaceHidden, type ArrangedPlace, type PracticeShelf } from '@/entities/practice-library'
import type { ArrangeSheet, LibraryKind } from '@/features/manage-items'
import { ActionMenu, confirm } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

export function PlaceMenu({
  kind,
  place,
  change,
  onSheet,
}: {
  kind: LibraryKind
  place: ArrangedPlace
  change: (apply: (shelf: PracticeShelf) => PracticeShelf) => void
  onSheet: (sheet: ArrangeSheet) => void
}) {
  const { t } = useTranslation('practice')
  const editing = useCollectionEditing(kind, place.id)
  const askDelete = async (remove: (id: string) => boolean) => {
    const yes = await confirm({
      title: t('library.edit.deleteFolder.title', { name: place.name }),
      body: t('library.edit.deleteFolder.body'),
      action: t('library.edit.deleteFolder.action'),
      destructive: true,
    })
    if (yes) remove(place.id)
  }
  return (
    <ActionMenu
      label={t('library.edit.placeMenu', { name: place.name })}
      align="end"
      trigger={<Ellipsis aria-hidden />}
      render={
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('library.edit.placeMenu', { name: place.name })}
          title={t('library.edit.placeMenu', { name: place.name })}
        />
      }
      actions={[
        {
          key: 'rename',
          label: t('library.edit.rename'),
          icon: PencilLine,
          onSelect: () => onSheet({ kind: 'renamePlace', id: place.id, name: place.name }),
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
                label: t('library.edit.deleteFolder.action'),
                icon: Trash2,
                destructive: true,
                onSelect: () => void askDelete(editing.remove),
              },
            ]
          : []),
      ]}
    />
  )
}
