import { useDraggable, useDroppable } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { CARRY, INTO, useLibraryDnd } from '../model/library-dnd'
import {
  CheckMark,
  DragHandle,
  ROW_BODY,
  ROW_CARD,
  ROW_CONTROL,
  ROW_FLAT,
  ROW_LIBRARY_FACE,
} from '@/shared/ui'

export function SelectRow({
  id,
  name,
  checked,
  onToggle,
  sortable,
  carry,
  into,
  face,
  tall = false,
  children,
}: {
  id: string
  name: string
  checked: boolean
  onToggle: () => void
  sortable: boolean
  carry: string
  into?: string | undefined
  face?: string
  tall?: boolean
  children: ReactNode
}) {
  const { t } = useTranslation('songs')
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: !sortable, attributes: { roleDescription: t('drag.role') } })
  const move = t('drag.move', { name })
  const { carrying } = useLibraryDnd()
  const carried = carrying?.has(carry) === true
  const { setNodeRef: setCarrierRef, listeners: carrierListeners } = useDraggable({
    id: `${CARRY}${carry}`,
  })
  const target = useDroppable({ id: `${INTO}${into ?? ''}`, disabled: !into || carried })
  const lit = target.isOver && carrying !== null
  return (
    <li
      ref={(node) => {
        setNodeRef(node)
        target.setNodeRef(node)
      }}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      data-dragging={isDragging ? '' : undefined}
      data-carried={carried ? '' : undefined}
      className="data-carried:opacity-50 data-dragging:*:border-dashed data-dragging:*:bg-muted data-dragging:*:*:invisible"
    >
      <div
        data-drop={lit ? '' : undefined}
        className={cn(
          ROW_FLAT,
          tall && 'min-h-22',
          'hover:bg-muted data-drop:bg-selected/15 data-drop:ring-2 data-drop:ring-selected data-drop:ring-inset',
        )}
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label={t('select.toggle', { name })}
          onClick={onToggle}
          className={cn(ROW_CONTROL, '-mr-3 ml-1')}
        >
          <CheckMark checked={checked} />
        </button>
        <div
          ref={setCarrierRef}
          aria-hidden
          onClick={onToggle}
          {...carrierListeners}
          className={cn(
            ROW_BODY,
            ROW_LIBRARY_FACE,
            face,
            'cursor-pointer touch-manipulation select-none',
          )}
        >
          {children}
        </div>
        {sortable ? (
          <DragHandle label={move} ref={setActivatorNodeRef} {...attributes} {...listeners} />
        ) : null}
      </div>
    </li>
  )
}

export function RowInHand({
  checked,
  count = 1,
  carried = false,
  children,
}: {
  checked: boolean
  count?: number
  carried?: boolean
  children: ReactNode
}) {
  return (
    <div aria-hidden className={cn(ROW_CARD, 'relative cursor-grabbing elevation-3')}>
      {carried ? null : (
        <span className={cn(ROW_CONTROL, '-mr-3 ml-1')}>
          <CheckMark checked={checked} />
        </span>
      )}
      <div className={ROW_BODY}>{children}</div>
      {count > 1 ? (
        <span
          data-slot="carried-count"
          className="absolute -top-2 -right-2 grid h-6 min-w-6 place-items-center rounded-pill bg-selected px-1.5 text-xs font-semibold text-selected-foreground tabular-nums"
        >
          {count}
        </span>
      ) : null}
    </div>
  )
}
