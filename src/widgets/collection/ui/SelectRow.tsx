import { useDraggable, useDroppable } from '@dnd-kit/core'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, useSortableItem } from '@piano/ui/lib'
import { CARRY, INTO, useLibraryDnd } from '../model/library-dnd'
import { Checkbox, DragHandle } from '@piano/ui'

const SHELL =
  'flex h-full min-w-0 items-center gap-1 pe-1 transition-colors duration-quick ease-out'

const TICK = '-mr-3 ml-1 grid size-11 shrink-0 place-items-center rounded-control'

const BODY =
  'group/row flex min-h-16 min-w-0 flex-1 items-center gap-3 self-stretch rounded-card py-2 ps-4 text-start focus-visible:-outline-offset-3'

export function SelectRow({
  id,
  name,
  checked,
  onToggle,
  sortable,
  carry,
  into,
  children,
}: {
  id: string
  name: string
  checked: boolean
  onToggle: () => void
  sortable: boolean
  carry: string
  into?: string | undefined
  children: ReactNode
}) {
  const { t } = useTranslation('songs')
  const { t: tc } = useTranslation('common')
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, style, isDragging } =
    useSortableItem({ id, disabled: !sortable, attributes: { roleDescription: tc('drag.role') } })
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
      style={style}
      data-dragging={isDragging ? '' : undefined}
      data-carried={carried ? '' : undefined}
      className="data-carried:opacity-50 data-dragging:*:border-dashed data-dragging:*:bg-muted data-dragging:*:*:invisible"
    >
      <div
        data-drop={lit ? '' : undefined}
        className={cn(
          SHELL,
          'hover:bg-muted data-drop:bg-primary/15 data-drop:ring-2 data-drop:ring-primary data-drop:ring-inset',
        )}
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label={t('select.toggle', { name })}
          onClick={onToggle}
          className={cn(
            TICK,
            'hover:bg-muted active:bg-muted-strong focus-visible:-outline-offset-3',
          )}
        >
          <Checkbox picture checked={checked} />
        </button>
        <div
          ref={setCarrierRef}
          aria-hidden
          onClick={onToggle}
          {...carrierListeners}
          className={cn(BODY, 'cursor-pointer touch-manipulation select-none', !sortable && 'pe-3')}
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
    <div aria-hidden className={cn(SHELL, 'card relative cursor-grabbing elevation-menu')}>
      {carried ? null : (
        <span className={TICK}>
          <Checkbox picture checked={checked} />
        </span>
      )}
      <div className={BODY}>{children}</div>
      {count > 1 ? (
        <span
          data-slot="carried-count"
          className="absolute -top-2 -right-2 grid h-6 min-w-6 place-items-center rounded-control bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums"
        >
          {count}
        </span>
      ) : null}
    </div>
  )
}
