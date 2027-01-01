import { useTranslation } from 'react-i18next'
import type { ArrangedPlace } from '@/entities/practice-library'
import {
  PlaceRow,
  useMoveItem,
  type LibraryKind,
  type MovingItem,
  type PlacedItem,
} from '@/features/manage-items'
import { Sheet } from '@piano/ui'
import { ItemPicture, PAGE_TILES } from '@piano/ui/music'
import { useHeldWhile } from '@piano/ui/lib'

export function MoveItemSheet({
  kind,
  moving,
  places,
  items,
  onClose,
}: {
  kind: LibraryKind
  moving: MovingItem | null
  places: readonly ArrangedPlace[]
  items: readonly PlacedItem[]
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const move = useMoveItem(kind)
  const shown = useHeldWhile(moving === null, moving)
  const current = items.find((item) => item.id === shown?.id)?.place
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
                tile={<ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.playlist }} size="row" />}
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
