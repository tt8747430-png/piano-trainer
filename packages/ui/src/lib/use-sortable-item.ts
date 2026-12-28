import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const GRIP =
  'cursor-grab touch-none text-muted-foreground active:cursor-grabbing [&_svg]:size-4.5 [&_svg]:stroke-[1.5]'

export function useSortableItem(args: Parameters<typeof useSortable>[0]) {
  const { t } = useTranslation('common')
  const sortable = useSortable(args)
  return {
    ...sortable,
    style: {
      transform: CSS.Translate.toString(sortable.transform),
      transition: sortable.transition,
    },
    grip: {
      tone: 'ghost',
      icon: GripVertical,
      ref: sortable.setActivatorNodeRef,
      className: GRIP,
      ...sortable.attributes,
      ...sortable.listeners,
      'aria-roledescription': t('drag.role'),
    } as const,
  }
}
