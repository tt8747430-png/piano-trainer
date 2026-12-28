import { Check, Folder } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ArrangedPlace } from '@/entities/practice-library'
import { useMoveItem, type LibraryKind, type MovingItem } from '@/features/manage-items'
import { Group, Row, Sheet } from '@piano/ui'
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
      title={t('library.edit.moveTitle', { name: shown?.name ?? '' })}
    >
      {shown ? (
        <Group list label={t('library.edit.places')}>
          {places.map((place) => (
            <li key={place.id}>
              <Row
                icon={Folder}
                title={place.name}
                value={place.id === shown.home ? t('library.edit.originalPlace') : undefined}
                current={place.id === current}
                trailing={
                  place.id === current ? (
                    <Check aria-hidden className="size-5 shrink-0 text-primary" />
                  ) : null
                }
                onClick={() => {
                  onClose()
                  if (place.id !== current) move(shown, place)
                }}
              />
            </li>
          ))}
        </Group>
      ) : null}
    </Sheet>
  )
}
