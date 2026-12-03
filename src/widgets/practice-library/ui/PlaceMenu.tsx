import { Ellipsis, Eye, EyeOff, PencilLine, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  deleteFolder,
  isLibraryFolderId,
  setPlaceHidden,
  type ArrangedPlace,
} from '@/entities/practice-library'
import type { arrangeLibrary } from '@/features/manage-practice-library'
import { ActionMenu, confirm } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import type { ArrangeSheet } from '../model/use-arranged-library'

/**
 * A place's More in Edit: Rename…, Hide or Show, and for a folder of the learner's Delete folder…,
 * asking first.
 */
export function PlaceMenu({
  place,
  change,
  onSheet,
}: {
  place: ArrangedPlace
  change: (apply: Parameters<typeof arrangeLibrary>[2]) => void
  onSheet: (sheet: ArrangeSheet) => void
}) {
  const { t } = useTranslation('practice')
  const askDelete = async () => {
    if (!isLibraryFolderId(place.id)) return
    const id = place.id
    const yes = await confirm({
      title: t('library.edit.deleteFolder.title', { name: place.name }),
      body: t('library.edit.deleteFolder.body'),
      action: t('library.edit.deleteFolder.action'),
      destructive: true,
    })
    if (yes) change((each) => deleteFolder(each, id))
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
        ...(place.builtIn
          ? []
          : [
              {
                key: 'delete',
                label: t('library.edit.deleteFolder.action'),
                icon: Trash2,
                destructive: true,
                onSelect: () => void askDelete(),
              },
            ]),
      ]}
    />
  )
}
