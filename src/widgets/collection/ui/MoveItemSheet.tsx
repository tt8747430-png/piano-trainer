import { Folder } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ArrangedPlace } from '@/entities/practice-library'
import { PlaceRow, useMoveItem, type LibraryKind, type MovingItem } from '@/features/manage-items'
import { Sheet } from '@piano/ui'
import { ItemPicture } from '@piano/ui/music'
import { useHeldWhile } from '@piano/ui/lib'

export function MoveItemSheet({
  kind,
  moving,
  places,
  current,
  onClose,
}: {
  kind: LibraryKind
  moving: MovingItem | null
  places: readonly ArrangedPlace[]
  current: string
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const move = useMoveItem(kind)
  const shown = useHeldWhile(moving === null, moving)
  return (
    <Sheet
      laptop="popover"
      open={moving !== null}
      onOpenChange={(open) => (open ? null : onClose())}
      title={t('library.edit.moveTitle')}
      description={shown?.name}
    >
      {shown ? (
        <ul aria-label={t('library.edit.places')} className="flex flex-col gap-1">
          {places.map((place) => (
            <li key={place.id}>
              <PlaceRow
                tile={
                  <ItemPicture picture={{ kind: 'icon', icon: Folder, paint: 'sky' }} size="row" />
                }
                name={place.name}
                note={place.id === shown.home ? t('library.edit.originalPlace') : undefined}
                here={place.id === current}
                onPick={() => {
                  onClose()
                  move(shown, place)
                }}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </Sheet>
  )
}
